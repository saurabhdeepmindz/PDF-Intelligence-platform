/**
 * @file    ocr-review.service.spec.ts
 * @module  EPIC-OCR-01 OCR processing and the engines and storage settings
 *
 * @description
 * Tests of the review of flagged regions. In plain words: poor readings are flagged for review with page, place, score and reason; the threshold of the tenant or of the request decides; a reviewer corrects a word and the result records who and when and keeps the engine reading; the audit holds no text; a new reading is refused while corrections exist.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-OCR01-009
 * @ac       AC-OCR-30, AC-OCR-31, AC-OCR-32, AC-OCR-33, AC-OCR-34, AC-SEC-OCR-01, AC-SEC-OCR-02, AC-SEC-OCR-03, AC-SEC-OCR-04
 * @contract API-CNT-08
 * @subtask  ST-OCR01-009-BE-02
 */


import { RequestValidator } from '@pdf/security';
import { OTHER, TA, build } from '../testing/ocr-fixture';
import type { ScanPageSpec } from '../testing/scan-builder';
import { OcrReviewService } from './ocr-review.service';

const POOR: ScanPageSpec[] = [{ lines: [{ x: 30, y: 40, text: 'COLD DOWN' }], damage: { specks: 60 } }, { lines: [{ x: 30, y: 40, text: 'LOW' }] }];
const RAW = { cleanup: 'none' };
const code = (p: Promise<unknown>) => p.then(() => 'OK', (e: Error) => e.message);

async function setup(flagBelow?: number) {
  const s = await build(POOR, undefined, ['en'], false, undefined, flagBelow);
  const review = new OcrReviewService(s.service, s.results, new RequestValidator(), { write: async (e: unknown) => { s.written.push(e as Record<string, unknown>); } }, () => new Date('2026-12-22T10:30:00Z'));
  return { ...s, review };
}

describe('flags and review (US-OCR01-009)', () => {
  it('flags the pages and words below the threshold, each with page, place, score and reason, and offers them for review (AC-OCR-30, AC-OCR-31, AC-OCR-33)', async () => {
    const s = await setup();
    const r = await s.service.getContentOcr(TA, { document_id: s.id }, { ...RAW, flag_below: '100' });
    expect(r.review.threshold).toBe(100);
    const mine = r.review.flags.filter((f) => f.page === 1);
    expect(mine.length).toBeGreaterThan(0);
    expect(mine.every((f) => f.score < 1 && f.reason.includes('below the threshold') && f.region.width > 0)).toBe(true);
    expect(r.review.flags.every((f) => f.page === 1)).toBe(true);   // the clean page is not flagged
    expect(r.review.openCount).toBe(r.review.flagCount);
  });
  it('takes the threshold from the tenant setting and lets a request override it (AC-OCR-32)', async () => {
    const strict = await setup(100);
    expect((await strict.service.getContentOcr(TA, { document_id: strict.id }, RAW)).review).toMatchObject({ threshold: 100 });
    expect((await strict.service.getContentOcr(TA, { document_id: strict.id }, { ...RAW, flag_below: '10' })).review).toMatchObject({ threshold: 10, flagCount: 0 });
    const plain = await setup();
    expect((await plain.service.getContentOcr(TA, { document_id: plain.id }, RAW)).review.threshold).toBe(85);
    expect(await code(plain.service.getContentOcr(TA, { document_id: plain.id }, { flag_below: '101' }))).toBe('VALIDATION_FAILED');
  });
  it('does not read again when only the threshold changes', async () => {
    const s = await setup();
    const first = await s.service.getContentOcr(TA, { document_id: s.id }, { ...RAW, flag_below: '100' });
    const second = await s.service.getContentOcr(TA, { document_id: s.id }, { ...RAW, flag_below: '50' });
    expect(second.recognisedAt).toEqual(first.recognisedAt);
    expect(s.written.filter((e) => e.action === 'document.ocr_recognised')).toHaveLength(1);
  });
  it('records a correction with who and when, keeps the engine reading and marks the flag corrected (AC-OCR-34)', async () => {
    const s = await setup();
    const before = await s.service.getContentOcr(TA, { document_id: s.id }, { ...RAW, flag_below: '100' });
    const flagged = before.review.flags.find((f) => f.word !== null) as { page: number; word: number };
    const original = before.pages[0].words[flagged.word].text;
    const c = await s.review.correctWord(TA, { document_id: s.id }, { page: flagged.page, word: flagged.word, text: 'CORRECTED' });
    expect(c).toEqual({ page: 1, word: flagged.word, original, text: 'CORRECTED', by: TA.userId, at: '2026-12-22T10:30:00.000Z' });
    const after = await s.service.getContentOcr(TA, { document_id: s.id }, { ...RAW, flag_below: '100' });
    expect(after.pages[0].words[flagged.word]).toMatchObject({ text: 'CORRECTED', corrected: true, original });
    expect(after.review.corrections).toEqual([c]);
    expect(after.review.flags.find((f) => f.word === flagged.word)?.status).toBe('corrected');
    expect(after.review.openCount).toBe(before.review.openCount - 1);
  });
  it('writes the audit entry with counts and positions but no text', async () => {
    const s = await setup();
    await s.service.getContentOcr(TA, { document_id: s.id }, RAW);
    await s.review.correctWord(TA, { document_id: s.id }, { page: 1, word: 0, text: 'SECRETWORD' });
    const entry = s.written.find((e) => e.action === 'document.ocr_region_corrected');
    expect(entry).toMatchObject({ result: 'success', actorId: TA.userId, detail: { page: 1, word: 0 } });
    expect(JSON.stringify(s.written)).not.toContain('SECRETWORD');
  });
  it('refuses a new reading with other options while corrections exist, and keeps the corrected one', async () => {
    const s = await setup();
    await s.service.getContentOcr(TA, { document_id: s.id }, RAW);
    await s.review.correctWord(TA, { document_id: s.id }, { page: 1, word: 0, text: 'FIXED' });
    expect(await code(s.service.getContentOcr(TA, { document_id: s.id }, {}))).toBe('OCR_CORRECTED');
    expect((await s.service.getContentOcr(TA, { document_id: s.id }, RAW)).pages[0].words[0].text).toBe('FIXED');
  });
  it('refuses a word that is not there, text with control characters, a document not read yet, other roles and other tenants', async () => {
    const s = await setup();
    expect(await code(s.review.correctWord(TA, { document_id: s.id }, { page: 1, word: 0, text: 'X' }))).toBe('VALIDATION_FAILED');   // not read yet
    await s.service.getContentOcr(TA, { document_id: s.id }, RAW);
    expect(await code(s.review.correctWord(TA, { document_id: s.id }, { page: 1, word: 99, text: 'X' }))).toBe('VALIDATION_FAILED');
    expect(await code(s.review.correctWord(TA, { document_id: s.id }, { page: 5, word: 0, text: 'X' }))).toBe('VALIDATION_FAILED');
    expect(await code(s.review.correctWord(TA, { document_id: s.id }, { page: 1, word: 0, text: 'bad\u0007text' }))).toBe('VALIDATION_FAILED');
    expect(await code(s.review.correctWord(TA, { document_id: s.id }, { page: 1, word: 0, text: 'X', extra: 1 }))).toBe('VALIDATION_FAILED');
    expect(await code(s.review.correctWord({ ...TA, role: 'A5' }, { document_id: s.id }, { page: 1, word: 0, text: 'X' }))).toBe('FORBIDDEN');
    expect(await code(s.review.correctWord(OTHER, { document_id: s.id }, { page: 1, word: 0, text: 'X' }))).toBe('NOT_FOUND');
    expect((await s.results.find(TA.tenantId, s.id, 1))?.corrections).toEqual([]);
  });
});
