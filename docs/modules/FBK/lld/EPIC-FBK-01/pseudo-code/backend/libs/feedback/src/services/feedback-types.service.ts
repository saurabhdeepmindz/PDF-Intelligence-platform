/**
 * @file    feedback-types.service.ts
 * @module  EPIC-FBK-01 Feedback and collaboration
 *
 * @description
 * The feedback types of a tenant. In plain words: a tenant starts with four types, may add its own with names in several languages, and retires a type instead of deleting it so that old feedback keeps its type.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-26
 *
 * @lld           LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @lld-file      docs/modules/FBK/lld/EPIC-FBK-01/LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @pseudo-source docs/modules/FBK/lld/EPIC-FBK-01/pseudo-code/backend/libs/feedback/src/services/feedback-types.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-FBK01-003
 * @ac       AC-FBK-06, AC-FBK-07, AC-FBK-08, AC-FBK-09, AC-SEC-FBK-01, AC-SEC-FBK-02, AC-SEC-FBK-04
 * @contract API-FBK-08, API-FBK-09, API-FBK-10
 * @subtask  ST-FBK01-003-BE-01
 */


import { randomUUID } from 'node:crypto';
import type { AuditPort, Caller } from '@pdf/tenancy';
import { ADMIN_ROLES, refuse, UUID, WRITER_ROLES } from '../problem';
import type { FeedbackTypeRow, FeedbackTypesRepository } from '../repositories/feedback-types';
import { DEFAULT_TYPES, languageOf, MAX_TYPES, typeChange, typeRequest } from '../types-model';

/** A type as it is shown: the name in the language asked for when the tenant gave one, the base name otherwise. */
export interface TypeView extends FeedbackTypeRow { name: string }
const viewOf = (r: FeedbackTypeRow, language: string | undefined): TypeView => ({ ...r, name: (language && (r.labels[language] ?? r.labels[language.slice(0, 2)])) || r.label });

/**
 * FeedbackTypesService
 * Holds the business rules of feedback types.
 * In plain words: the types a tenant can choose from when it leaves feedback; only the tenant's own types are ever read or changed.
 *
 * @rtm      epic EPIC-FBK-01; stories US-FBK01-003; contracts API-FBK-08, API-FBK-09, API-FBK-10
 * @story    US-FBK01-003
 * @contract API-FBK-08, API-FBK-09, API-FBK-10
 * @ac       AC-FBK-06, AC-FBK-07, AC-FBK-08, AC-FBK-09
 * @owasp   A01 AC-SEC-FBK-01
 * @owasp   A03 AC-SEC-FBK-02
 * @owasp   A09 AC-SEC-FBK-04
 */
export class FeedbackTypesService {
  constructor(private readonly types: FeedbackTypesRepository, private readonly audit: AuditPort, private readonly now: () => Date = () => new Date()) {}

  /** @contract API-FBK-09 @ac AC-FBK-06, AC-FBK-07, AC-FBK-09 */
  async list(caller: Caller, query: unknown): Promise<TypeView[]> {
    if (!WRITER_ROLES.has(caller.role)) throw new Error('FORBIDDEN');
    const language = languageOf((query as { language?: unknown } | null)?.language);
    return (await this.ensure(caller.tenantId)).map((r) => viewOf(r, language));
  }

  /** @contract API-FBK-08 @ac AC-FBK-06, AC-FBK-09 */
  async create(caller: Caller, input: unknown): Promise<TypeView> {
    this.admin(caller);
    const q = typeRequest(input);
    if (Array.isArray(q)) return this.refused(caller, q);
    const all = await this.ensure(caller.tenantId);
    if (all.length >= MAX_TYPES) return this.refused(caller, [{ field: 'key', problem: `a tenant can hold at most ${MAX_TYPES} types` }]);
    const at = this.now();
    const row: FeedbackTypeRow = { id: randomUUID(), tenantId: caller.tenantId, key: q.key, label: q.label, labels: q.labels, retired: false, sort: Math.max(0, ...all.map((r) => r.sort)) + 1, createdBy: caller.userId, createdAt: at, updatedAt: at };
    if (!(await this.types.insert(row))) return this.refused(caller, [{ field: 'key', problem: 'is already used by a type of this tenant' }]);
    await this.audit.write({ actorId: caller.userId, action: 'feedback_type.created', tenantId: caller.tenantId, result: 'success', targetId: row.id, detail: { languages: Object.keys(row.labels).length } });
    return viewOf(row, undefined);
  }

  /** @contract API-FBK-10 @ac AC-FBK-06, AC-FBK-08, AC-FBK-09 */
  async update(caller: Caller, params: unknown, input: unknown): Promise<TypeView> {
    this.admin(caller);
    const id = (params as { type_id?: unknown } | null)?.type_id;
    const found = typeof id === 'string' && UUID.test(id) ? await this.types.find(caller.tenantId, id.toLowerCase()) : undefined;
    if (!found) { await this.refusal(caller, 'NOT_FOUND'); throw new Error('NOT_FOUND'); }
    const q = typeChange(input);
    if (Array.isArray(q)) return this.refused(caller, q);
    if (q.retired === true && !found.retired && (await this.ensure(caller.tenantId)).filter((r) => !r.retired && r.id !== found.id).length === 0) return this.refused(caller, [{ field: 'retired', problem: 'the last type in use cannot be retired' }]);
    const row = await this.types.update({ ...found, label: q.label ?? found.label, labels: q.labels ?? found.labels, retired: q.retired ?? found.retired, updatedAt: this.now() });
    await this.audit.write({ actorId: caller.userId, action: 'feedback_type.updated', tenantId: caller.tenantId, result: 'success', targetId: row.id, detail: { retired: row.retired } });
    return viewOf(row, undefined);
  }

  /** The type of a key for a new feedback: it must exist and be in use (a retired type is kept for the feedback that has it, and refused for new feedback). */
  async resolve(tenantId: string, key: string): Promise<FeedbackTypeRow | undefined> {
    await this.ensure(tenantId);
    const r = await this.types.findByKey(tenantId, key);
    return r && !r.retired ? r : undefined;
  }

  /** The key a feedback gets when the caller names none. */
  async defaultKey(tenantId: string): Promise<string | undefined> {
    const all = await this.ensure(tenantId);
    return (all.find((r) => r.key === 'general_comment' && !r.retired) ?? all.find((r) => !r.retired))?.key;
  }

  /** The types of the tenant; a tenant that has none yet gets the four it starts with. */
  private async ensure(tenantId: string): Promise<FeedbackTypeRow[]> {
    const have = await this.types.list(tenantId);
    if (have.length > 0) return have;
    const at = this.now();
    await this.types.seed(DEFAULT_TYPES.map((t, i) => ({ id: randomUUID(), tenantId, key: t.key, label: t.label, labels: {}, retired: false, sort: i, createdBy: null, createdAt: at, updatedAt: at })));
    return this.types.list(tenantId);
  }

  private admin(caller: Caller): void {
    if (!ADMIN_ROLES.has(caller.role)) throw new Error('FORBIDDEN');
  }

  private async refusal(caller: Caller, code: string): Promise<void> {
    await this.audit.write({ actorId: caller.userId, action: 'feedback_type.refused', tenantId: caller.tenantId, result: 'refused', detail: { code } });
  }

  private async refused(caller: Caller, problems: Array<{ field: string; problem: string }>): Promise<never> {
    await this.refusal(caller, 'VALIDATION_FAILED');
    throw refuse(problems);
  }
}
