/**
 * @file    conformance-rules.spec.ts
 * @module  EPIC-VAL-01 Validation, preflight and security scanning
 *
 * @description
 * Tests of the standards checks. In plain words: a file built to the rules passes, each broken rule is named with the pages affected, and a new standard can be added to the list.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-VAL01-007
 * @ac       AC-VAL-27, AC-VAL-28, AC-VAL-29, AC-VAL-30, AC-SEC-VAL-01, AC-SEC-VAL-02, AC-SEC-VAL-04
 * @contract none
 * @subtask  ST-VAL01-007-BE-01, ST-VAL01-007-BE-02
 */


import { PDF_A, PDF_UA, checkConformance, summarise } from './conformance-rules';
import type { Standard } from './conformance-rules';

/** A two page file; `good` builds it to the rules of both standards, otherwise each rule is broken in turn through `flaws`. */
function build(flaws: string[] = []): Buffer {
  const has = (f: string): boolean => flaws.includes(f);
  const font = (n: number, embedded: boolean): string => `${n} 0 obj\n<< /Type /Font /Subtype /TrueType /FontDescriptor ${n + 1} 0 R >>\nendobj\n${n + 1} 0 obj\n<< /Type /FontDescriptor ${embedded ? '/FontFile2 99 0 R' : ''} >>\nendobj\n`;
  return Buffer.from(`%PDF-1.7\n1 0 obj\n<< /Type /Catalog /Pages 2 0 R ${has('output') ? '' : '/OutputIntents [ 9 0 R ]'} ${has('tagged') ? '' : '/MarkInfo << /Marked true >> /StructTreeRoot 8 0 R'} ${has('lang') ? '' : '/Lang (en-GB)'} ${has('title') ? '' : '/ViewerPreferences << /DisplayDocTitle true >>'} >>\nendobj\n2 0 obj\n<< /Type /Pages /Kids [3 0 R 4 0 R] /Count 2 >>\nendobj\n3 0 obj\n<< /Type /Page /Parent 2 0 R /Tabs /S /Resources << /Font << /F1 10 0 R >> >> >>\nendobj\n4 0 obj\n<< /Type /Page /Parent 2 0 R ${has('tabs') ? '' : '/Tabs /S'} /Resources << /Font << /F1 ${has('font') ? 12 : 10} 0 R >> >> >>\nendobj\n${font(10, true)}${font(12, false)}${has('xmp') ? '' : '<x:xmpmeta> pdfaid:part 2 </x:xmpmeta>\n'}${has('script') ? '5 0 obj\n<< /S /JavaScript /JS (x) >>\nendobj\n' : ''}${has('encrypt') ? 'trailer\n<< /Encrypt 7 0 R >>\n' : ''}%%EOF\n`);
}

describe('checkConformance', () => {
  it('passes a file built to the rules of both standards', () => {
    const r = checkConformance(build(), ['pdfa', 'pdfua']);
    expect(r.map((x) => [x.standard, x.conforms, x.failed])).toEqual([['pdfa', true, []], ['pdfua', true, []]]);
  });
  it('names every rule that is not met, and the pages affected where the rule is about pages', () => {
    const r = checkConformance(build(['font', 'xmp', 'output', 'script', 'encrypt', 'tabs', 'title']), ['pdfa', 'pdfua']);
    const a = r[0].failed;
    expect(a.map((f) => f.rule)).toEqual(['A-01', 'A-02', 'A-03', 'A-04', 'A-05']);
    expect(a.find((f) => f.rule === 'A-05')?.pages).toEqual([2]);
    expect(a.find((f) => f.rule === 'A-03')?.pages).toBeUndefined();
    expect(r[1].failed.map((f) => [f.rule, f.pages])).toEqual([['U-04', undefined], ['U-05', [2]]]);
    expect(r[0].conforms).toBe(false);
  });
  it('checks only the standards asked for, in the order of the list, and nothing for none', () => {
    expect(checkConformance(build(), ['pdfua']).map((x) => x.standard)).toEqual(['pdfua']);
    expect(checkConformance(build(), [])).toEqual([]);
    expect(checkConformance(build(), ['unknown'])).toEqual([]);
  });
  it('takes a new standard without any other change', () => {
    const mine: Standard = { code: 'mine', name: 'My rules', rules: [{ rule: 'M-01', description: 'Must have two pages.', broken: (c) => (c.pages.length === 2 ? undefined : []) }] };
    expect(checkConformance(build(), ['mine'], [PDF_A, PDF_UA, mine])[0]).toMatchObject({ standard: 'mine', conforms: true });
  });
  it('writes one line for a refusal', () => {
    expect(summarise(checkConformance(build(['xmp', 'output', 'font', 'script']), ['pdfa', 'pdfua']))).toBe('PDF/A (archiving): A-02, A-03, A-04 and more');
    expect(summarise(checkConformance(build(), ['pdfa']))).toBe('');
  });
});
