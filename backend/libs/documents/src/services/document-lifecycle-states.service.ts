/**
 * @file    document-lifecycle-states.service.ts
 * @module  EPIC-DOC-01 Documents, versions and retention
 *
 * @description
 * The business rules of the document lifecycle. In plain words: every document has one of six states; a move is allowed only along the moves the tenant permits and only for the roles the tenant permits, a refused move gives a clear reason and changes nothing, every change is recorded with the person, time and comment, and deleting a document is the move to Deleted.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-DOC-01-documents-versions-and-retention-v0.1.md
 * @lld-file      docs/modules/DOC/lld/EPIC-DOC-01/LLD-EPIC-DOC-01-documents-versions-and-retention-v0.1.md
 * @pseudo-source docs/modules/DOC/lld/EPIC-DOC-01/pseudo-code/backend/libs/documents/src/services/document-lifecycle-states.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-DOC01-007
 * @ac       AC-DOC-19, AC-DOC-20, AC-DOC-21, AC-DOC-22, AC-DOC-23, AC-SEC-DOC-01, AC-SEC-DOC-02, AC-SEC-DOC-04
 * @contract API-DOC-09
 * @subtask  ST-DOC01-007-BE-02
 */


import type { RequestValidator } from '@pdf/security';
import type { AuditPort, Caller } from '@pdf/tenancy';
import type { TenantStatusPort } from '../document-ports';
import { DEFAULT_MOVE_ROLES, DEFAULT_TRANSITIONS, LIFECYCLE_RULES, decideMove } from '../policies/document-lifecycle-states.policy';
import type { LifecycleState, MoveRoles, Transitions } from '../policies/document-lifecycle-states.policy';
import type { DocumentLifecycleStatesRepository, LifecycleEvent } from '../repositories/document-lifecycle-states';

const ROLES = new Set(['A1', 'A2', 'A4']);
const CLOSED = new Set(['deleting', 'removed']);
/** The moves and roles of one tenant. {blue}Until the customer sets its own, the defaults of the policy apply.{/blue} */
export interface LifecycleSetting { transitions: Transitions; roles: MoveRoles }
export interface LifecycleSettingPort { of(tenantId: string): Promise<LifecycleSetting> }
const DEFAULT_SETTING: LifecycleSettingPort = { of: async () => ({ transitions: DEFAULT_TRANSITIONS, roles: DEFAULT_MOVE_ROLES }) };

/**
 * DocumentLifecycleStatesService
 * Holds the business rules of the story.
 * In plain words: a document is Draft, In Review, Approved, Published, Archived or Deleted; it moves only along allowed moves, for allowed roles, and every move is recorded.
 *
 * @rtm      epic EPIC-DOC-01; stories US-DOC01-007; contracts API-DOC-09
 * @story    US-DOC01-007
 * @contract API-DOC-09
 * @ac       AC-DOC-19, AC-DOC-20, AC-DOC-21, AC-DOC-22, AC-DOC-23, AC-SEC-DOC-01, AC-SEC-DOC-02, AC-SEC-DOC-04
 * @owasp   A01 AC-SEC-DOC-01
 * @owasp   A03 AC-SEC-DOC-02
 * @owasp   A09 AC-SEC-DOC-04
 */
export class DocumentLifecycleStatesService {
  constructor(
    private readonly repo: DocumentLifecycleStatesRepository,
    private readonly tenants: TenantStatusPort,
    private readonly validator: RequestValidator,
    private readonly audit: AuditPort,
    private readonly settings: LifecycleSettingPort = DEFAULT_SETTING,
  ) {}

  /** @contract API-DOC-09 @ac AC-DOC-19, AC-DOC-21, AC-DOC-22 Deletes a document (soft delete): the move to Deleted. */
  async deleteDocument(caller: Caller, params: unknown): Promise<void> {
    await this.allowed(caller, 'delete');
    const p = await this.checked(caller, 'delete', () => this.validator.validate(LIFECYCLE_RULES.path, params) as { document_id: string });
    await this.move(caller, p.document_id, 'Deleted', undefined, 'delete');
  }

  /** Moves a document to another state. A platform rule for the features that approve, publish and archive; the contract has no route for it yet. */
  async moveState(caller: Caller, documentId: string, input: unknown): Promise<LifecycleEvent> {
    await this.allowed(caller, 'move');
    const p = await this.checked(caller, 'move', () => this.validator.validate(LIFECYCLE_RULES.path, { document_id: documentId }) as { document_id: string });
    const b = await this.checked(caller, 'move', () => this.validator.validate(LIFECYCLE_RULES.move, input ?? {}) as { state: LifecycleState; comment?: string });
    return this.move(caller, p.document_id, b.state, b.comment, 'move');
  }

  /** Every change of state of a document: who, when, from, to and the comment. */
  async history(caller: Caller, documentId: string): Promise<LifecycleEvent[]> {
    await this.allowed(caller, 'history');
    const p = await this.checked(caller, 'history', () => this.validator.validate(LIFECYCLE_RULES.path, { document_id: documentId }) as { document_id: string });
    const found = await this.repo.history(caller.tenantId, p.document_id);
    if (!found) throw await this.refused(caller, 'NOT_FOUND', 'history');
    return found;
  }

  private async move(caller: Caller, id: string, to: LifecycleState, comment: string | undefined, op: string): Promise<LifecycleEvent> {
    const current = await this.repo.find(caller.tenantId, id);
    if (!current) throw await this.refused(caller, 'NOT_FOUND', op);
    const own = await this.settings.of(caller.tenantId);
    const verdict = decideMove(current.state, to, own.transitions, own.roles, caller.role);
    if (!verdict.ok) throw await this.refused(caller, verdict.code, op, undefined, verdict.reason);
    const event = await this.repo.move(caller.tenantId, id, current.state, to, caller.userId, comment).catch(async (e: Error) => { throw e.message === 'LEGAL_HOLD' ? await this.refused(caller, 'LEGAL_HOLD', op) : e; });
    if (!event) throw await this.refused(caller, 'NOT_FOUND', op);
    await this.audit.write({ actorId: caller.userId, action: to === 'Deleted' ? 'document.deleted' : 'document.lifecycle_changed', tenantId: caller.tenantId, result: 'success', targetId: id, detail: { from: current.state, to, ...(comment ? { comment } : {}) } });
    return event;
  }

  private async allowed(caller: Caller, op: string): Promise<void> {
    if (!ROLES.has(caller.role)) throw await this.refused(caller, 'FORBIDDEN', op);
    if (CLOSED.has((await this.tenants.statusOf(caller.tenantId)) ?? 'removed')) throw await this.refused(caller, 'TRANSITION_REFUSED', op);
  }

  private async checked<T>(caller: Caller, op: string, check: () => T): Promise<T> {
    try { return check(); } catch (e) {
      if ((e as Error).message === 'VALIDATION_FAILED') throw await this.refused(caller, 'VALIDATION_FAILED', op, (e as { fields?: unknown }).fields);
      throw e;
    }
  }

  private async refused(caller: Caller, code: string, operation: string, fields?: unknown, reason?: string): Promise<Error> {
    await this.audit.write({ actorId: caller.userId, action: 'document.refused', tenantId: caller.tenantId, result: 'refused', detail: { code, operation: `lifecycle_${operation}`, ...(reason ? { reason } : {}) } });
    return Object.assign(new Error(code), { ...(fields ? { fields } : {}), ...(reason ? { reason } : {}) });
  }
}
