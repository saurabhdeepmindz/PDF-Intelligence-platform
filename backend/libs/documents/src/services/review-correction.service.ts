/**
 * @file    review-correction.service.ts
 * @module  EPIC-REV-01 Human review and editing
 *
 * @description
 * Lets a reviewer correct a table, a form field or a pair. In plain words: the corrected value is kept and marked human-verified, the machine value is kept as it was, and the change is recorded in the history; nothing is saved when the review changed meanwhile.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 * @lld           LLD-EPIC-REV-01-review-and-editing-v0.1.md
 * @lld-file      docs/modules/REV/lld/EPIC-REV-01/LLD-EPIC-REV-01-review-and-editing-v0.1.md
 * @pseudo-source docs/modules/REV/lld/EPIC-REV-01/pseudo-code/backend/libs/documents/src/services/review-correction.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-REV01-008
 * @ac       AC-REV-34, AC-REV-35, AC-REV-36, AC-SEC-REV-01, AC-SEC-REV-02, AC-SEC-REV-04
 * @contract API-REV-05
 * @subtask  ST-REV01-008-BE-02
 */



import type { AuditPort, Caller } from '@pdf/tenancy';
import type { FormField } from '../forms/form-model';
import type { KeyValuePair } from '../pairs/key-value-pairs';
import type { ExtractionKind, ReviewCorrectionRow, ReviewRow, ReviewsRepository } from '../repositories/document-reviews';
import type { DocumentRow } from '../repositories/single-file-upload';
import type { DetectedTable } from '../tables/table-detection';
import { correctTable, correctValue, fieldValue, pairValue, tableValue } from '../review/extraction-correction';
import type { ExtractionValue, FieldValue, TableValue } from '../review/extraction-correction';
import { correctionRequest } from '../review/extraction-correction-request';
import { heldByAnother, ownReview } from './review-access';

/** Where the review reads what the machine extracted (the same readers as the content routes). */
export interface ExtractionSource {
  tables(caller: Caller, documentId: string): Promise<DetectedTable[]>;
  fields(caller: Caller, documentId: string): Promise<{ fields: FormField[]; pairs: KeyValuePair[] }>;
}
export interface CorrectionAnswer { row: ReviewRow; correction: ReviewCorrectionRow; changed: boolean }
const ID = /^([tfk])[1-9]\d{0,5}$/;
const KINDS: Record<string, ExtractionKind> = { t: 'table', f: 'field', k: 'pair' };
const same = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b);

/**
 * ReviewCorrectionService
 * Holds the business rules of the story.
 * In plain words: a reviewer corrects an extracted table or field of the caller's own tenant; the corrected value is marked human-verified and the machine value stays beside it.
 *
 * @rtm      epic EPIC-REV-01; stories US-REV01-008; contracts API-REV-05
 * @story    US-REV01-008
 * @contract API-REV-05
 * @ac       AC-REV-34, AC-REV-35, AC-REV-36
 * @owasp   A01 AC-SEC-REV-01
 * @owasp   A03 AC-SEC-REV-02
 * @owasp   A09 AC-SEC-REV-04
 */
export class ReviewCorrectionService {
  constructor(
    private readonly documents: { find(tenantId: string, id: string): Promise<DocumentRow | undefined> },
    private readonly reviews: ReviewsRepository,
    private readonly source: ExtractionSource,
    private readonly audit: AuditPort,
    private readonly now: () => Date = () => new Date(),
  ) {}

  /** @contract API-REV-05 @ac AC-REV-34, AC-REV-35, AC-REV-36 */
  async correct(caller: Caller, params: unknown, input: unknown): Promise<CorrectionAnswer> {
    const row = await ownReview({ documents: this.documents, reviews: this.reviews, audit: this.audit }, caller, params);
    const id = (params as Record<string, unknown>).extraction_id;
    const m = typeof id === 'string' ? ID.exec(id) : null;
    if (!m) throw new Error('EXTRACTION_NOT_FOUND');
    const extractionId = id as string;
    const kind = KINDS[m[1]];
    const q = correctionRequest(input, kind);
    if (Array.isArray(q)) throw Object.assign(new Error('VALIDATION_FAILED'), { fields: q });
    if (row.status === 'approved') throw new Error('REVIEW_CLOSED');
    const now = this.now();
    if (heldByAnother(row, caller, now)) throw Object.assign(new Error('REVIEW_CLAIMED'), { hint: `It is being edited by ${row.claimedBy}.` });
    if (row.revision !== q.baseRevision) throw Object.assign(new Error('REVIEW_CHANGED'), { hint: `The review is now at revision ${row.revision}; read it again.` });
    const kept = (await this.reviews.corrections(caller.tenantId, row.id)).find((k) => k.extractionId === extractionId);
    const original = (kept?.original as unknown as ExtractionValue | undefined) ?? (await this.machineValue(caller, row.documentId, extractionId, kind));
    const base = (kept?.current as unknown as ExtractionValue | undefined) ?? original;
    const next = kind === 'table' ? correctTable(base as TableValue, q) : correctValue(base as FieldValue, q);
    if (kept && same(next, base)) return { row, correction: kept, changed: false };
    const saved = await this.reviews.change({
      tenantId: caller.tenantId, reviewId: row.id, expectedRevision: row.revision, nodes: row.nodes, summary: row.summary, status: row.status === 'open' || row.status === 'returned' ? 'in_progress' : row.status,
      claimedBy: caller.userId, claimedAt: now, ...(row.approvalLevel > 0 ? { approvalLevel: 0 } : {}),
      correction: { extractionId, kind, original: original as unknown as Record<string, unknown>, current: next as unknown as Record<string, unknown>, verifiedBy: caller.userId },
      event: { actorId: caller.userId, kind: 'correct_extraction', nodeId: extractionId, before: { extraction_id: extractionId, kind, value: base }, after: { extraction_id: extractionId, kind, value: next } },
    });
    if (!saved) throw Object.assign(new Error('REVIEW_CHANGED'), { hint: 'The review was changed by someone else; read it again.' });
    await this.audit.write({ actorId: caller.userId, action: 'review.extraction_corrected', tenantId: caller.tenantId, result: 'success', targetId: row.id, detail: { extraction_id: extractionId, kind, cells_changed: q.cells?.length ?? 0, rows_deleted: q.deleteRows?.length ?? 0, columns_deleted: q.deleteColumns?.length ?? 0, revision: saved.revision } });
    const correction = (await this.reviews.corrections(caller.tenantId, row.id)).find((k) => k.extractionId === extractionId) as ReviewCorrectionRow;
    return { row: saved, correction, changed: true };
  }

  /** What the machine found for this extraction; one that is not in the document is not found. */
  private async machineValue(caller: Caller, documentId: string, id: string, kind: ExtractionKind): Promise<ExtractionValue> {
    if (kind === 'table') {
      const t = (await this.source.tables(caller, documentId)).find((x) => x.id === id);
      if (!t) throw new Error('EXTRACTION_NOT_FOUND');
      return tableValue(t);
    }
    const all = await this.source.fields(caller, documentId);
    if (kind === 'field') { const f = all.fields.find((x) => x.id === id); if (!f) throw new Error('EXTRACTION_NOT_FOUND'); return fieldValue(f); }
    const p = all.pairs.find((x) => x.id === id);
    if (!p) throw new Error('EXTRACTION_NOT_FOUND');
    return pairValue(p);
  }
}
