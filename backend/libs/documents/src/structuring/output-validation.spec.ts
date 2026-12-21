/**
 * @file    output-validation.spec.ts
 * @module  EPIC-STR-01 AI document structuring
 *
 * @description
 * Tests of output validation. In plain words: the schema check, the invented/lost/changed content check, retry with the rules alone, human review when the tries are used up, and the record of every check.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-STR01-007
 * @ac       AC-STR-25, AC-STR-26, AC-STR-27, AC-STR-28
 * @contract API-CNT-06
 * @subtask  ST-STR01-007-BE-02
 */


import { buildCanonical } from './canonical-output';
import type { CanonicalDocument } from './canonical-output';
import { detectHeadings } from './heading-hierarchy';
import { numberingOf } from './numbering';
import { MAX_ATTEMPTS, checkSchema, checkSource, validated } from './output-validation';
import { associate } from './section-association';
import { laid } from '../testing/laid-pages';

const PAGES = [laid(1, [['Report', 'title'], ['Page 1', 'header'], ['1 Scope', 'heading'], ['first words', 'paragraph'], ['1.1 Aim', 'heading'], ['aim words', 'list'], ['Page 1 of 2', 'footer']])];
const make = (): CanonicalDocument => {
  const found = detectHeadings(PAGES);
  return buildCanonical({ documentId: 'd1', version: 1, pageCount: 1, fallbackTitle: null, found, association: associate(PAGES, found), numbering: numberingOf(found.headings), ai: { model: null, asked: 0, changed: 0, skipped: 0, limit: 20, failed: null }, chunks: { chunks: 1, retried: 0, failures: [] }, flagBelow: 0.6 });
};
const edit = (f: (d: CanonicalDocument) => void): CanonicalDocument => { const d = JSON.parse(JSON.stringify(make())) as CanonicalDocument; f(d); return d; };

describe('checkSchema (US-STR01-007)', () => {
  it('passes a structure built by the platform (AC-STR-25)', () => {
    expect(checkSchema(make())).toEqual([]);
  });
  it.each([
    ['an unpublished version', (d: CanonicalDocument) => { d.schemaVersion = '9.9'; }, 'schema_version'],
    ['no section', (d: CanonicalDocument) => { d.sections = []; }, 'sections'],
    ['a repeated section id', (d: CanonicalDocument) => { d.sections[1].sectionId = d.sections[0].sectionId; }, 'used twice'],
    ['a parent that does not exist', (d: CanonicalDocument) => { d.sections[1].parentId = 'zz'; }, 'not an earlier section'],
    ['a child not deeper than its parent', (d: CanonicalDocument) => { d.sections[1].level = 1; }, 'deeper than its parent'],
    ['a repeated block id', (d: CanonicalDocument) => { d.sections[1].blocks[0].blockId = d.sections[0].blocks[0].blockId; }, 'block id is used twice'],
    ['a type outside the schema', (d: CanonicalDocument) => { d.sections[0].blocks[0].type = 'table'; }, 'not in the schema'],
    ['an empty text', (d: CanonicalDocument) => { d.sections[0].blocks[0].text = '  '; }, 'text is empty'],
    ['a page outside the document', (d: CanonicalDocument) => { d.sections[0].blocks[0].page = 7; }, 'outside the document'],
    ['a box that is not valid', (d: CanonicalDocument) => { d.sections[0].blocks[0].bbox.width = Number.NaN; }, 'box is not valid'],
    ['a confidence out of range', (d: CanonicalDocument) => { d.sections[0].blocks[0].confidence = 1.5; }, 'confidence'],
    ['a broken order', (d: CanonicalDocument) => { d.sections[0].blocks[0].order = 9; }, 'breaks the sequence'],
  ])('finds %s', (_n, f, text) => {
    expect(checkSchema(edit(f)).map((x) => `${x.where} ${x.problem}`).join(' | ')).toContain(text);
  });
});

describe('checkSource', () => {
  it('passes when every text is in the source and no content is missing; headers, footers and the title are not content (AC-STR-26)', () => {
    expect(checkSource(make(), PAGES)).toEqual([]);
  });
  it('finds invented, changed and lost content', () => {
    const d = edit((x) => { x.sections[0].blocks[0].blockId = 'p9-b9'; x.sections[1].blocks[0].text = 'words that were never there'; });
    expect(checkSource(d, PAGES).map((f) => f.problem.split(':')[0])).toEqual(['invented', 'changed', 'lost']);
    expect(checkSource(d, PAGES)[2].problem).toContain('first words');
  });
  it('ignores a difference in white space only', () => {
    expect(checkSource(edit((x) => { x.sections[0].blocks[0].text = ' first   words '; }), PAGES)).toEqual([]);
  });
});

describe('validated', () => {
  it('accepts a good structure at the first attempt and records both checks (AC-STR-28)', async () => {
    const r = await validated(async () => make(), PAGES);
    expect(r.validation).toMatchObject({ status: 'valid', attempts: 1, reason: null });
    expect(r.validation.checks.map((c) => [c.attempt, c.check, c.passed])).toEqual([[1, 'schema', true], [1, 'source', true]]);
  });
  it('builds again when a check fails, and keeps the record of the failed attempt (AC-STR-27)', async () => {
    const seen: number[] = [];
    const r = await validated(async (n) => { seen.push(n); return n === 1 ? edit((x) => { x.sections[0].blocks[0].blockId = 'p9-b9'; }) : make(); }, PAGES);
    expect(seen).toEqual([1, 2]);
    expect(r.validation).toMatchObject({ status: 'valid', attempts: 2 });
    expect(r.validation.checks.filter((c) => !c.passed).map((c) => [c.attempt, c.check])).toEqual([[1, 'source']]);
  });
  it('marks the structure for human review with the reason when the tries are used up, and never calls it valid', async () => {
    let n = 0;
    const r = await validated(async () => { n += 1; return edit((x) => { x.sections[0].blocks[0].text = 'invented words'; }); }, PAGES);
    expect(n).toBe(MAX_ATTEMPTS);
    expect(r.validation.status).toBe('needs_review');
    expect(r.validation.reason).toMatch(/after 3 attempt\(s\).*changed/);
    expect(r.validation.checks).toHaveLength(MAX_ATTEMPTS * 2);
  });
  it('tries at least once, whatever the number agreed', async () => {
    let n = 0;
    await validated(async () => { n += 1; return make(); }, PAGES, 0);
    expect(n).toBe(1);
  });
});
