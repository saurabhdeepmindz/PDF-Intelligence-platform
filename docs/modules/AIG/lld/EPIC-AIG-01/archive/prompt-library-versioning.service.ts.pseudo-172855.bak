/**
 * @file    prompt-library-versioning.service.ts
 * @module  EPIC-AIG-01 AI providers, routing, prompts, cost and quality
 *
 * @description
 * Holds the business rules of the prompt library. In plain words: every change is a new version and the old ones stay; one version per slot is active; approving an earlier version switches back in one step; a tenant may override a platform prompt for itself only.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-AIG-01-ai-gateway-and-prompts-v0.1.md
 * @lld-file      docs/modules/AIG/lld/EPIC-AIG-01/LLD-EPIC-AIG-01-ai-gateway-and-prompts-v0.1.md
 * @pseudo-source docs/modules/AIG/lld/EPIC-AIG-01/pseudo-code/backend/libs/tenancy/src/services/prompt-library-versioning.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-AIG01-007
 * @ac       AC-AIG-08, AC-SEC-AIG-01, AC-SEC-AIG-02, AC-SEC-AIG-03, AC-SEC-AIG-04
 * @contract API-AIG-08, API-AIG-09, API-AIG-10
 * @subtask  ST-AIG01-007-BE-02
 */


import type { AuditEntryInput } from '@pdf/audit-analytics';
import type { FieldProblem, RequestValidator } from '@pdf/security';
import { DEFAULT_LIMIT, MAX_PROMPT_VERSIONS, PLATFORM_SCOPE, checkApproveBody, checkPromptBody, checkPromptId, checkPromptQuery, slotOf } from '../prompt-rules';
import type { PromptLibraryVersioningRepository, PromptRecord } from '../repositories/prompt-library-versioning';
import { PLATFORM_ADMIN } from './tenant-onboarding.types';
import type { AuditPort, Caller, IdempotencyPort } from './tenant-onboarding.types';

const TENANT_ADMIN = 'A4';
const CLOSED = new Set(['deleting', 'removed']);
export interface PromptView {
  id: string; scope: 'platform' | 'tenant'; task: string; documentType?: string; version: number; text: string; state: string;
  createdAt: Date; approvedAt?: Date; overridden?: boolean;
}
export interface PromptPageView { items: PromptView[]; nextCursor?: string }
export interface ResolvedPrompt { promptId: string; version: number; text: string; source: 'platform' | 'tenant' }
export interface PromptTenantFlags { statusOf(tenantId: string): Promise<string | undefined> }

/**
 * PromptLibraryVersioningService
 * Holds the business rules of the story.
 * In plain words: a platform administrator keeps the platform prompts and a tenant administrator keeps the overrides of its own tenant; a change is
 * always a new draft version; approving a version makes it the active one and retires the previous one, so switching back is approving an earlier
 * version; the prompt text is data and never goes into an audit entry or a log.
 *
 * @rtm      epic EPIC-AIG-01; stories US-AIG01-007; workflows W26, W27, W34; frd FR-170; contracts API-AIG-08, API-AIG-09, API-AIG-10
 * @story    US-AIG01-007
 * @contract API-AIG-08, API-AIG-09, API-AIG-10
 * @ac       AC-AIG-08, AC-SEC-AIG-01, AC-SEC-AIG-02, AC-SEC-AIG-03, AC-SEC-AIG-04
 * @owasp   A01 AC-SEC-AIG-01
 * @owasp   A03 AC-SEC-AIG-02
 * @owasp   A09 AC-SEC-AIG-04
 */
export class PromptLibraryVersioningService {
  constructor(
    private readonly prompts: PromptLibraryVersioningRepository,
    private readonly tenants: PromptTenantFlags,
    private readonly validator: RequestValidator,
    private readonly audit: AuditPort,
    private readonly idempotency: IdempotencyPort,
  ) {}

  /**
   * List prompts.
   * In plain words: a platform administrator sees every platform version; a tenant administrator sees every version of its own overrides and the active platform prompts.
   *
   * @contract API-AIG-08
   * @ac       AC-AIG-08, AC-SEC-AIG-01
   */
  async listPrompts(caller: Caller, query: unknown): Promise<PromptPageView> {
    this.known(caller);
    const q = await this.checked(caller, () => checkPromptQuery(this.validator, query));
    const scopes = caller.role === PLATFORM_ADMIN ? [{ scopeKey: PLATFORM_SCOPE, onlyActive: false }] : [{ scopeKey: caller.tenantId, onlyActive: false }, { scopeKey: PLATFORM_SCOPE, onlyActive: true }];
    const page = await this.prompts.list({ scopes, task: q.task, documentType: q.document_type, state: q.state, limit: q.limit ?? DEFAULT_LIMIT, cursor: q.cursor });
    const mine = new Set(page.items.filter((p) => p.scopeKey !== PLATFORM_SCOPE && p.state === 'active').map((p) => p.slot));
    return { items: page.items.map((p) => ({ ...this.view(p), ...(p.scopeKey === PLATFORM_SCOPE && caller.role !== PLATFORM_ADMIN ? { overridden: mine.has(p.slot) } : {}) })), nextCursor: page.nextCursor };
  }

  /**
   * Save a new prompt version.
   * In plain words: the text is saved as the next draft version of its task and document type; nothing earlier changes and nothing is used until it is approved.
   *
   * @contract API-AIG-09
   * @ac       AC-AIG-08, AC-SEC-AIG-02, AC-SEC-AIG-04
   */
  async createPromptVersion(caller: Caller, input: unknown, key?: string): Promise<PromptView> {
    this.known(caller);
    await this.open(caller);
    return this.once(caller, 'create', key, async () => {
      const req = await this.checked(caller, () => checkPromptBody(this.validator, input));
      const scopeKey = this.scopeOf(caller);
      const made = await this.prompts.inTransaction(async (tx) => {
        if ((await this.prompts.count(scopeKey, tx)) >= MAX_PROMPT_VERSIONS) await this.refuse(caller, undefined, 'PROMPT_LIMIT_REACHED');
        const saved = await this.prompts.create(tx, { scopeKey, tenantId: caller.role === PLATFORM_ADMIN ? undefined : caller.tenantId, task: req.task, documentType: req.document_type, text: req.text, actorId: caller.userId });
        await this.record(caller, 'prompt.created', saved.id, 'success', { task: saved.task, document_type: saved.documentType, version: saved.version, length: saved.text.length });
        return saved;
      });
      return this.view(made);
    });
  }

  /**
   * Approve a prompt version.
   * In plain words: the version becomes the active one of its slot and the active one before it is retired, in one step; approving an earlier version is the single-step switch back.
   *
   * @contract API-AIG-10
   * @ac       AC-AIG-08, AC-SEC-AIG-01, AC-SEC-AIG-04
   */
  async approvePromptVersion(caller: Caller, params: unknown, input: unknown, key?: string): Promise<PromptView> {
    this.known(caller);
    await this.open(caller);
    const id = await this.checked(caller, () => checkPromptId(this.validator, params));
    await this.checked(caller, () => checkApproveBody(this.validator, input));
    return this.once(caller, `approve:${id}`, key, async () => {
      const done = await this.prompts.inTransaction(async (tx) => {
        const current = await this.prompts.find(id, tx);
        if (!current || current.scopeKey !== this.scopeOf(caller)) return this.refuse(caller, id, 'PROMPT_NOT_FOUND');
        if (current.state === 'active') return this.refuse(caller, id, 'PROMPT_STATE_NOT_ALLOWED');
        const was = await this.prompts.findActive(current.scopeKey, current.slot);
        const saved = await this.prompts.activate(tx, id, caller.userId);
        await this.record(caller, 'prompt.approved', id, 'success', { task: saved.task, document_type: saved.documentType, version: saved.version, replaced_version: was?.version });
        return saved;
      });
      return this.view(done);
    });
  }

  /**
   * Find the prompt to use.
   * In plain words: the gateway asks here; the active override of the tenant wins, else the active platform prompt for the task and document type, else the platform prompt for the task alone; the answer names the version so the result can record it.
   *
   * @ac AC-AIG-08
   */
  async resolveActivePrompt(tenantId: string, task: string, documentType?: string): Promise<ResolvedPrompt | undefined> {
    const slots = documentType ? [slotOf(task, documentType), task] : [task];
    for (const scopeKey of [tenantId, PLATFORM_SCOPE]) {
      for (const slot of slots) {
        const hit = await this.prompts.findActive(scopeKey, slot);
        if (hit) return { promptId: hit.id, version: hit.version, text: hit.text, source: scopeKey === PLATFORM_SCOPE ? 'platform' : 'tenant' };
      }
    }
    return undefined;
  }

  private scopeOf(caller: Caller): string { return caller.role === PLATFORM_ADMIN ? PLATFORM_SCOPE : caller.tenantId; }

  private view(p: PromptRecord): PromptView {
    return { id: p.id, scope: p.scopeKey === PLATFORM_SCOPE ? 'platform' : 'tenant', task: p.task, documentType: p.documentType, version: p.version, text: p.text, state: p.state, createdAt: p.createdAt, approvedAt: p.approvedAt };
  }

  private known(caller: Caller): void {
    if (caller.role !== PLATFORM_ADMIN && caller.role !== TENANT_ADMIN) throw new Error('FORBIDDEN');
  }

  private async open(caller: Caller): Promise<void> {
    if (caller.role === TENANT_ADMIN && CLOSED.has((await this.tenants.statusOf(caller.tenantId)) ?? 'removed')) await this.refuse(caller, undefined, 'TRANSITION_REFUSED');
  }

  private async refuse(caller: Caller, targetId: string | undefined, code: string): Promise<never> {
    await this.record(caller, 'prompt.refused', targetId, 'refused', { code });
    throw new Error(code);
  }

  /** Run the field checks; on a refusal write a "refused" audit entry (field names only, never values) and pass the error on. */
  private async checked<T>(caller: Caller, check: () => T): Promise<T> {
    try {
      return check();
    } catch (e) {
      const fields = (e as { fields?: FieldProblem[] }).fields;
      await this.record(caller, 'prompt.refused', undefined, 'refused', { code: (e as Error).message, fields: fields?.map((f) => f.field) });
      throw e;
    }
  }

  private once<T>(caller: Caller, what: string, key: string | undefined, run: () => Promise<T>): Promise<T> {
    return key ? this.idempotency.intercept(caller.tenantId, `${caller.userId}:prompts:${what}:${key}`, run) : run();
  }

  private record(caller: Caller, action: string, targetId: string | undefined, result: AuditEntryInput['result'], detail: Record<string, unknown>): Promise<void> {
    return this.audit.write({ actorId: caller.userId, action, tenantId: caller.tenantId, targetId, result, detail });
  }
}
