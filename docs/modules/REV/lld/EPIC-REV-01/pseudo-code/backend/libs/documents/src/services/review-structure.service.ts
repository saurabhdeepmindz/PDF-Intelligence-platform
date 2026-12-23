/**
 * @file    review-structure.service.ts
 * @module  EPIC-REV-01 Human review and editing
 *
 * @description
 * Gives a reviewer the review of a document. In plain words: opens the review of a document the first time it is asked for (the sections the platform found become the working draft), and after that gives the same draft with every edit made so far; only the tenant that owns the document can reach it.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 * @lld           LLD-EPIC-REV-01-review-and-editing-v0.1.md
 * @lld-file      docs/modules/REV/lld/EPIC-REV-01/LLD-EPIC-REV-01-review-and-editing-v0.1.md
 * @pseudo-source docs/modules/REV/lld/EPIC-REV-01/pseudo-code/backend/libs/documents/src/services/review-structure.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-REV01-001
 * @ac       AC-REV-01, AC-REV-04, AC-SEC-REV-01, AC-SEC-REV-02, AC-SEC-REV-04
 * @contract API-REV-02
 * @subtask  ST-REV01-001-BE-02
 */


import type { AuditPort, Caller } from '@pdf/tenancy';
import type { DocumentRow } from '../repositories/single-file-upload';
import type { ReviewCorrectionRow, ReviewRow, ReviewsRepository } from '../repositories/document-reviews';
import { unusable } from '../operations/merge-split-rules';
import { draftOf } from '../review/draft';
import { refusing } from './content-refusal';
import type { StructureAnswer } from './structured-output.service';

export const REVIEW_ROLES: ReadonlySet<string> = new Set(['A1', 'A2', 'A4', 'A5', 'A6']);
export const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
/** What the answer shows besides the row: the draft is stale when the document has a newer version than the one the review was opened on. */
export interface ReviewView { row: ReviewRow; stale: boolean; title: string; corrections: ReviewCorrectionRow[] }

/**
 * ReviewStructureService
 * Holds the business rules of the story.
 * In plain words: opens and gives the review of a document of the caller's own tenant and only that tenant.
 *
 * @rtm      epic EPIC-REV-01; stories US-REV01-001; contracts API-REV-02
 * @story    US-REV01-001
 * @contract API-REV-02
 * @ac       AC-REV-01, AC-REV-04
 * @owasp   A01 AC-SEC-REV-01
 * @owasp   A03 AC-SEC-REV-02
 * @owasp   A09 AC-SEC-REV-04
 */
export class ReviewStructureService {
  constructor(
    private readonly documents: { find(tenantId: string, id: string): Promise<DocumentRow | undefined> },
    private readonly structure: { getContentStructure(caller: Caller, params: unknown, query: unknown): Promise<StructureAnswer> },
    private readonly reviews: ReviewsRepository,
    private readonly audit: AuditPort,
  ) {}

  /** @contract API-REV-02 @ac AC-REV-01, AC-REV-04 */
  async getReview(caller: Caller, params: unknown): Promise<ReviewView> {
    const doc = await this.own(caller, params);
    return refusing(this.audit, caller, async () => {
      const why = unusable(doc.status);
      if (why) throw Object.assign(new Error('VALIDATION_FAILED'), { fields: [{ field: 'review_id', problem: why }] });
      const found = await this.reviews.find(caller.tenantId, doc.id);
      if (found) return { row: found, stale: found.version !== doc.version, title: doc.title, corrections: await this.reviews.corrections(caller.tenantId, found.id) };
      const built = await this.structure.getContentStructure(caller, { document_id: doc.id }, {});
      const { nodes, summary } = draftOf(built.document, built.review.threshold);
      const { row, created } = await this.reviews.open({ id: doc.id, tenantId: caller.tenantId, documentId: doc.id, version: doc.version, structureVersion: built.generated?.number ?? null, nodes, summary, openedBy: caller.userId });
      if (created) await this.audit.write({ actorId: caller.userId, action: 'review.opened', tenantId: caller.tenantId, result: 'success', targetId: doc.id, detail: { nodes: summary.nodes, flagged: summary.flagged, version: doc.version } });
      return { row, stale: row.version !== doc.version, title: doc.title, corrections: [] };
    });
  }

  /** The document of the path when it is the caller's own; any other value is not found (and recorded as refused). */
  private async own(caller: Caller, params: unknown): Promise<DocumentRow> {
    if (!REVIEW_ROLES.has(caller.role)) throw new Error('FORBIDDEN');
    return refusing(this.audit, caller, async () => {
      const id = (params as Record<string, unknown> | undefined)?.review_id;
      const doc = typeof id === 'string' && UUID.test(id) ? await this.documents.find(caller.tenantId, id.toLowerCase()) : undefined;
      if (!doc || doc.tenantId !== caller.tenantId) throw new Error('NOT_FOUND');
      return doc;
    });
  }
}
