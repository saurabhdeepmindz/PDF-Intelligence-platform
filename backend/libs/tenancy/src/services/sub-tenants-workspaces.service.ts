/**
 * @file    sub-tenants-workspaces.service.ts
 * @module  EPIC-TEN-01 Tenant management, isolation and regions
 *
 * @description
 * Holds the business rules of workspaces. In plain words: a tenant arranges itself as organisation, department and project;
 * list, create, rename and delete them, each change audited, nothing reaching another tenant's workspaces.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-TEN-01-tenant-management-v0.1.md
 * @lld-file      docs/modules/TEN/lld/EPIC-TEN-01/LLD-EPIC-TEN-01-tenant-management-v0.1.md
 * @pseudo-source docs/modules/TEN/lld/EPIC-TEN-01/pseudo-code/backend/libs/tenancy/src/services/sub-tenants-workspaces.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story   US-TEN01-007
 * @subtask ST-TEN01-007-BE-02
 */
import type { AuditEntryInput } from '@pdf/audit-analytics';
import type { FieldProblem, RequestValidator } from '@pdf/security';
import type { SubTenantsWorkspacesRepository, WorkspaceRecord } from '../repositories/sub-tenants-workspaces';
import type { TenantOnboardingRepository } from '../repositories/tenant-onboarding';
import { WORKSPACE_FIELD_RULES as Dto, placementProblem } from '../workspace-rules';
import type { WorkspaceKind } from '../workspace-rules';
import { DEFAULT_LIMIT, PLATFORM_ADMIN } from './tenant-onboarding.types';
import type { AuditPort, Caller, IdempotencyPort, IsolationPort } from './tenant-onboarding.types';

const CLOSED = new Set(['deleting', 'removed']);
const refusals: Record<string, FieldProblem> = { WORKSPACE_NAME_TAKEN: { field: 'name', problem: 'already used under this parent' } };

/**
 * SubTenantsWorkspacesService
 * Holds the business rules of the story.
 * In plain words: the hierarchy is organisation, department, project, each directly under the one above; the tenant is always the
 * session's; another tenant's workspace looks like it does not exist; a workspace with workspaces below it cannot be deleted.
 *
 * @rtm      epic EPIC-TEN-01; stories US-TEN01-007; workflows W22, W23; frd FR-155.1, FR-155.2, FR-155.3, FR-155.4; contracts API-TEN-14, API-TEN-15, API-TEN-16, API-TEN-17
 * @story    US-TEN01-007
 * @contract API-TEN-14, API-TEN-15, API-TEN-16, API-TEN-17
 * @ac       AC-TEN-08, AC-SEC-TEN-01, AC-SEC-TEN-02, AC-SEC-TEN-04
 * @owasp   A01 AC-SEC-TEN-01
 * @owasp   A03 AC-SEC-TEN-02
 * @owasp   A09 AC-SEC-TEN-04
 */
export class SubTenantsWorkspacesService {
  constructor(
    private readonly workspaces: SubTenantsWorkspacesRepository,
    private readonly tenants: TenantOnboardingRepository,
    private readonly validator: RequestValidator,
    private readonly audit: AuditPort,
    private readonly idempotency: IdempotencyPort,
    private readonly isolation: IsolationPort,
  ) {}

  /**
   * List workspaces.
   * In plain words: a page of the caller's own tenant's workspaces.
   *
   * @contract API-TEN-14
   * @ac       AC-TEN-08, AC-SEC-TEN-01
   * @param   caller - the session of a tenant administrator
   * @param   query - limit and cursor
   * @returns the page and the cursor of the next page, when there is one; throws FORBIDDEN
   */
  async listWorkspaces(caller: Caller, query: unknown): Promise<{ items: WorkspaceRecord[]; nextCursor?: string }> {
    const tenantId = await this.ownTenantId(caller, 'workspace.listed');
    const q = this.validator.validate(Dto.list, query) as { limit?: number; cursor?: string };
    return this.workspaces.list({ tenantId, limit: q.limit ?? DEFAULT_LIMIT, cursor: q.cursor });
  }

  /**
   * Create workspace.
   * In plain words: add an organisation, or a department under an organisation, or a project under a department.
   *
   * @contract API-TEN-15
   * @ac       AC-TEN-08, AC-SEC-TEN-02, AC-SEC-TEN-04
   * @param   caller - the session of a tenant administrator
   * @param   input - name, kind and, except for an organisation, parent_id
   * @param   key - the idempotency key, when sent
   * @returns the new workspace; throws FORBIDDEN, VALIDATION_FAILED
   */
  async createWorkspace(caller: Caller, input: unknown, key?: string): Promise<WorkspaceRecord> {
    const tenantId = await this.ownTenantId(caller, 'workspace.created');
    const fields = await this.checked(caller, 'workspace.created', tenantId, () => this.validator.validate(Dto.create, input) as { name: string; kind: WorkspaceKind; parent_id?: string });
    return this.once(caller, 'create', key, () => this.workspaces.inTransaction(async (tx) => {
      await this.requireOpenTenant(caller, 'workspace.created', tenantId);
      const parent = fields.parent_id ? await this.workspaces.find(tenantId, fields.parent_id, tx) : undefined;
      const problem = placementProblem(fields.kind, fields.parent_id !== undefined, parent?.kind);
      if (problem) await this.refuseFields(caller, 'workspace.created', tenantId, [problem]);
      const saved = await this.workspaces.save(tx, { tenantId, name: fields.name, kind: fields.kind, parentId: parent?.id, actorId: caller.userId }).catch((e: unknown) => this.named(e));
      await this.record(caller, 'workspace.created', tenantId, saved.id, 'success', { name: saved.name, kind: saved.kind, parentId: saved.parentId });
      return saved;
    }));
  }

  /**
   * Update workspace.
   * In plain words: rename a workspace of the caller's tenant; its level and parent do not change.
   *
   * @contract API-TEN-16
   * @ac       AC-TEN-08, AC-SEC-TEN-02, AC-SEC-TEN-04
   * @param   caller - the session of a tenant administrator
   * @param   params - the path with workspace_id
   * @param   input - the new name
   * @param   key - the idempotency key, when sent
   * @returns the changed workspace; throws FORBIDDEN, WORKSPACE_NOT_FOUND, VALIDATION_FAILED
   */
  async updateWorkspace(caller: Caller, params: unknown, input: unknown, key?: string): Promise<WorkspaceRecord> {
    const tenantId = await this.ownTenantId(caller, 'workspace.updated');
    const { workspace_id: id } = await this.checked(caller, 'workspace.updated', tenantId, () => this.validator.validate(Dto.idOnly, params) as { workspace_id: string });
    const { name } = await this.checked(caller, 'workspace.updated', tenantId, () => this.validator.validate(Dto.update, input) as { name: string });
    return this.once(caller, `rename:${id}`, key, () => this.workspaces.inTransaction(async (tx) => {
      await this.requireOpenTenant(caller, 'workspace.updated', tenantId);
      const current = await this.workspaces.find(tenantId, id, tx);
      if (!current) await this.refuseMissing(caller, 'workspace.updated', tenantId, id);
      if (current!.name === name) return current!;
      const saved = await this.workspaces.save(tx, { id, tenantId, name, actorId: caller.userId }).catch((e: unknown) => this.named(e));
      await this.record(caller, 'workspace.updated', tenantId, id, 'success', { name: { old: current!.name, new: name } });
      return saved;
    }));
  }

  /**
   * Delete workspace.
   * In plain words: remove a workspace that has no workspaces below it.
   *
   * @contract API-TEN-17
   * @ac       AC-TEN-08, AC-SEC-TEN-04
   * @param   caller - the session of a tenant administrator
   * @param   params - the path with workspace_id
   * @param   key - the idempotency key, when sent
   * @returns nothing; throws FORBIDDEN, WORKSPACE_NOT_FOUND, WORKSPACE_NOT_EMPTY
   */
  async deleteWorkspace(caller: Caller, params: unknown, key?: string): Promise<void> {
    const tenantId = await this.ownTenantId(caller, 'workspace.deleted');
    const { workspace_id: id } = await this.checked(caller, 'workspace.deleted', tenantId, () => this.validator.validate(Dto.idOnly, params) as { workspace_id: string });
    return this.once(caller, `removal:${id}`, key, () => this.workspaces.inTransaction(async (tx) => {
      await this.requireOpenTenant(caller, 'workspace.deleted', tenantId);
      const current = await this.workspaces.find(tenantId, id, tx);
      if (!current) await this.refuseMissing(caller, 'workspace.deleted', tenantId, id);
      if (await this.workspaces.childCount(tenantId, id, tx) > 0) {
        await this.record(caller, 'workspace.deleted', tenantId, id, 'refused', { code: 'WORKSPACE_NOT_EMPTY' });
        throw new Error('WORKSPACE_NOT_EMPTY');
      }
      await this.workspaces.remove(tx, tenantId, id);
      await this.record(caller, 'workspace.deleted', tenantId, id, 'success', { name: current!.name, kind: current!.kind });
    }));
  }

  /** The tenant of every call: the session's, after the isolation rule; a platform administrator has none (403). */
  private async ownTenantId(caller: Caller, action: string): Promise<string> {
    if (caller.role === PLATFORM_ADMIN) {
      await this.record(caller, action, caller.tenantId, undefined, 'refused', { code: 'FORBIDDEN' });
      throw new Error('FORBIDDEN');
    }
    return this.isolation.checkFR153_2(caller, undefined);
  }

  /** A tenant that is being deleted or is removed takes no more changes. */
  private async requireOpenTenant(caller: Caller, action: string, tenantId: string): Promise<void> {
    const tenant = await this.tenants.find(tenantId);
    if (!tenant || CLOSED.has(tenant.status)) {
      await this.record(caller, action, tenantId, undefined, 'refused', { code: 'TRANSITION_REFUSED', status: tenant?.status });
      throw new Error(tenant ? 'TRANSITION_REFUSED' : 'NOT_FOUND');
    }
  }

  private async refuseMissing(caller: Caller, action: string, tenantId: string, id: string): Promise<never> {
    await this.record(caller, action, tenantId, id, 'refused', { code: 'WORKSPACE_NOT_FOUND' });
    throw new Error('WORKSPACE_NOT_FOUND');
  }

  private async refuseFields(caller: Caller, action: string, tenantId: string, fields: FieldProblem[]): Promise<never> {
    await this.record(caller, action, tenantId, undefined, 'refused', { code: 'VALIDATION_FAILED', fields: fields.map((f) => f.field) });
    throw Object.assign(new Error('VALIDATION_FAILED'), { fields });
  }

  private named(e: unknown): never {
    const hit = refusals[(e as Error)?.message];
    throw hit ? Object.assign(new Error('VALIDATION_FAILED'), { fields: [hit] }) : e;
  }

  /** Run the field checks; on a refusal write a "refused" audit entry (field names only, never values) and pass the error on. */
  private async checked<T>(caller: Caller, action: string, tenantId: string, check: () => T): Promise<T> {
    try {
      return check();
    } catch (e) {
      const fields = (e as { fields?: FieldProblem[] }).fields;
      await this.record(caller, action, tenantId, undefined, 'refused', { code: (e as Error).message, fields: fields?.map((f) => f.field) });
      throw e;
    }
  }

  private once<T>(caller: Caller, name: string, key: string | undefined, run: () => Promise<T>): Promise<T> {
    return key ? this.idempotency.intercept(caller.tenantId, `${caller.userId}:ws:${name}:${key}`, run) : run();
  }

  private record(caller: Caller, action: string, tenantId: string, targetId: string | undefined, result: AuditEntryInput['result'], detail: Record<string, unknown>): Promise<void> {
    return this.audit.write({ actorId: caller.userId, action, tenantId, targetId, result, detail });
  }
}
