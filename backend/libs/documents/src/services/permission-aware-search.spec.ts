/**
 * @file    permission-aware-search.spec.ts
 * @module  EPIC-SRC-01 Semantic search and knowledge base
 *
 * @description
 * Tests of the permission-aware results (US-SRC01-006): a document the asking person may not see gives no result, no count, no extract, no highlight and no answer, and a change of rights acts at once.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 * @story    US-SRC01-006
 * @ac       AC-SRC-25, AC-SRC-26, AC-SRC-27, AC-SRC-28, AC-SEC-SRC-01
 * @contract API-SRC-01, API-SRC-02
 * @subtask  ST-SRC01-006-BE-02
 */


import { StandInQuestionModel } from '../insights/question-model';
import { TenantVisibility } from '../search/visibility';
import type { VisibilityPort } from '../search/visibility';
import { MemoryCollections } from '../testing/memory-collections';
import { TA } from '../testing/structure-fixture';
import { CollectionChatService } from './collection-chat.service';
import { FullTextSearchService } from './full-text-search.service';

const TEXT = 'The secret merger payment is due in thirty days.';
const id = (n: string) => `${n.repeat(8)}-${n.repeat(4)}-4${n.repeat(3)}-8${n.repeat(3)}-${n.repeat(12)}`;
const row = (n: string, over: Record<string, unknown> = {}) => ({ id: id(n), tenantId: TA.tenantId, title: `Doc ${n}`, tags: [], status: 'Completed', version: 1, contentHash: n, createdAt: new Date('2026-12-01T10:00:00Z'), ...over });
const sec = (n: string) => ({ sectionId: `s${n}`, number: null, title: null, heading: null, blocks: [{ blockId: `b${n}`, type: 'paragraph', page: 1, text: TEXT, bbox: { x: 0, y: 0, width: 1, height: 1 } }] });

function rig(rows: ReturnType<typeof row>[], visibility?: VisibilityPort) {
  const repo = new MemoryCollections();
  const audit = { write: async () => undefined } as never;
  const search = new FullTextSearchService({ list: async () => ({ items: rows }), find: async (_t: string, i: string) => rows.find((r) => r.id === i) } as never,
    { getContentStructure: async (_c: unknown, p: { document_id: string }) => ({ document: { sections: [sec(p.document_id.slice(0, 1))] } }) } as never, audit, undefined, undefined, repo, visibility);
  return { repo, search, chat: new CollectionChatService(search, new StandInQuestionModel(), audit) };
}
const docs = async (s: FullTextSearchService) => (await s.searchDocuments(TA, { query: 'merger payment' })).results.map((r) => r.documentId);

describe('permission-aware results (US-SRC01-006)', () => {
  it('shows only usable documents: nothing only uploaded, failed or in quarantine (AC-SRC-25, AC-SRC-28)', async () => {
    const hidden = ['Uploaded', 'Failed', 'Quarantined'];
    const shown = ['Queued', 'Processing', 'Needs Review'];
    const rows = [row('1'), ...hidden.map((s, i) => row(String(i + 2), { status: s })), ...shown.map((s, i) => row(String(i + 5), { status: s }))];
    expect((await docs(rig(rows).search)).sort()).toEqual([id('1'), id('5'), id('6'), id('7')]);
  });
  it('shows no document that is deleted or on its way out (AC-SRC-25)', async () => {
    const rows = [row('1'), row('2', { lifecycleState: 'deleted' }), row('3', { status: 'deleting' })];
    expect(await docs(rig(rows).search)).toEqual([id('1')]);
  });
  it('gives no count, extract or highlight of a document that is not shown (AC-SRC-26)', async () => {
    const r = await rig([row('1'), row('2', { status: 'Failed' }), row('3', { status: 'Quarantined' })]).search.searchDocuments(TA, { query: 'merger payment' });
    expect(r).toMatchObject({ total: 1, documentsSearched: 1, documentsSkipped: 0 });
    expect(r.results).toHaveLength(1);
    expect((await rig([row('2', { status: 'Failed' })]).search.searchDocuments(TA, { query: 'merger payment' }))).toMatchObject({ total: 0, documentsSearched: 0, results: [] });
  });
  it('gives the same answer for a document asked by identifier as for one that is not there (AC-SRC-26)', async () => {
    const { search } = rig([row('2', { status: 'Failed' })]);
    const hidden = await search.searchDocuments(TA, { query: 'merger payment', document_id: id('2') });
    expect(hidden.results).toEqual([]);
    expect(hidden.total).toBe(0);
  });
  it('gives no answer from a document that is not shown (AC-SRC-26)', async () => {
    const t = rig([row('1', { status: 'Quarantined' }), row('2')]);
    const c = await t.repo.create(TA.tenantId, { name: 'A', description: null, createdBy: 'u' });
    await t.repo.addDocument(TA.tenantId, c.id, id('1'), 'u');
    const a = await t.chat.askCollection(TA, { question: 'When is the merger payment due?', collection_ids: [c.id] });
    expect(a).toMatchObject({ answered: false, answer: null, sources: [], documentsSearched: 0 });
    await t.repo.addDocument(TA.tenantId, c.id, id('2'), 'u');
    expect((await t.chat.askCollection(TA, { question: 'When is the merger payment due?', collection_ids: [c.id] })).sources.map((s) => s.documentId)).toEqual([id('2')]);
  });
  it('asks the rule on every search, so a change of rights acts at once (AC-SRC-27)', async () => {
    const allowed = new Set([id('1'), id('2')]);
    const t = rig([row('1'), row('2')], { canSee: (_c, d) => allowed.has(d.id) });
    expect((await docs(t.search)).sort()).toEqual([id('1'), id('2')]);
    allowed.delete(id('2'));
    expect(await docs(t.search)).toEqual([id('1')]);
    allowed.clear();
    expect(await docs(t.search)).toEqual([]);
    allowed.add(id('2'));
    expect(await docs(t.search)).toEqual([id('2')]);
  });
  it('lets a rule decide by the person as well (AC-SRC-25)', async () => {
    const t = rig([row('1'), row('2')], { canSee: (c, d) => c.userId === TA.userId || d.id === id('1') });
    expect((await docs(t.search)).sort()).toEqual([id('1'), id('2')]);
    expect((await t.search.searchDocuments({ ...TA, userId: 'someone-else' }, { query: 'merger payment' })).results.map((r) => r.documentId)).toEqual([id('1')]);
  });
  it('the rule of today also refuses a document of another tenant (AC-SEC-SRC-01)', () => {
    const v = new TenantVisibility();
    expect(v.canSee(TA, row('1') as never)).toBe(true);
    expect(v.canSee(TA, row('1', { tenantId: 'other' }) as never)).toBe(false);
  });
});
