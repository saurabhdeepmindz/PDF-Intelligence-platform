/**
 * @file    document-comparison.service.spec.ts
 * @module  EPIC-CMP-01 Document comparison and change detection
 *
 * @description
 * Tests of the comparison of two versions (US-CMP01-001): added, deleted and changed text with page and place, the same version, the tenant wall, the limits and the audit record.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 * @lld           LLD-EPIC-CMP-01-document-comparison-v0.1.md
 * @lld-file      docs/modules/CMP/lld/EPIC-CMP-01/LLD-EPIC-CMP-01-document-comparison-v0.1.md
 * @pseudo-source docs/modules/CMP/lld/EPIC-CMP-01/pseudo-code/backend/libs/documents/src/services/document-comparison.service.spec.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-CMP01-001
 * @ac       AC-CMP-01, AC-CMP-02, AC-CMP-03, AC-CMP-04, AC-CMP-05, AC-SEC-CMP-01, AC-SEC-CMP-02, AC-SEC-CMP-04
 * @contract API-DOC-32, API-DOC-33
 * @subtask  ST-CMP01-001-BE-02
 */


import { randomUUID } from 'node:crypto';
import { ContentUnreadable } from '../extraction/content-model';
import type { ContentExtractorPort } from '../extraction/content-model';
import type { ComparisonRow } from '../repositories/document-comparisons';
import { StandInChangeSummaryModel } from '../compare/summary-model';
import type { ChangeSummaryModelPort } from '../compare/summary-model';
import { OTHER, TA, code } from '../testing/structure-fixture';
import { DocumentComparisonService, MAX_UNITS } from './document-comparison.service';

const DOC = '11111111-1111-4111-8111-111111111111';
const BOX = { x: 1, y: 2, width: 3, height: 4 };
const TEXTS: Record<string, string[][]> = {
  'k/v1': [['Introduction to the agreement.', 'The late fee is five percent of the invoice.'], ['Old clause to be removed completely.']],
  'k/v2': [['Introduction to the agreement.', 'The late fee is ten percent of the invoice.'], ['A brand new warranty clause appears here.']],
  'k/h1': [['# 1. Fees', 'The late fee is five percent of the invoice and is paid with the next instalment.', '# 2. Warranty', 'The warranty period is twelve months from the date of delivery of the goods.']],
  'k/h2': [['# 1. Warranty', 'The warranty period is twelve months from the date of delivery of the goods.', '# 2. Fees', 'The late fee is ten percent of the invoice and is paid with the next instalment.', '# 3. Termination', 'Either party may end the agreement with thirty days of written notice.']],
  'k/same': [['Introduction to the agreement.', 'The late fee is five percent of the invoice.'], ['Old clause to be removed completely.']],
};
const extractor: ContentExtractorPort = {
  engine: 'fake',
  extract: async (bytes) => {
    const key = bytes.toString();
    if (key === 'k/locked') throw new ContentUnreadable('the file is protected by a password');
    if (key === 'k/huge') return { engine: 'fake', pages: [{ page: 1, width: 1, height: 1, blocks: Array.from({ length: MAX_UNITS + 1 }, (_, i) => ({ text: `block ${i}`, bbox: BOX, size: 1, font: { typeface: 'a', bold: false, italic: false, color: '#000' } })) }] };
    return { engine: 'fake', pages: TEXTS[key].map((blocks, i) => ({ page: i + 1, width: 600, height: 800, blocks: blocks.map((t, n) => ({ text: t.replace(/^# /, ''), bbox: { x: 72, y: 150 + 50 * n, width: 400, height: 20 }, size: t.startsWith('# ') ? 14 : 10, font: { typeface: 'a', bold: t.startsWith('# '), italic: false, color: '#000' } })) })), extras: { outline: { source: 'bookmarks', items: [{ title: 'Terms', level: 1, page: 1 }], tagged: false, tagHeadings: [] } } };
  },
};

function setup(model: ChangeSummaryModelPort | null = new StandInChangeSummaryModel()) {
  const written: Record<string, unknown>[] = [];
  const audit = { write: async (e: unknown) => { written.push(e as Record<string, unknown>); } } as never;
  const saved: ComparisonRow[] = [];
  const doc = { id: DOC, tenantId: TA.tenantId, version: 2, storageKey: 'k/v2', status: 'Completed' };
  const versions = new Map([[1, { storageKey: 'k/v1' }], [6, { storageKey: 'k/h1' }], [7, { storageKey: 'k/h2' }], [3, { storageKey: 'k/same' }], [4, { storageKey: 'k/locked' }], [5, { storageKey: 'k/huge' }]]);
  const svc = new DocumentComparisonService(
    { find: async (t: string, id: string) => (id === DOC && t === TA.tenantId ? (doc as never) : undefined) },
    { find: async (_t: string, _d: string, v: number) => (versions.get(v) as never) },
    { read: async (_t: string, key: string) => Buffer.from(key) },
    extractor,
    { save: async (r) => { const row = { ...r, id: randomUUID(), createdAt: new Date() }; saved.push(row); return row; }, find: async (t, d, id) => saved.find((s) => s.id === id && s.tenantId === t && s.documentId === d) },
    audit,
    model ?? undefined);
  return { svc, written, saved };
}
const fieldsOf = (p: Promise<unknown>) => p.then(() => [], (e: { fields?: { field: string; problem: string }[] }) => (e.fields ?? []).map((f) => `${f.field}: ${f.problem}`));
const P = { document_id: DOC };

describe('DocumentComparisonService (US-CMP01-001)', () => {
  it('lists what was added, deleted and changed with page, place and section (AC-CMP-01, AC-CMP-02)', async () => {
    const { svc } = setup();
    const r = await svc.compareDocumentVersions(TA, P, { from_version: 1, to_version: 2 });
    expect(r).toMatchObject({ documentId: DOC, fromVersion: 1, toVersion: 2, createdBy: TA.userId, stats: { added: 1, deleted: 1, changed: 1, unchanged: 1, identical: false, pagesFrom: 2, pagesTo: 2 } });
    expect(r.changes.map((c) => c.kind)).toEqual(['changed', 'deleted', 'added']);
    expect(r.changes[0]).toMatchObject({ from: { page: 1, ref: 'p1b2', section: 'whole document', bbox: { x: 72, y: 200, width: 400, height: 20 } }, to: { page: 1, ref: 'p1b2' } });
    expect(r.changes[0].segments.map((s) => s.op)).toEqual(['equal', 'delete', 'insert', 'equal']);
  });
  it('matches the sections by their content when a version has headings: moved, renumbered, changed and added (AC-CMP-06, AC-CMP-07, AC-CMP-08, AC-CMP-09)', async () => {
    const { svc } = setup();
    const r = await svc.compareDocumentVersions(TA, P, { from_version: 6, to_version: 7 });
    expect(r.stats.structured).toEqual({ from: true, to: true });
    expect(r.stats.sections).toMatchObject({ added: 1, removed: 0, changed: 1, unchanged: 1, renumbered: 2 });
    const by = (t: string) => r.sections.find((p) => p.to?.title === t)!;
    expect(by('Warranty')).toMatchObject({ status: 'unchanged', score: 1, renumbered: true, from: { number: '2', title: 'Warranty' }, to: { number: '1' } });
    expect(by('Fees')).toMatchObject({ status: 'changed', renumbered: true });
    expect(by('Fees').changes[0].segments.some((s) => s.op === 'insert' && s.text === 'ten')).toBe(true);
    expect(by('Termination')).toMatchObject({ status: 'added', from: null });
    expect(r.changes.some((c) => c.to?.section === '2 Fees')).toBe(true);
  });
  it('compares only the text, with no sections, when neither version has headings (AC-CMP-06)', async () => {
    const { svc } = setup();
    const r = await svc.compareDocumentVersions(TA, P, { from_version: 1, to_version: 2 });
    expect(r.stats.structured).toEqual({ from: false, to: false });
    expect(r.sections).toEqual([]);
  });
  it('reports no changes for two versions with the same text, and for the same version (AC-CMP-01)', async () => {
    const { svc } = setup();
    expect((await svc.compareDocumentVersions(TA, P, { from_version: 1, to_version: 3 })).stats).toMatchObject({ identical: true, added: 0, deleted: 0, changed: 0, unchanged: 3 });
    expect((await svc.compareDocumentVersions(TA, P, { from_version: 2, to_version: 2 })).stats.identical).toBe(true);
  });
  it('reads the comparison again by its identifier, only for its own tenant and document (AC-CMP-01, AC-CMP-04)', async () => {
    const { svc } = setup();
    const r = await svc.compareDocumentVersions(TA, P, { from_version: 1, to_version: 2 });
    expect((await svc.getComparison(TA, { ...P, comparison_id: r.id })).id).toBe(r.id);
    expect(await code(svc.getComparison(OTHER, { ...P, comparison_id: r.id }))).toBe('NOT_FOUND');
    expect(await code(svc.getComparison(TA, { document_id: '22222222-2222-4222-8222-222222222222', comparison_id: r.id }))).toBe('NOT_FOUND');
    for (const bad of ['x', '', randomUUID(), "x' OR '1'='1", '../x']) expect(await code(svc.getComparison(TA, { ...P, comparison_id: bad }))).toBe('NOT_FOUND');
  });
  it('does not find the document of another tenant or an identifier that is not one (AC-CMP-04, AC-SEC-CMP-01)', async () => {
    const { svc } = setup();
    expect(await code(svc.compareDocumentVersions(OTHER, P, { from_version: 1, to_version: 2 }))).toBe('NOT_FOUND');
    for (const bad of ['x', '', "x' OR '1'='1"]) expect(await code(svc.compareDocumentVersions(TA, { document_id: bad }, { from_version: 1, to_version: 2 }))).toBe('NOT_FOUND');
  });
  it('refuses a version that is not there, one that cannot be read and one that is too large (AC-CMP-05, AC-SEC-CMP-02)', async () => {
    const { svc } = setup();
    expect(await fieldsOf(svc.compareDocumentVersions(TA, P, { from_version: 9, to_version: 2 }))).toEqual(['from_version: version 9 is not a version of this document']);
    expect(await fieldsOf(svc.compareDocumentVersions(TA, P, { from_version: 1, to_version: 4 }))).toEqual(['to_version: the file is protected by a password']);
    expect((await fieldsOf(svc.compareDocumentVersions(TA, P, { from_version: 5, to_version: 2 })))[0]).toMatch(/^from_version: the version has more than 2000 blocks/);
  });
  it('refuses a body outside the contract with the field named (AC-SEC-CMP-02)', async () => {
    const { svc } = setup();
    expect(await fieldsOf(svc.compareDocumentVersions(TA, P, null))).toEqual(['body: send an object with from_version and to_version']);
    expect((await fieldsOf(svc.compareDocumentVersions(TA, P, {})))[0]).toMatch(/^from_version:/);
    for (const v of [0, -1, 1.5, '1', null, 100001]) expect((await fieldsOf(svc.compareDocumentVersions(TA, P, { from_version: v, to_version: 2 })))[0]).toMatch(/^from_version:/);
    expect((await fieldsOf(svc.compareDocumentVersions(TA, P, { from_version: 1 })))[0]).toMatch(/^to_version:/);
    expect(await fieldsOf(svc.compareDocumentVersions(TA, P, { from_version: 1, to_version: 2, extra: 1 }))).toEqual(['extra: this field is not part of the contract']);
    expect(await fieldsOf(svc.compareDocumentVersions(TA, P, { from_version: 1, to_version: 2, ignore_case: 'yes' }))).toEqual(['ignore_case: give true or false']);
  });
  it('can ignore the letter case and keeps the options with the result (AC-CMP-03)', async () => {
    const { svc } = setup();
    const r = await svc.compareDocumentVersions(TA, P, { from_version: 1, to_version: 3, ignore_case: true, ignore_whitespace: false });
    expect(r.options).toEqual({ ignoreWhitespace: false, ignoreCase: true });
  });
  it('records the comparison as numbers and never as text, and a refusal with its code only (AC-SEC-CMP-04)', async () => {
    const { svc, written } = setup();
    await svc.compareDocumentVersions(TA, P, { from_version: 1, to_version: 2 });
    await code(svc.compareDocumentVersions(TA, P, { from_version: 0, to_version: 2 }));
    expect(written[0]).toMatchObject({ action: 'document.compared', result: 'success', tenantId: TA.tenantId, actorId: TA.userId, targetId: DOC, detail: { from_version: 1, to_version: 2, added: 1, deleted: 1, changed: 1 } });
    expect(JSON.stringify(written)).not.toMatch(/late fee|warranty|Introduction/);
    expect(written[1]).toMatchObject({ action: 'document.refused', result: 'refused', detail: { code: 'VALIDATION_FAILED', operation: 'content' } });
  });
});

describe('summary of the changes inside the comparison (US-CMP01-003)', () => {
  it('stores a machine-written summary whose statements point at changes and sections (AC-CMP-10, AC-CMP-11, AC-CMP-12)', async () => {
    const { svc, saved } = setup();
    const r = await svc.compareDocumentVersions(TA, P, { from_version: 6, to_version: 7 });
    expect(r.summary).toMatchObject({ status: 'machine_written', approvedBy: null, dropped: 0 });
    expect(r.summary!.statements.length).toBeGreaterThan(0);
    for (const x of r.summary!.statements) expect(x.changeIds.every((n) => n < r.changes.length) && x.sectionIds.every((n) => n < r.sections.length)).toBe(true);
    expect(saved[0].summary).toEqual(r.summary);
  });
  it('can be switched off, and is not made when nothing changed (AC-CMP-13)', async () => {
    const { svc } = setup();
    expect((await svc.compareDocumentVersions(TA, P, { from_version: 1, to_version: 2, summary: false })).summary).toBeNull();
    expect((await svc.compareDocumentVersions(TA, P, { from_version: 1, to_version: 3 })).summary).toBeNull();
  });
  it('still gives the comparison when the model fails or there is no model (AC-CMP-13)', async () => {
    const down: ChangeSummaryModelPort = { id: 'x', summarize: async () => { throw new Error('down'); } };
    expect((await setup(down).svc.compareDocumentVersions(TA, P, { from_version: 1, to_version: 2 })).summary).toBeNull();
    const r = await setup(null).svc.compareDocumentVersions(TA, P, { from_version: 1, to_version: 2 });
    expect(r.summary).toBeNull();
    expect(r.changes.length).toBeGreaterThan(0);
  });
  it('leaves out what the model says without support, and refuses a wrong option (AC-CMP-11, AC-SEC-CMP-02)', async () => {
    const lying: ChangeSummaryModelPort = { id: 'x', summarize: async () => ({ statements: [{ text: 'Real.', changeIds: [0], sectionIds: [] }, { text: 'Invented.', changeIds: [99], sectionIds: [] }] }) };
    const r = await setup(lying).svc.compareDocumentVersions(TA, P, { from_version: 1, to_version: 2 });
    expect(r.summary!.statements.map((x) => x.text)).toEqual(['Real.']);
    expect(r.summary!.dropped).toBe(1);
    expect(await fieldsOf(setup().svc.compareDocumentVersions(TA, P, { from_version: 1, to_version: 2, summary: 'yes' }))).toEqual(['summary: give true or false']);
    expect((await fieldsOf(setup().svc.compareDocumentVersions(TA, P, { from_version: 1, to_version: 2, language: 'English!' }))).length).toBe(1);
  });
  it('passes the language to the model and keeps the text of the statements out of the record of actions', async () => {
    let seen: string | null = 'none';
    const spy: ChangeSummaryModelPort = { id: 'x', summarize: async (i) => { seen = i.language; return { statements: [] }; } };
    const { svc, written } = setup(spy);
    await svc.compareDocumentVersions(TA, P, { from_version: 1, to_version: 2, language: 'hi' });
    expect(seen).toBe('hi');
    expect(JSON.stringify(written)).not.toMatch(/late fee|warranty|Introduction/);
  });
});

describe('feedback carried inside the comparison (US-CMP01-004)', () => {
  const FB = [{ id: 'f1', section_id: 's1', text: 'The fee wording is unclear.' }, { id: 'f2', section_id: 's2', text: 'Check the warranty period.' }, { id: 'f3', section_id: null, text: 'General remark.' }];
  it('maps feedback of the earlier version to the matched sections and flags the rest (AC-CMP-14, AC-CMP-15, AC-CMP-16)', async () => {
    const { svc } = setup();
    const r = await svc.compareDocumentVersions(TA, P, { from_version: 6, to_version: 7, feedback: FB });
    expect(r.carried).toHaveLength(3);
    const by = Object.fromEntries(r.carried.map((c) => [c.feedbackId, c]));
    expect(by.f1).toMatchObject({ status: 'carried', cameFromVersion: 6, carriedToVersion: 7, fromSection: { title: 'Fees' }, toSection: { title: 'Fees' } });
    expect(by.f2).toMatchObject({ status: 'carried', toSection: { title: 'Warranty', number: '1' }, fromSection: { number: '2' } });
    expect(by.f3.status).toBe('needs_decision');
  });
  it('keeps nothing when no feedback is sent and refuses a wrong list with the field named (AC-SEC-CMP-02)', async () => {
    const { svc } = setup();
    expect((await svc.compareDocumentVersions(TA, P, { from_version: 6, to_version: 7 })).carried).toEqual([]);
    const f = (feedback: unknown) => fieldsOf(svc.compareDocumentVersions(TA, P, { from_version: 6, to_version: 7, feedback }));
    expect(await f('x')).toEqual(['feedback: send a list of at most 200 items']);
    expect(await f(Array.from({ length: 201 }, (_, i) => ({ id: `i${i}`, section_id: null, text: 't' })))).toHaveLength(1);
    expect((await f([{ id: 'a', section_id: null, text: '' }]))[0]).toMatch(/^feedback\[0\]\.text/);
    expect((await f([{ id: 'a', section_id: null, text: 't' }, { id: 'a', section_id: null, text: 't' }]))[0]).toMatch(/^feedback\[1\]\.id: this identifier is used twice/);
    expect((await f([{ id: 'a b', section_id: null, text: 't' }]))[0]).toMatch(/^feedback\[0\]\.id/);
    expect((await f([{ id: 'a', text: 't' }]))[0]).toMatch(/section_id/);
    expect((await f([{ id: 'a', section_id: null, text: 't', extra: 1 }]))[0]).toMatch(/^feedback\[0\]/);
  });
  it('records only the numbers of the feedback, never its text', async () => {
    const { svc, written } = setup();
    await svc.compareDocumentVersions(TA, P, { from_version: 6, to_version: 7, feedback: FB });
    expect(written[0]).toMatchObject({ detail: { feedback_carried: 2, feedback_open: 1 } });
    expect(JSON.stringify(written)).not.toMatch(/unclear|General remark|warranty period/);
  });
});

describe('visual comparison inside the comparison (US-CMP01-005)', () => {
  it('gives the regions that differ with page, box and the page sizes (AC-CMP-18, AC-CMP-20)', async () => {
    const { svc, saved } = setup();
    const r = await svc.compareDocumentVersions(TA, P, { from_version: 1, to_version: 2 });
    expect(r.visual).toMatchObject({ unit: 'pt', origin: 'top-left', pagesWithDifferences: 2, imagesFrom: false, imagesTo: true });
    expect(r.visual!.regionCount).toBe(r.changes.reduce((n, c) => n + (c.from ? 1 : 0) + (c.to ? 1 : 0), 0));
    const first = r.visual!.pages[0];
    expect(first.from).toEqual({ width: 600, height: 800 });
    expect(first.aligned).toBe(true);
    expect(first.regions[0].relative!.x).toBeGreaterThan(0);
    expect(saved[0].visual).toEqual(r.visual);
  });
  it('can be switched off (AC-CMP-21)', async () => {
    const { svc } = setup();
    expect((await svc.compareDocumentVersions(TA, P, { from_version: 1, to_version: 2, visual: false })).visual).toBeNull();
    expect((await fieldsOf(svc.compareDocumentVersions(TA, P, { from_version: 1, to_version: 2, visual: 'no' })))).toEqual(['visual: give true or false']);
  });
  it('has no regions when nothing changed', async () => {
    const { svc } = setup();
    expect((await svc.compareDocumentVersions(TA, P, { from_version: 1, to_version: 3 })).visual).toMatchObject({ regionCount: 0, pages: [] });
  });
});
