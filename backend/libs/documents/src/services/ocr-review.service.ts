/**
 * @file    ocr-review.service.ts
 * @module  EPIC-OCR-01 OCR processing and the engines and storage settings
 *
 * @description
 * The review of flagged regions. In plain words: a reviewer corrects the text of one flagged word of a recognised document; the correction is added to the result with who made it and when, the engine reading is kept, and the audit entry holds counts but no text. It has no route of its own yet.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-OCR-01-ocr-and-engines-v0.1.md
 * @lld-file      docs/modules/OCR/lld/EPIC-OCR-01/LLD-EPIC-OCR-01-ocr-and-engines-v0.1.md
 * @pseudo-source docs/modules/OCR/lld/EPIC-OCR-01/pseudo-code/backend/libs/documents/src/services/ocr-review.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-OCR01-009
 * @ac       AC-OCR-30, AC-OCR-31, AC-OCR-32, AC-OCR-33, AC-OCR-34, AC-SEC-OCR-01, AC-SEC-OCR-02, AC-SEC-OCR-03, AC-SEC-OCR-04
 * @contract API-CNT-08
 * @subtask  ST-OCR01-009-BE-02
 */


import type { RequestValidator } from '@pdf/security';
import type { AuditPort, Caller } from '@pdf/tenancy';
import type { OcrCorrection } from '../ocr/ocr-model';
import type { OcrResultsRepository } from '../repositories/ocr-results';
import type { OcrForScannedPagesService } from './ocr-for-scanned-pages.service';

const ROLES = new Set(['A1', 'A2', 'A4']);
const RULES = {
  page: { type: 'int', min: 1, max: 100000 }, word: { type: 'int', min: 0, max: 19999 },
  text: { type: 'string', min: 1, max: 200, pattern: /^[^\u0000-\u001f\u007f]+$/ },
} as const;

/**
 * OcrReviewService
 * Holds the business rules of the story.
 * In plain words: a reviewer corrects a flagged word; the platform records who changed it and when, and keeps what the engine read.
 *
 * @rtm      epic EPIC-OCR-01; stories US-OCR01-009; contracts API-CNT-08
 * @story    US-OCR01-009
 * @contract API-CNT-08
 * @ac       AC-OCR-31, AC-OCR-34, AC-SEC-OCR-01, AC-SEC-OCR-02, AC-SEC-OCR-04
 * @owasp   A01 AC-SEC-OCR-01
 * @owasp   A03 AC-SEC-OCR-02
 * @owasp   A09 AC-SEC-OCR-04
 */
export class OcrReviewService {
  constructor(
    private readonly ocr: Pick<OcrForScannedPagesService, 'keptResult'>,
    private readonly results: OcrResultsRepository,
    private readonly validator: RequestValidator,
    private readonly audit: AuditPort,
    private readonly clock: () => Date = () => new Date(),
  ) {}

  /** @ac AC-OCR-34 Corrects one word of the kept result of a document and records who did it and when. */
  async correctWord(caller: Caller, params: unknown, input: unknown): Promise<OcrCorrection> {
    if (!ROLES.has(caller.role)) throw await this.refused(caller, 'FORBIDDEN');
    const row = await this.ocr.keptResult(caller, params);   // access, tenant and a kept result are checked here
    let v: { page: number; word: number; text: string };
    try { v = this.validator.validate(RULES, input) as typeof v; } catch (e) { throw await this.refused(caller, 'VALIDATION_FAILED', (e as { fields?: Array<{ field: string; problem: string }> }).fields, row.documentId); }
    const page = row.pages.find((p) => p.page === v.page);
    const word = page?.status === 'recognised' ? page.words[v.word] : undefined;
    if (!word) throw await this.refused(caller, 'VALIDATION_FAILED', [{ field: page ? 'word' : 'page', problem: page ? 'is not a word of this page' : 'is not a recognised page of this document' }], row.documentId);
    const c: OcrCorrection = { page: v.page, word: v.word, original: word.text, text: v.text, by: caller.userId, at: this.clock().toISOString() };
    if (!(await this.results.addCorrection(caller.tenantId, row.documentId, row.version, c))) throw new Error('NOT_FOUND');
    await this.audit.write({ actorId: caller.userId, action: 'document.ocr_region_corrected', tenantId: caller.tenantId, result: 'success', targetId: row.documentId, detail: { version: row.version, page: v.page, word: v.word } });
    return c;
  }

  private async refused(caller: Caller, code: string, fields?: Array<{ field: string; problem: string }>, target?: string): Promise<Error> {
    await this.audit.write({ actorId: caller.userId, action: 'document.refused', tenantId: caller.tenantId, result: 'refused', ...(target ? { targetId: target } : {}), detail: { code, operation: 'ocr_review' } });
    return fields ? Object.assign(new Error(code), { fields }) : new Error(code);
  }
}
