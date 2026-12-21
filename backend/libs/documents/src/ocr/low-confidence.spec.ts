/**
 * @file    low-confidence.spec.ts
 * @module  EPIC-OCR-01 OCR processing and the engines and storage settings
 *
 * @description
 * Tests of low-confidence flagging. In plain words: the threshold comes from the request, else the tenant, else the platform; pages and words below it are flagged with place, score and reason; unreadable pages are flagged; corrections are laid over the words and mark their flags as corrected.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-OCR01-009
 * @ac       AC-OCR-30, AC-OCR-31, AC-OCR-32, AC-OCR-33, AC-OCR-34, AC-SEC-OCR-01, AC-SEC-OCR-02, AC-SEC-OCR-03, AC-SEC-OCR-04
 * @contract API-CNT-08
 * @subtask  ST-OCR01-009-BE-01
 */


import { RequestValidator } from '@pdf/security';
import { DEFAULT_FLAG_BELOW, FLAG_QUERY, applyCorrections, reviewOf, thresholdOf } from './low-confidence';
import type { OcrCorrection, OcrPage } from './ocr-model';

const page = (n: number, over: Partial<OcrPage> = {}): OcrPage => ({ page: n, width: 600, height: 800, status: 'recognised', source: 'recognition', cleanup: [], languages: ['en'], reason: null, engine: 'e', settings: {}, meanConfidence: 0.9, words: [
  { text: 'COLD', confidence: 1, bbox: { x: 10, y: 10, width: 50, height: 20 } }, { text: 'D0WN', confidence: 0.6, bbox: { x: 70, y: 10, width: 50, height: 20 } }, { text: 'LOW', confidence: 0.84, bbox: { x: 130, y: 10, width: 40, height: 20 } }], ...over });
const fix: OcrCorrection = { page: 1, word: 1, original: 'D0WN', text: 'DOWN', by: 'u-1', at: '2026-12-22T10:00:00.000Z' };

describe('low-confidence flagging (US-OCR01-009)', () => {
  it('takes the threshold from the request, else the tenant, else the platform (AC-OCR-32)', () => {
    expect([thresholdOf({ flag_below: '70' }, 90), thresholdOf({}, 90), thresholdOf(undefined, undefined), thresholdOf({ flag_below: '0' }, 90)]).toEqual([70, 90, DEFAULT_FLAG_BELOW, 0]);
    const v = new RequestValidator();
    expect(() => v.validate(FLAG_QUERY, { flag_below: '101' })).toThrow();
    expect(() => v.validate(FLAG_QUERY, { flag_below: 'x' })).toThrow();
    expect(v.validate(FLAG_QUERY, { flag_below: '100' })).toEqual({ flag_below: '100' });
  });
  it('flags every word below the threshold with its page, place, score and reason (AC-OCR-30, AC-OCR-33)', () => {
    const { review } = reviewOf([page(1)], [], 85);
    const words = review.flags.filter((f) => f.word !== null);
    expect(words.map((f) => [f.page, f.word, f.score, f.status])).toEqual([[1, 1, 0.6, 'open'], [1, 2, 0.84, 'open']]);
    expect(words[0].region).toEqual({ x: 70, y: 10, width: 50, height: 20 });
    expect(words[0].reason).toBe('the word was read with confidence 0.60, below the threshold 0.85');
    expect(review).toMatchObject({ threshold: 85, flagCount: 2, openCount: 2, truncated: false });
  });
  it('flags a page whose mean confidence is below the threshold, with the whole page as its place', () => {
    const { review } = reviewOf([page(2, { meanConfidence: 0.62 })], [], 85);
    expect(review.flags[0]).toMatchObject({ page: 2, word: null, score: 0.62, region: { x: 0, y: 0, width: 600, height: 800 } });
    expect(review.flags[0].reason).toBe('the mean confidence of the page (0.62) is below the threshold (0.85)');
  });
  it('flags an unreadable page with the reason it could not be read, and leaves blank and text pages alone', () => {
    const { review } = reviewOf([page(1, { status: 'unreadable', reason: 'the picture cannot be opened', words: [], meanConfidence: null }), page(2, { status: 'blank', words: [], meanConfidence: null }), page(3, { status: 'text_layer', words: [], meanConfidence: null })], [], 85);
    expect(review.flags).toHaveLength(1);
    expect(review.flags[0]).toMatchObject({ page: 1, score: 0, reason: 'the page could not be read: the picture cannot be opened' });
  });
  it('flags nothing when the threshold is zero and everything below 100 when it is 100', () => {
    expect(reviewOf([page(1)], [], 0).review.flagCount).toBe(0);
    expect(reviewOf([page(1)], [], 100).review.flags.filter((f) => f.word !== null)).toHaveLength(2);
  });
  it('lays a correction over the word, keeps the engine reading and marks the flag as corrected (AC-OCR-34)', () => {
    const { pages, review } = reviewOf([page(1)], [fix], 85);
    expect(pages[0].words[1]).toMatchObject({ text: 'DOWN', corrected: true, original: 'D0WN', confidence: 0.6 });
    expect(review.flags.find((f) => f.word === 1)?.status).toBe('corrected');
    expect(review).toMatchObject({ openCount: 1, corrections: [fix] });
  });
  it('lets the last correction of a word count and does not change the page given', () => {
    const p = page(1);
    const shown = applyCorrections([p], [fix, { ...fix, text: 'DOWM', at: '2026-12-22T11:00:00.000Z' }]);
    expect(shown[0].words[1].text).toBe('DOWM');
    expect(p.words[1].text).toBe('D0WN');
    expect(applyCorrections([p], [])[0]).toBe(p);
  });
  it('lists at most 500 flags and says when more were found', () => {
    const many = page(1, { words: Array.from({ length: 600 }, (_, i) => ({ text: 'X', confidence: 0.1, bbox: { x: i, y: 0, width: 1, height: 1 } })) });
    const { review } = reviewOf([many], [], 85);
    expect(review.flags).toHaveLength(500);
    expect(review).toMatchObject({ flagCount: 600, truncated: true });
  });
});
