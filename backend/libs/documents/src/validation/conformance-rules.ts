/**
 * @file    conformance-rules.ts
 * @module  EPIC-VAL-01 Validation, preflight and security scanning
 *
 * @description
 * Standards checks. In plain words: a list of standards, each a set of named rules checked on the bytes of the file; the report names every rule not met and the pages affected; a new standard is added to the list without changing the rest.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-VAL-01-validation-and-security-scanning-v0.1.md
 * @lld-file      docs/modules/VAL/lld/EPIC-VAL-01/LLD-EPIC-VAL-01-validation-and-security-scanning-v0.1.md
 * @pseudo-source docs/modules/VAL/lld/EPIC-VAL-01/pseudo-code/backend/libs/documents/src/validation/conformance-rules.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-VAL01-007
 * @ac       AC-VAL-27, AC-VAL-28, AC-VAL-29, AC-VAL-30, AC-SEC-VAL-01, AC-SEC-VAL-02, AC-SEC-VAL-04
 * @contract none
 * @subtask  ST-VAL01-007-BE-01, ST-VAL01-007-BE-02
 */


import { scanActiveContent } from './active-content-rules';
import { isEncrypted } from './pdf-scan';
import { indexObjects, pages, refs } from './profiling-rules';
import type { Obj } from './profiling-rules';

export interface RuleResult { rule: string; description: string; pages?: number[] }
export interface StandardReport { standard: string; name: string; conforms: boolean; failed: RuleResult[] }
export interface Context { bytes: Buffer; text: string; objects: Map<number, Obj>; pages: Obj[] }

/** One standard: a code the tenant setting uses, a name, and the rules. A rule returns the pages that break it (an empty list when it is a whole-file rule), or undefined when it is met. */
export interface Standard {
  code: string;
  name: string;
  rules: ReadonlyArray<{ rule: string; description: string; broken: (c: Context) => number[] | undefined }>;
}

const catalog = (c: Context): string => [...c.objects.values()].find((o) => /\/Type\s*\/Catalog\b/.test(o.dict))?.dict ?? '';

/** The dictionary text of what the page's resources name under a key (such as Font), following one reference. */
function resourceEntries(page: Obj, c: Context, key: string): number[] {
  const r = /\/Resources\s*(\d+\s+\d+\s+R)/.exec(page.dict);
  const res = r ? (c.objects.get(refs(r[1])[0])?.dict ?? '') : page.dict;
  const entry = new RegExp(`/${key}\\s*(<<[\\s\\S]*?>>|\\d+\\s+\\d+\\s+R)`).exec(res);
  if (!entry) return [];
  return /R$/.test(entry[1]) ? refs(c.objects.get(refs(entry[1])[0])?.dict ?? '') : refs(entry[1]);
}

const embedded = (font: Obj | undefined, c: Context): boolean => {
  if (!font || /\/Subtype\s*\/Type3\b/.test(font.dict)) return true;
  const d = /\/FontDescriptor\s*(\d+)\s+\d+\s+R/.exec(font.dict);
  return !!d && /\/FontFile[23]?\b/.test(c.objects.get(Number(d[1]))?.dict ?? '');
};

const pageNumbers = (c: Context, bad: (p: Obj) => boolean): number[] | undefined => {
  const hit = c.pages.map((p, i) => (bad(p) ? i + 1 : 0)).filter(Boolean);
  return hit.length ? hit : undefined;
};

export const PDF_A: Standard = {
  code: 'pdfa', name: 'PDF/A (archiving)',
  rules: [
    { rule: 'A-01', description: 'The file must not be encrypted.', broken: (c) => (isEncrypted(c.bytes) ? [] : undefined) },
    { rule: 'A-02', description: 'The file must not hold scripts or launch actions.', broken: (c) => (scanActiveContent(c.bytes).some((f) => f.kind === 'javascript' || f.kind === 'launch') ? [] : undefined) },
    { rule: 'A-03', description: 'The metadata must say which PDF/A part and level the file follows.', broken: (c) => (/pdfaid:part/.test(c.text) ? undefined : []) },
    { rule: 'A-04', description: 'An output intent must describe the colours the file uses.', broken: (c) => (/\/OutputIntents\b/.test(catalog(c)) ? undefined : []) },
    { rule: 'A-05', description: 'Every font used on a page must be embedded in the file.', broken: (c) => pageNumbers(c, (p) => resourceEntries(p, c, 'Font').some((n) => !embedded(c.objects.get(n), c))) },
  ],
};

export const PDF_UA: Standard = {
  code: 'pdfua', name: 'PDF/UA (accessibility)',
  rules: [
    { rule: 'U-01', description: 'The file must be marked as tagged.', broken: (c) => (/\/MarkInfo\s*<<[^>]*\/Marked\s+true/.test(c.text) ? undefined : []) },
    { rule: 'U-02', description: 'The file must have a structure tree.', broken: (c) => (/\/StructTreeRoot\b/.test(catalog(c)) ? undefined : []) },
    { rule: 'U-03', description: 'The language of the document must be set.', broken: (c) => (/\/Lang\s*\(/.test(catalog(c)) ? undefined : []) },
    { rule: 'U-04', description: 'The viewer must be told to show the document title.', broken: (c) => (/\/DisplayDocTitle\s+true/.test(c.text) ? undefined : []) },
    { rule: 'U-05', description: 'Each page must follow the structure order for keyboard use (Tabs S).', broken: (c) => pageNumbers(c, (p) => !/\/Tabs\s*\/S\b/.test(p.dict)) },
  ],
};

/** The standards that can be asked for. Adding one here (and its code to the tenant setting) is all a new standard needs. */
export const STANDARDS: ReadonlyArray<Standard> = [PDF_A, PDF_UA];

export function checkConformance(bytes: Buffer, codes: readonly string[], standards: ReadonlyArray<Standard> = STANDARDS): StandardReport[] {
  const wanted = standards.filter((s) => codes.includes(s.code));
  if (!wanted.length) return [];
  const objects = indexObjects(bytes);
  const c: Context = { bytes, text: bytes.toString('latin1'), objects, pages: pages(objects) };
  return wanted.map((s) => {
    const failed: RuleResult[] = s.rules.flatMap((r) => { const p = r.broken(c); return p ? [{ rule: r.rule, description: r.description, ...(p.length ? { pages: p } : {}) }] : []; });
    return { standard: s.code, name: s.name, conforms: failed.length === 0, failed };
  });
}

/** One line for a refusal: the standards that failed and the first rules. */
export function summarise(reports: StandardReport[]): string {
  return reports.filter((r) => !r.conforms).map((r) => `${r.name}: ${r.failed.slice(0, 3).map((f) => f.rule).join(', ')}${r.failed.length > 3 ? ' and more' : ''}`).join('; ');
}
