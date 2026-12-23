/**
 * @file    full-text-search.service.spec.ts
 * @module  EPIC-SRC-01 Semantic search and knowledge base
 *
 * @description
 * Tests of the word search (US-SRC01-001): the passages found with document, page, section and marked extract, the ranking, the filters, only the caller's tenant, the limits, the documents that cannot be read, and the audit without text.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 * @story    US-SRC01-001
 * @ac       AC-SRC-01, AC-SRC-02, AC-SRC-03, AC-SRC-04, AC-SRC-05, AC-SEC-SRC-02, AC-SEC-SRC-04
 * @contract API-SRC-01
 * @subtask  ST-SRC01-001-BE-02
 */


import { StandInEmbeddingModel, similarity } from '../search/embedding';
import { mark, queryTerms, rank } from '../search/fulltext';
import { fuse } from '../search/hybrid';
import { OTHER, TA, code } from '../testing/structure-fixture';
import type { EmbeddingModelPort } from '../search/embedding';
import { FullTextSearchService } from './full-text-search.service';

const D1 = '11111111-1111-4111-8111-111111111111';
const D2 = '22222222-2222-4222-8222-222222222222';
const D3 = '33333333-3333-4333-8333-333333333333';
const BOX = { x: 1, y: 2, width: 3, height: 4 };
const row = (id: string, over: Record<string, unknown> = {}) => ({ id, tenantId: TA.tenantId, title: `Doc ${id.slice(0, 2)}`, tags: [] as string[], status: 'Completed', version: 1, contentHash: id, classification: undefined, createdAt: new Date('2026-12-10T10:00:00Z'), ...over });
const sec = (id: string, printed: string | null, title: string | null, blocks: Array<[string, number, string]>) => ({ sectionId: id, number: printed ? { printed } : null, title, heading: title ? { blockId: `${id}-h`, text: title, page: blocks[0]?.[1] ?? 1, bbox: BOX } : null, blocks: blocks.map(([b, page, text]) => ({ blockId: b, type: 'paragraph', page, text, bbox: BOX })) });
const DOCS: Record<string, unknown[]> = {
  [D1]: [sec('s1', '1', 'Payment terms', [['b1', 1, 'Payment is due within thirty days of the invoice date.'], ['b2', 1, 'Late payment carries interest at two percent.']]), sec('s2', '2', 'Termination', [['b3', 2, 'Either party may terminate this agreement with ninety days written notice.']])],
  [D2]: [sec('t1', null, null, [['c1', 1, 'The weather was mild and the garden was green all week.'], ['c2', 3, 'Payment of the annual fee is made in advance.']])],
  [D3]: [sec('u1', '1', 'Delivery', [['e1', 1, 'The supplier shall deliver the goods within thirty days.']])],
};
function setup(rows: Array<ReturnType<typeof row>> = [row(D1, { title: 'Contract', tags: ['legal'], classification: 'contract' }), row(D2, { title: 'Notes', tags: ['misc'], createdAt: new Date('2026-11-01T10:00:00Z') }), row(D3, { title: 'Order', tags: ['legal'], classification: 'order' })]) {
  const written: Record<string, unknown>[] = [];
  const reads: string[] = [];
  const audit = { write: async (e: unknown) => { written.push(e as Record<string, unknown>); } } as never;
  const structure = { getContentStructure: async (_c: unknown, p: { document_id: string }) => { reads.push(p.document_id); const s = DOCS[p.document_id]; if (!s) throw new Error('NOT_FOUND'); return { document: { sections: s } }; } } as never;
  const catalogue = { list: async (t: string, q: { status?: string; tag?: string }) => ({ items: rows.filter((r) => r.tenantId === t && (!q.status || r.status === q.status) && (!q.tag || r.tags.includes(q.tag))) }), find: async (t: string, id: string) => rows.find((r) => r.id === id && r.tenantId === t) };
  return { written, reads, svc: new FullTextSearchService(catalogue as never, structure, audit) };
}
const search = (t: ReturnType<typeof setup>, body: unknown, caller = TA) => t.svc.searchDocuments(caller, body);
const fieldsOf = (p: Promise<unknown>) => p.then(() => [], (e: { fields?: { field: string; problem: string }[] }) => (e.fields ?? []).map((f) => `${f.field}: ${f.problem}`));

describe('fulltext (US-SRC01-001)', () => {
  it('cuts words, leaves out very common words and stems lightly', () => {
    expect(queryTerms('The payments of the invoices')).toEqual(['payment', 'invoice']);
    expect(queryTerms('a of the')).toEqual([]);
  });
  it('ranks the passage with more and rarer words first and leaves out passages with none', () => {
    const ps = [{ documentId: 'a', blockId: '1', page: 1, sectionId: null, text: 'payment due', kind: 'text' as const }, { documentId: 'a', blockId: '2', page: 1, sectionId: null, text: 'payment payment invoice', kind: 'text' as const }, { documentId: 'a', blockId: '3', page: 1, sectionId: null, text: 'nothing here', kind: 'text' as const }];
    const hits = rank(ps, ['payment', 'invoice']);
    expect(hits.map((h) => h.passage.blockId)).toEqual(['2', '1']);
    expect(hits[0].matched).toEqual(['payment', 'invoice']);
  });
  it('marks the matching words inside a short extract', () => {
    const text = `${'x '.repeat(300)}the payment is due ${'y '.repeat(300)}`;
    const m = mark(text, ['payment']);
    expect(m.extract.length).toBeLessThanOrEqual(240);
    expect(m.highlights).toHaveLength(1);
    expect(m.extract.slice(m.highlights[0].start, m.highlights[0].end)).toBe('payment');
  });
});

describe('FullTextSearchService (US-SRC01-001)', () => {
  it('finds the passages with the document, the page, the section and the marked words (AC-SRC-01, AC-SRC-03)', async () => {
    const r = await search(setup(), { query: 'payment due' });
    expect(r).toMatchObject({ mode: 'words', engine: 'stand-in-fulltext-1', documentsSearched: 3, documentsSkipped: 0, truncated: false, hint: null });
    const top = r.results[0];
    expect(top).toMatchObject({ documentId: D1, title: 'Contract', page: 1, sectionId: 's1', sectionNumber: '1', sectionTitle: 'Payment terms', blockId: 'b1', kind: 'text', matched: ['payment', 'due'] });
    expect(top.extract).toBe('Payment is due within thirty days of the invoice date.');
    expect(top.extract.slice(top.highlights[0].start, top.highlights[0].end)).toBe('Payment');
    expect(top.highlights.map((h) => top.extract.slice(h.start, h.end))).toEqual(['Payment', 'due']);
    expect(r.results.map((x) => x.documentId)).toContain(D2);
  });
  it('searches the titles of sections as well (AC-SRC-01)', async () => {
    const r = await search(setup(), { query: 'termination' });
    expect(r.results[0]).toMatchObject({ kind: 'heading', blockId: 's2-h', extract: 'Termination' });
  });
  it('narrows the results by labels, type, status, date and one document (AC-SRC-02)', async () => {
    const t = setup();
    const ids = async (body: unknown) => [...new Set((await search(t, body)).results.map((x) => x.documentId))].sort();
    expect(await ids({ query: 'thirty days' })).toEqual([D1, D3]);
    expect(await ids({ query: 'thirty days', filters: { tags: ['legal'] } })).toEqual([D1, D3]);
    expect(await ids({ query: 'thirty days', filters: { document_type: 'CONTRACT' } })).toEqual([D1]);
    expect(await ids({ query: 'thirty days', filters: { status: 'Completed' } })).toEqual([D1, D3]);
    expect(await ids({ query: 'thirty days', filters: { status: 'Failed' } })).toEqual([]);
    expect(await ids({ query: 'payment', filters: { created_from: '2026-12-01' } })).toEqual([D1]);
    expect(await ids({ query: 'payment', filters: { created_to: '2026-11-30' } })).toEqual([D2]);
    expect(await ids({ query: 'payment', document_id: D2 })).toEqual([D2]);
    expect(await ids({ query: 'payment', filters: { tags: ['legal', 'misc'] } })).toEqual([]);
  });
  it('gives a hint when nothing matches (AC-SRC-01)', async () => {
    const r = await search(setup(), { query: 'zebra' });
    expect(r).toMatchObject({ results: [], total: 0, hint: 'nothing matched: try fewer or other words, or widen the filters' });
  });
  it('never reaches the documents of another tenant (AC-SRC-04)', async () => {
    const t = setup([row(D1), row(D2, { tenantId: OTHER.tenantId })]);
    const docs = async (c: typeof TA) => [...new Set((await search(t, { query: 'payment' }, c)).results.map((x) => x.documentId))];
    expect(await docs(TA)).toEqual([D1]);
    expect(await docs(OTHER)).toEqual([D2]);
    expect(await code(search(t, { query: 'payment', document_id: D1 }, OTHER))).toBe('NOT_FOUND');
    expect(await code(search(t, { query: 'payment', document_id: '99999999-9999-4999-8999-999999999999' }))).toBe('NOT_FOUND');
  });
  it('does not search a document that is being deleted (AC-SRC-04)', async () => {
    const t = setup([row(D1, { status: 'deleting' }), row(D2)]);
    expect([...new Set((await search(t, { query: 'payment' })).results.map((x) => x.documentId))]).toEqual([D2]);
  });
  it('limits the number of results and the length of the query (AC-SRC-05)', async () => {
    const t = setup();
    expect((await search(t, { query: 'thirty days payment', limit: 1 })).results).toHaveLength(1);
    expect((await search(t, { query: 'thirty days payment', limit: 1 })).total).toBeGreaterThan(1);
    expect((await search(t, { query: 'thirty days payment' })).limit).toBe(10);
    expect(await fieldsOf(search(t, { query: 'x'.repeat(201) }))).toEqual(['query: give words of 1 to 200 characters']);
    expect(await fieldsOf(search(t, { query: 'payment', limit: 51 }))).toEqual(['limit: give a whole number from 1 to 50']);
    expect(await fieldsOf(search(t, { query: 'payment', limit: 0 }))).toEqual(['limit: give a whole number from 1 to 50']);
  });
  it('skips a document that cannot be read and says so (AC-SRC-01)', async () => {
    const t = setup([row(D1), row('44444444-4444-4444-8444-444444444444')]);
    const r = await search(t, { query: 'payment' });
    expect(r).toMatchObject({ documentsSearched: 1, documentsSkipped: 1 });
    expect(r.results.every((x) => x.documentId === D1)).toBe(true);
  });
  it('reads each document version once and keeps what it read (AC-SRC-01)', async () => {
    const t = setup();
    await search(t, { query: 'payment' });
    await search(t, { query: 'thirty' });
    expect(t.reads.filter((x) => x === D1)).toHaveLength(1);
  });
  it('records the search as a digest and counts, never as text (AC-SEC-SRC-04)', async () => {
    const t = setup();
    await search(t, { query: 'payment due' });
    const e = t.written.at(-1)!;
    expect(e).toMatchObject({ action: 'search.performed', actorId: TA.userId, tenantId: TA.tenantId, result: 'success', detail: { operation: 'search', mode: 'words', query_length: 11 } });
    expect((e.detail as Record<string, string>).query_digest).toMatch(/^[0-9a-f]{16}$/);
    expect(JSON.stringify(t.written)).not.toMatch(/payment|thirty|Contract/);
  });
  it('refuses a body outside the contract with the field named and records the refusal (AC-SEC-SRC-02)', async () => {
    const t = setup();
    expect(await fieldsOf(search(t, null))).toEqual(['body: send an object with a query']);
    expect(await fieldsOf(search(t, {}))).toEqual(['query: give words of 1 to 200 characters']);
    expect(await fieldsOf(search(t, { query: 5 }))).toEqual(['query: give words of 1 to 200 characters']);
    expect(await fieldsOf(search(t, { query: 'a of the' }))).toEqual(['query: give at least one word of two or more letters that is not a very common word']);
    expect(await fieldsOf(search(t, { query: 'payment', mode: 'fast' }))).toEqual(['mode: give words or meaning or both']);
    expect(await fieldsOf(search(t, { query: 'payment', document_id: 'x' }))).toEqual(['document_id: give the identifier of a document']);
    expect(await fieldsOf(search(t, { query: 'payment', top: 3 }))).toEqual(['top: this field is not part of the contract']);
    expect(await fieldsOf(search(t, { query: 'payment', filters: { color: 'red' } }))).toEqual(['filters.color: this field is not part of the contract']);
    expect(await fieldsOf(search(t, { query: 'payment', filters: { tags: [] } }))).toEqual(['filters.tags: give 1 to 10 labels of 1 to 50 characters']);
    expect((await fieldsOf(search(t, { query: 'payment', filters: { status: 'Gone' } })))[0]).toMatch(/^filters.status/);
    expect(await fieldsOf(search(t, { query: 'payment', filters: { created_from: '2026-02-30' } }))).toEqual(['filters.created_from: give a day as YYYY-MM-DD']);
    expect(await fieldsOf(search(t, { query: 'payment', filters: { created_from: '2026-12-02', created_to: '2026-12-01' } }))).toEqual(['filters.created_from: must not be after created_to']);
    expect(t.written.some((e) => (e as { action?: string }).action === 'document.refused')).toBe(true);
  });
});

describe('meaning search (US-SRC01-002)', () => {
  const SIMILAR = (a: string, b: string) => StandInEmbeddingModel.prototype.embed.call(new StandInEmbeddingModel(), [a, b]).then(([x, y]) => similarity(x, y));
  it('puts texts of the same meaning close and unrelated texts far (AC-SRC-06)', async () => {
    expect(await SIMILAR('salary of the employee', 'remuneration paid to staff')).toBeGreaterThan(0.5);
    expect(await SIMILAR('salary of the employee', 'the weather was mild and green')).toBeLessThan(0.1);
    expect(await SIMILAR('payment due', 'payment due')).toBeCloseTo(1, 5);
  });
  it('finds passages by meaning when no word is the same, within the tenant (AC-SRC-06, AC-SRC-07)', async () => {
    const t = setup();
    const r = await search(t, { query: 'cancel the contract', mode: 'meaning' });
    expect(r).toMatchObject({ mode: 'meaning', model: 'stand-in-embedding-1', engine: 'stand-in-embedding-1' });
    expect(r.results[0]).toMatchObject({ documentId: D1, matched: [] });
    const body = r.results.find((x) => x.blockId === 'b3')!;
    expect(body.extract).toContain('terminate this agreement');
    expect(body.highlights).toEqual([]);
    expect(r.results[0].score).toBeGreaterThan(0.2);
    expect(r.results.every((x) => x.score >= 0.2)).toBe(true);
    const sc = r.results.map((x) => x.score);
    expect(sc).toEqual([...sc].sort((a, b) => b - a));
    expect((await search(t, { query: 'cancel the contract', mode: 'meaning' }, OTHER)).results).toEqual([]);
    expect((await search(t, { query: 'zebra quartz', mode: 'meaning' })).results).toEqual([]);
  });
  it('limits a meaning search to one document and keeps the filters (AC-SRC-07)', async () => {
    const t = setup();
    expect([...new Set((await search(t, { query: 'fee for the year', mode: 'meaning', document_id: D2 })).results.map((x) => x.documentId))]).toEqual([D2]);
    expect((await search(t, { query: 'fee for the year', mode: 'meaning', filters: { document_type: 'order' } })).results.every((x) => x.documentId === D3)).toBe(true);
  });
  it('uses the model that is set, makes the numbers once for each model and again after a rebuild (AC-SRC-08, AC-SRC-09)', async () => {
    const calls: number[] = [];
    const make = (id: string): EmbeddingModelPort => ({ id, embed: async (ts) => { calls.push(ts.length); return ts.map((x) => { const v = new Array<number>(256).fill(0); v[x.length % 256] = 1; return v; }); } });
    const t = setup();
    const svc = (m: EmbeddingModelPort) => new FullTextSearchService({ list: async (tn: string) => ({ items: [row(D1)].filter((r) => r.tenantId === tn) }), find: async () => undefined } as never, { getContentStructure: async (_c: unknown, p: { document_id: string }) => ({ document: { sections: DOCS[p.document_id] } }) } as never, { write: async () => undefined } as never, m);
    const a = svc(make('model-a'));
    await a.searchDocuments(TA, { query: 'payment', mode: 'meaning' });
    const first = calls.length;
    await a.searchDocuments(TA, { query: 'payment due', mode: 'meaning' });
    expect(calls.length).toBe(first + 1);   // only the new query is made: the passages are kept
    a.rebuild(TA.tenantId);
    await a.searchDocuments(TA, { query: 'payment', mode: 'meaning' });
    expect(calls.length).toBe(first + 1 + 2);   // the passages are made again, then the query
    expect((await svc(make('model-b')).searchDocuments(TA, { query: 'payment', mode: 'meaning' })).model).toBe('model-b');
    expect(t.written).toEqual([]);
  });
  it('records a meaning search with the model and never the words (AC-SEC-SRC-04)', async () => {
    const t = setup();
    await search(t, { query: 'cancel the contract', mode: 'meaning' });
    expect(t.written.at(-1)).toMatchObject({ action: 'search.performed', detail: { mode: 'meaning', engine: 'stand-in-embedding-1' } });
    expect(JSON.stringify(t.written)).not.toMatch(/cancel|contract/i);
  });
});

describe('hybrid ranking (US-SRC01-003)', () => {
  const p = (id: string) => ({ documentId: 'a', blockId: id, page: 1, sectionId: null, text: id, kind: 'text' as const });
  it('adds the two scores by their weights and keeps both parts (AC-SRC-11, AC-SRC-12, AC-SRC-14)', () => {
    const w = [{ passage: p('1'), score: 4, matched: ['x'] }, { passage: p('2'), score: 2, matched: ['x'] }];
    const m = [{ passage: p('2'), score: 0.8, matched: [] }, { passage: p('3'), score: 0.6, matched: [] }];
    const r = fuse(w, m, { words: 0.5, meaning: 0.5 });
    expect(r.map((x) => [x.passage.blockId, x.score, x.words, x.meaning])).toEqual([['2', 0.65, 0.5, 0.8], ['1', 0.5, 1, null], ['3', 0.3, null, 0.6]]);
    expect(fuse(w, m, { words: 1, meaning: 0 }).map((x) => x.passage.blockId)).toEqual(['1', '2', '3']);
    expect(fuse(w, m, { words: 0, meaning: 1 }).map((x) => x.passage.blockId)).toEqual(['2', '3', '1']);
    expect(fuse([], [], { words: 1, meaning: 1 })).toEqual([]);
  });
  it('searches by words, meaning or both in each request and shows the parts of the score (AC-SRC-11, AC-SRC-13, AC-SRC-14)', async () => {
    const t = setup();
    const both = await search(t, { query: 'payment due within thirty days', mode: 'both' });
    expect(both).toMatchObject({ mode: 'both', model: 'stand-in-embedding-1', weights: { words: 0.5, meaning: 0.5 }, engine: 'hybrid(stand-in-fulltext-1+stand-in-embedding-1)' });
    const top = both.results[0];
    expect(top.score).toBeGreaterThan(0.5);
    expect(top.scoring.words).toBe(1);
    expect(top.scoring.meaning).toBeGreaterThan(0.2);
    expect(top.matched.length).toBeGreaterThan(0);
    expect((await search(t, { query: 'payment', mode: 'words' })).results[0].scoring).toMatchObject({ meaning: null });
    expect((await search(t, { query: 'cancel the contract', mode: 'meaning' })).results[0].scoring).toMatchObject({ words: null });
    const sc = both.results.map((x) => x.score);
    expect(sc).toEqual([...sc].sort((a, b) => b - a));
  });
  it('lets the weights be set for a request and for the service (AC-SRC-12)', async () => {
    const t = setup();
    const onlyMeaning = await search(t, { query: 'cancel the contract', mode: 'both', weights: { words: 0, meaning: 1 } });
    expect(onlyMeaning.weights).toEqual({ words: 0, meaning: 1 });
    expect(onlyMeaning.results.length).toBeGreaterThan(0);
    const onlyWords = await search(t, { query: 'cancel the contract', mode: 'both', weights: { words: 1, meaning: 0 } });
    expect(onlyWords.results.every((x) => x.scoring.words !== null || x.score === 0)).toBe(true);
  });
  it('records a hybrid search with the weights and no words (AC-SEC-SRC-04)', async () => {
    const t = setup();
    await search(t, { query: 'payment due', mode: 'both', weights: { words: 0.7, meaning: 0.3 } });
    expect(t.written.at(-1)).toMatchObject({ action: 'search.performed', detail: { mode: 'both', engine: 'hybrid', weights: { words: 0.7, meaning: 0.3 } } });
    expect(JSON.stringify(t.written)).not.toMatch(/payment/);
  });
  it('refuses weights outside the contract with the field named (AC-SEC-SRC-02)', async () => {
    const t = setup();
    expect(await fieldsOf(search(t, { query: 'payment', weights: { words: 1, meaning: 1 } }))).toEqual(['weights: weights go with mode both']);
    expect(await fieldsOf(search(t, { query: 'payment', mode: 'both', weights: [] }))).toEqual(['weights: send an object with words and meaning']);
    expect(await fieldsOf(search(t, { query: 'payment', mode: 'both', weights: { words: 2, meaning: 0 } }))).toEqual(['weights.words: give a number from 0 to 1']);
    expect(await fieldsOf(search(t, { query: 'payment', mode: 'both', weights: { words: 1 } }))).toEqual(['weights.meaning: give a number from 0 to 1']);
    expect(await fieldsOf(search(t, { query: 'payment', mode: 'both', weights: { words: 0, meaning: 0 } }))).toEqual(['weights: give a weight above 0 to words or to meaning']);
    expect(await fieldsOf(search(t, { query: 'payment', mode: 'both', weights: { words: 1, meaning: 1, x: 1 } }))).toEqual(['weights.x: this field is not part of the contract']);
  });
});
