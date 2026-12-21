/**
 * @file    output-validation.ts
 * @module  EPIC-STR-01 AI document structuring
 *
 * @description
 * Output validation. In plain words: before a structure is kept as final, it is checked against the published schema and compared with the source text to find invented or lost content. A structure that fails is built again, up to an agreed number of attempts (the later attempts use the rules alone); when the tries are used up it is marked for human review with the reason. Every check made and its result is recorded.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-STR-01-ai-document-structuring-v0.1.md
 * @lld-file      docs/modules/STR/lld/EPIC-STR-01/LLD-EPIC-STR-01-ai-document-structuring-v0.1.md
 * @pseudo-source docs/modules/STR/lld/EPIC-STR-01/pseudo-code/backend/libs/documents/src/structuring/output-validation.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-STR01-007
 * @ac       AC-STR-25, AC-STR-26, AC-STR-27, AC-STR-28
 * @contract API-CNT-06
 * @subtask  ST-STR01-007-BE-02
 */


import type { LaidPage } from '../extraction/layout-analysis.policy';
import { SCHEMA_VERSIONS } from './canonical-output';
import type { CanonicalDocument } from './canonical-output';

export interface Finding { where: string; problem: string }
export interface CheckRecord { attempt: number; check: 'schema' | 'source'; passed: boolean; problems: Finding[] }
export interface Validation { status: 'valid' | 'needs_review'; attempts: number; checks: CheckRecord[]; reason: string | null }
export interface Validated { document: CanonicalDocument; validation: Validation }

/** The number of attempts agreed for building a structure that passes the checks (Suggested). */
export const MAX_ATTEMPTS = 3;
const TYPES: ReadonlySet<string> = new Set(['paragraph', 'list', 'caption', 'footnote']);
const finite = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n);
const same = (t: string): string => t.replace(/\s+/g, ' ').trim();

/** The structure against the published schema: required parts, types, unique ids, valid parents, order and ranges. */
export function checkSchema(d: CanonicalDocument): Finding[] {
  const out: Finding[] = [];
  const bad = (where: string, problem: string): void => { out.push({ where, problem }); };
  if (!SCHEMA_VERSIONS.includes(d.schemaVersion)) bad('schema_version', `${d.schemaVersion} is not a published version`);
  if (!d.document.id) bad('document.id', 'missing');
  if (!d.sections.length) bad('sections', 'a structure has at least one section');
  const seen = new Map<string, number>();
  const blocks = new Set<string>();
  let order = 0;
  d.sections.forEach((s, i) => {
    const at = `sections[${i}]`;
    if (seen.has(s.sectionId)) bad(at, `section id ${s.sectionId} is used twice`);
    if (s.parentId !== null) {
      const parentLevel = seen.get(s.parentId);
      if (parentLevel === undefined) bad(at, `parent ${s.parentId} is not an earlier section`);
      else if (parentLevel >= s.level) bad(at, 'a section must be deeper than its parent');
    }
    if (!Number.isInteger(s.level) || s.level < 0) bad(at, 'level must be a whole number from 0');
    if (s.level === 0 && s.heading) bad(at, 'the opening section has no heading');
    if (s.level > 0 && !s.heading) bad(at, 'a section with a level has a heading');
    seen.set(s.sectionId, s.level);
    for (const b of [...(s.heading ? [{ blockId: s.heading.blockId, page: s.heading.page, bbox: s.heading.bbox, confidence: s.heading.confidence, text: s.heading.text, type: 'heading', order: 0 }] : []), ...s.blocks]) {
      const w = `${at}.${b.blockId}`;
      if (blocks.has(b.blockId)) bad(w, 'block id is used twice');
      blocks.add(b.blockId);
      if (b.type !== 'heading' && !TYPES.has(b.type)) bad(w, `type ${b.type} is not in the schema`);
      if (!b.text || !same(b.text)) bad(w, 'text is empty');
      if (!Number.isInteger(b.page) || b.page < 1 || b.page > Math.max(1, d.document.pageCount)) bad(w, `page ${b.page} is outside the document`);
      if (!finite(b.bbox?.x) || !finite(b.bbox?.y) || !finite(b.bbox?.width) || !finite(b.bbox?.height) || b.bbox.width < 0 || b.bbox.height < 0) bad(w, 'box is not valid');
      if (!finite(b.confidence) || b.confidence < 0 || b.confidence > 1) bad(w, 'confidence is not between 0 and 1');
      if (b.type !== 'heading') { order += 1; if (b.order !== order) bad(w, `order ${b.order} breaks the sequence (expected ${order})`); }
    }
  });
  return out;
}

/** The structure against the source: every text of the structure is in the source (nothing invented) and every content block of the source is in the structure (nothing lost). */
export function checkSource(d: CanonicalDocument, pages: readonly LaidPage[]): Finding[] {
  const source = new Map<string, string>();
  for (const p of pages) for (const b of p.blocks) if (b.type !== 'header' && b.type !== 'footer' && b.type !== 'title') source.set(b.id, same(b.text));
  const out: Finding[] = [];
  const kept = new Set<string>();
  const texts = d.sections.flatMap((s) => [...(s.heading ? [{ id: s.heading.blockId, text: s.heading.text }] : []), ...s.blocks.map((b) => ({ id: b.blockId, text: b.text }))]);
  for (const t of texts) {
    kept.add(t.id);
    const s = source.get(t.id);
    if (s === undefined) out.push({ where: t.id, problem: 'invented: this block is not in the source' });
    else if (s !== same(t.text)) out.push({ where: t.id, problem: 'changed: the text differs from the source' });
  }
  for (const [id, text] of source) if (!kept.has(id)) out.push({ where: id, problem: `lost: "${text.slice(0, 60)}" is not in the structure` });
  return out;
}

/**
 * Builds the structure and checks it; a structure that fails is built again (attempt 2 and later without the model), up to `max` attempts.
 * The last structure is returned either way, but only a structure that passed is valid; the other is marked for human review with the reason.
 */
export async function validated(build: (attempt: number) => Promise<CanonicalDocument>, pages: readonly LaidPage[], max: number = MAX_ATTEMPTS): Promise<Validated> {
  const checks: CheckRecord[] = [];
  let last: CanonicalDocument | null = null, why: string[] = [];
  const tries = Math.max(1, max);
  for (let attempt = 1; attempt <= tries; attempt += 1) {
    last = await build(attempt);
    const schema = checkSchema(last), source = checkSource(last, pages);
    checks.push({ attempt, check: 'schema', passed: !schema.length, problems: schema }, { attempt, check: 'source', passed: !source.length, problems: source });
    why = [...schema, ...source].slice(0, 3).map((f) => `${f.where}: ${f.problem}`);
    if (!schema.length && !source.length) return { document: last, validation: { status: 'valid', attempts: attempt, checks, reason: null } };
  }
  return { document: last as CanonicalDocument, validation: { status: 'needs_review', attempts: tries, checks, reason: `the structure failed the checks after ${tries} attempt(s); first problems: ${why.join('; ')}` } };
}
