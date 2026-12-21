/**
 * @file    structure-learning.service.ts
 * @module  EPIC-STR-01 AI document structuring
 *
 * @description
 * Learning from corrections for one tenant. In plain words: a reviewer says a block of a document is a heading of some level, or not a heading; the platform keeps the shape of that text for later documents of the same tenant (and of the same kind of document when given). A tenant can switch learning off and remove what was learned; nothing learned is ever used for another tenant. It has no route yet.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-STR-01-ai-document-structuring-v0.1.md
 * @lld-file      docs/modules/STR/lld/EPIC-STR-01/LLD-EPIC-STR-01-ai-document-structuring-v0.1.md
 * @pseudo-source docs/modules/STR/lld/EPIC-STR-01/pseudo-code/backend/libs/documents/src/services/structure-learning.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-STR01-011
 * @ac       AC-STR-41, AC-STR-42, AC-STR-43, AC-STR-44
 * @contract none
 * @subtask  ST-STR01-011-BE-01
 */


import type { AuditPort, Caller } from '@pdf/tenancy';
import type { TenantStatusPort } from '../document-ports';
import type { StructureLessonRow, StructureLessonsRepository } from '../repositories/structure-lessons';
import { keyOf } from '../structuring/learning';
import { DOC_TYPES } from '../structuring/type-profile';
import type { LayoutAnalysisService } from './layout-analysis.service';

const ROLES = new Set(['A1', 'A2', 'A4']);
const CLOSED = new Set(['deleting', 'removed']);
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const BLOCK = /^p\d{1,5}-b\d{1,5}$/;
export interface Correction { blockId: string; heading: boolean; level?: number; docType?: string | null }
type Problem = { field: string; problem: string };
/** Whether the structuring learns for a tenant (the tenant setting structure_learning). */
export interface LearningSwitch { on(tenantId: string): Promise<boolean> }

/**
 * StructureLearningService
 * Holds the business rules of the story.
 * In plain words: keeps what a tenant's reviewers taught the structuring, and lets the tenant stop it and remove it.
 *
 * @rtm      epic EPIC-STR-01; stories US-STR01-011; contracts none
 * @story    US-STR01-011
 * @contract none
 * @ac       AC-STR-41, AC-STR-42, AC-STR-43, AC-STR-44
 */
export class StructureLearningService {
  constructor(
    private readonly lessons: StructureLessonsRepository,
    private readonly layout: Pick<LayoutAnalysisService, 'getContentLayout'>,
    private readonly learning: LearningSwitch,
    private readonly tenants: TenantStatusPort,
    private readonly audit: AuditPort,
  ) {}

  /** A reviewer's correction of one block of a document. The text is read from the document itself, never taken from the caller. @ac AC-STR-41, AC-STR-42 */
  async learn(caller: Caller, documentId: string, c: Correction): Promise<StructureLessonRow> {
    await this.allowed(caller, 'learn');
    const problems: Problem[] = [];
    if (!BLOCK.test(c.blockId)) problems.push({ field: 'block_id', problem: 'give a block of the layout, such as p2-b5' });
    if (typeof c.heading !== 'boolean') problems.push({ field: 'heading', problem: 'say true or false' });
    if (c.heading && c.level !== undefined && (!Number.isInteger(c.level) || c.level < 1 || c.level > 6)) problems.push({ field: 'level', problem: 'use a level from 1 to 6' });
    if (c.docType && !(DOC_TYPES as readonly string[]).includes(c.docType)) problems.push({ field: 'doc_type', problem: `use one of ${DOC_TYPES.join(', ')}` });
    if (problems.length) throw await this.refused(caller, 'learn', 'VALIDATION_FAILED', problems);
    if (!(await this.learning.on(caller.tenantId))) throw await this.refused(caller, 'learn', 'VALIDATION_FAILED', [{ field: 'learning', problem: 'learning is switched off for this tenant' }]);
    const l = await this.layout.getContentLayout(caller, { document_id: documentId }, {});   // access, tenant and a readable file are checked here
    const block = l.pages.flatMap((p) => p.blocks).find((b) => b.id === c.blockId && b.type !== 'header' && b.type !== 'footer' && b.type !== 'title');
    const key = block ? keyOf(block.text) : '';
    if (!block || !key) throw await this.refused(caller, 'learn', 'VALIDATION_FAILED', [{ field: 'block_id', problem: 'the document has no such block that can be taught' }]);
    const row = await this.lessons.learn({ tenantId: caller.tenantId, docType: c.docType ?? '', key, verdict: c.heading ? 'heading' : 'content', level: c.heading ? (c.level ?? 1) : 0, createdBy: caller.userId });
    await this.audit.write({ actorId: caller.userId, action: 'structure.lesson_learned', tenantId: caller.tenantId, result: 'success', targetId: row.id, detail: { document_id: documentId, verdict: row.verdict, level: row.level, doc_type: row.docType || null, times: row.times } });
    return row;
  }

  /** What the tenant has taught the structuring. @ac AC-STR-43 */
  async list(caller: Caller): Promise<StructureLessonRow[]> {
    await this.allowed(caller, 'list');
    return this.lessons.list(caller.tenantId);
  }

  /** Removes one lesson of the tenant. @ac AC-STR-43 */
  async forget(caller: Caller, lessonId: string): Promise<void> {
    await this.allowed(caller, 'forget');
    if (!UUID.test(lessonId) || !(await this.lessons.remove(caller.tenantId, lessonId))) throw await this.refused(caller, 'forget', 'NOT_FOUND');
    await this.audit.write({ actorId: caller.userId, action: 'structure.lessons_removed', tenantId: caller.tenantId, result: 'success', targetId: lessonId, detail: { count: 1 } });
  }

  /** Removes everything the tenant has taught, and says how many lessons there were. @ac AC-STR-43 */
  async forgetAll(caller: Caller): Promise<number> {
    await this.allowed(caller, 'forget');
    const count = await this.lessons.removeAll(caller.tenantId);
    await this.audit.write({ actorId: caller.userId, action: 'structure.lessons_removed', tenantId: caller.tenantId, result: 'success', detail: { count } });
    return count;
  }

  private async allowed(caller: Caller, what: string): Promise<void> {
    if (!ROLES.has(caller.role)) throw await this.refused(caller, what, 'FORBIDDEN');
    if (CLOSED.has((await this.tenants.statusOf(caller.tenantId)) ?? 'removed')) throw await this.refused(caller, what, 'TRANSITION_REFUSED');
  }

  private async refused(caller: Caller, what: string, code: string, fields?: Problem[]): Promise<Error> {
    await this.audit.write({ actorId: caller.userId, action: 'structure.refused', tenantId: caller.tenantId, result: 'refused', detail: { code, operation: `lesson_${what}` } });
    return fields ? Object.assign(new Error(code), { fields }) : new Error(code);
  }
}
