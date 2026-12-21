/**
 * @file    routing-rules.spec.ts
 * @module  EPIC-OCR-01 OCR processing and the engines and storage settings
 *
 * @description
 * Tests of automatic routing. In plain words: a page with usable text keeps it, a picture-only page is recognised, named pages are forced, routing off recognises every page with a picture or only the named ones, and a page list outside the document is refused.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-OCR01-003
 * @ac       AC-OCR-06, AC-OCR-07, AC-OCR-08, AC-OCR-09, AC-SEC-OCR-01, AC-SEC-OCR-02, AC-SEC-OCR-03, AC-SEC-OCR-04
 * @contract API-CNT-08
 * @subtask  ST-OCR01-003-BE-01
 */


import type { PageContent } from '../extraction/content-model';
import { hasUsableText, routeOf, routingOf } from './routing-rules';

const block = (text: string) => ({ text, bbox: { x: 0, y: 0, width: 1, height: 1 }, size: 12, font: { typeface: 'x', bold: false, italic: false, color: '#000000' } });
const page = (n: number, text = '', unreadable?: string): PageContent => ({ page: n, width: 595, height: 842, blocks: text ? [block(text)] : [], ...(unreadable ? { unreadable } : {}) });

describe('routingOf (AC-OCR-09)', () => {
  it('is automatic with no page named unless the request says otherwise', () => {
    expect(routingOf({}, 5)).toEqual({ mode: 'auto', forced: null, spec: 'none' });
    expect(routingOf(undefined, 5).mode).toBe('auto');
    expect(routingOf({ routing: 'off' }, 5).mode).toBe('off');
  });
  it('reads a list of pages and ranges and keeps each page once', () => {
    const r = routingOf({ pages: '1,3-4,4' }, 5);
    expect([...(r.forced ?? [])]).toEqual([1, 3, 4]);
    expect(r.spec).toBe('1,3,4');
  });
  it('refuses a page outside the document or a range the wrong way round', () => {
    expect(() => routingOf({ pages: '6' }, 5)).toThrow(/not in the document/);
    expect(() => routingOf({ pages: '0' }, 5)).toThrow();
    expect(() => routingOf({ pages: '4-2' }, 5)).toThrow();
  });
});

describe('hasUsableText (AC-OCR-06)', () => {
  it('needs some letters or digits and no part that could not be decoded', () => {
    expect(hasUsableText(page(1, 'Some words'))).toBe(true);
    expect(hasUsableText(page(1, ''))).toBe(false);
    expect(hasUsableText(page(1, '. - ,'))).toBe(false);
    expect(hasUsableText(page(1, 'ab'))).toBe(false);
    expect(hasUsableText(page(1, 'Words here', 'a font that cannot be decoded'))).toBe(false);
    expect(hasUsableText(page(1, 'தமிழ் எழுத்து'))).toBe(true);
  });
});

describe('routeOf (AC-OCR-06, AC-OCR-07, AC-OCR-09)', () => {
  const auto = routingOf({}, 3);
  it('keeps the text of a page that has usable text and recognises a page that is only a picture', () => {
    expect(routeOf(page(1, 'Typed words'), undefined, auto).do).toBe('keep_text');
    expect(routeOf(page(2), undefined, auto).do).toBe('recognise');
    expect(routeOf(page(3, 'Words', 'broken font'), undefined, auto).do).toBe('recognise');
  });
  it('recognises a named page even when it has text', () => {
    expect(routeOf(page(1, 'Typed words'), undefined, routingOf({ pages: '1' }, 3)).do).toBe('recognise');
    expect(routeOf(page(2, 'Typed words'), undefined, routingOf({ pages: '1' }, 3)).do).toBe('keep_text');
  });
  it('with routing off recognises every page, or only the named pages when some are named', () => {
    const off = routingOf({ routing: 'off' }, 3);
    expect(routeOf(page(1, 'Typed words'), undefined, off).do).toBe('recognise');
    const some = routingOf({ routing: 'off', pages: '2' }, 3);
    expect(routeOf(page(1, 'Typed words'), undefined, some)).toEqual({ do: 'skip', reason: 'routing is off and this page was not named' });
    expect(routeOf(page(2), undefined, some).do).toBe('recognise');
  });
});
