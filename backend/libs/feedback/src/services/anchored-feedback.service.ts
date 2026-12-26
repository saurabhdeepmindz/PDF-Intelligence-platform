/**
 * @file    anchored-feedback.service.ts
 * @module  EPIC-FBK-01 Feedback and collaboration
 *
 * @description
 * Leaving feedback. In plain words: stores feedback attached to a document, a section, a subsection or a selected text, with the exact selected text and its place, only on a document the person may see.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-26
 *
 * @lld           LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @lld-file      docs/modules/FBK/lld/EPIC-FBK-01/LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @pseudo-source docs/modules/FBK/lld/EPIC-FBK-01/pseudo-code/backend/libs/feedback/src/services/anchored-feedback.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-FBK01-002
 * @ac       AC-FBK-01, AC-FBK-02, AC-FBK-03, AC-FBK-04, AC-SEC-FBK-01, AC-SEC-FBK-02, AC-SEC-FBK-04
 * @contract API-FBK-01
 * @subtask  ST-FBK01-002-BE-02
 */


import { randomUUID } from 'node:crypto';
import type { AuditPort, Caller } from '@pdf/tenancy';
import { feedbackRequest, placeOf } from '../feedback-model';
import type { DocumentText } from '../feedback-model';
import { refuse, WRITER_ROLES } from '../problem';
import type { FeedbackItemRow, FeedbackItemsRepository } from '../repositories/feedback-items';
import type { FeedbackTypesService } from './feedback-types.service';

/** A document as feedback needs it: its version now, whether it is published, and its text. */
export interface FeedbackDocument extends DocumentText { id: string; title: string; version: number; published: boolean }
/** The documents of the platform, as feedback sees them: the document of the caller's tenant that can be used, or nothing. */
export interface FeedbackDocuments { read(caller: Caller, documentId: string): Promise<FeedbackDocument | undefined> }

/**
 * AnchoredFeedbackService
 * Holds the business rules of leaving feedback.
 * In plain words: feedback is kept with the document, its version now, the place (document, section, subsection or selected text, with the exact text) and who wrote it and when; an end user may leave it only on a published document.
 *
 * @rtm      epic EPIC-FBK-01; stories US-FBK01-002; contract API-FBK-01
 * @story    US-FBK01-002
 * @contract API-FBK-01
 * @ac       AC-FBK-01, AC-FBK-02, AC-FBK-03, AC-FBK-04
 * @owasp   A01 AC-SEC-FBK-01
 * @owasp   A03 AC-SEC-FBK-02
 * @owasp   A09 AC-SEC-FBK-04
 */
export class AnchoredFeedbackService {
  constructor(
    private readonly documents: FeedbackDocuments,
    private readonly types: Pick<FeedbackTypesService, 'resolve' | 'defaultKey'>,
    private readonly items: FeedbackItemsRepository,
    private readonly audit: AuditPort,
    private readonly now: () => Date = () => new Date(),
    private readonly initialStatus: (tenantId: string) => Promise<string> = async () => 'pending',
  ) {}

  /** @contract API-FBK-01 @ac AC-FBK-01, AC-FBK-02, AC-FBK-03, AC-FBK-04 */
  async createFeedback(caller: Caller, input: unknown): Promise<FeedbackItemRow> {
    if (!WRITER_ROLES.has(caller.role)) throw new Error('FORBIDDEN');
    const q = feedbackRequest(input);
    if (Array.isArray(q)) return this.refused(caller, q);
    const doc = await this.documents.read(caller, q.documentId);
    if (!doc || (caller.role === 'A6' && !doc.published)) { await this.refusal(caller, 'NOT_FOUND'); throw new Error('NOT_FOUND'); }
    const place = placeOf(q.anchor, doc);
    if (Array.isArray(place)) return this.refused(caller, place);
    const type = q.type === undefined ? await this.types.defaultKey(caller.tenantId) : (await this.types.resolve(caller.tenantId, q.type))?.key;
    if (!type) return this.refused(caller, [{ field: 'type', problem: 'is not a feedback type in use' }]);
    const row = await this.items.insert({
      id: randomUUID(), tenantId: caller.tenantId, documentId: doc.id, version: doc.version, anchorKind: place.kind, sectionId: place.sectionId, blockId: place.blockId, start: place.start, end: place.end, quote: place.quote, page: place.page,
      typeKey: type, body: q.body, status: await this.initialStatus(caller.tenantId), visibility: 'members', authorId: caller.userId, createdAt: this.now(),
    });
    await this.audit.write({ actorId: caller.userId, action: 'feedback.created', tenantId: caller.tenantId, result: 'success', targetId: row.id, detail: { document_id: doc.id, version: doc.version, anchor: place.kind, type, length: row.body.length } });
    return row;
  }

  private async refusal(caller: Caller, code: string): Promise<void> {
    await this.audit.write({ actorId: caller.userId, action: 'feedback.refused', tenantId: caller.tenantId, result: 'refused', detail: { code } });
  }

  private async refused(caller: Caller, problems: Array<{ field: string; problem: string }>): Promise<never> {
    await this.refusal(caller, 'VALIDATION_FAILED');
    throw refuse(problems);
  }
}
