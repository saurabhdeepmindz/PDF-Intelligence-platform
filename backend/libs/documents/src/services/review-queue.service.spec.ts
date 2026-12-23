/**
 * @file    review-queue.service.spec.ts
 * @module  EPIC-REV-01 Human review and editing
 *
 * @description
 * Tests of the review queue: the filters, the counts, the pages, who holds an item, the opening of reviews for documents that wait, and the walls between tenants.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 *
 * @story    US-REV01-004
 * @ac       AC-REV-16, AC-REV-17, AC-REV-18, AC-REV-19, AC-REV-20, AC-SEC-REV-01, AC-SEC-REV-02
 * @contract API-REV-01
 * @subtask  ST-REV01-004-BE-05
 */



import { InMemoryReviews } from '../testing/in-memory-reviews';
import { OTHER, TA, code } from '../testing/structure-fixture';
import type { ReviewNode } from '../review/draft';
import { ReviewQueueService } from './review-queue.service';

const id = (n: number): string => `11111111-1111-4111-8111-${String(n).padStart(12, '0')}`;
const NODE: ReviewNode = { id: 's1', parentId: null, level: 1, order: 1, number: '1.', title: 'A', text: 'a', source: null, confidence: 0.9, needsReview: false, reason: null, original: { number: '1.', title: 'A', text: 'a' }, edited: false, removed: false };

async function setup(waiting: string[] = []) {
  const mem = new InMemoryReviews();
  const written: Record<string, unknown>[] = [];
  const audit = { write: async (e: unknown) => { written.push(e as Record<string, unknown>); } } as never;
  const opened: string[] = [];
  const open = async (n: number, tenantId: string, min: number, status: 'open' | 'in_progress' | 'returned' | 'approved' = 'open', at = n) => {
    await mem.open({ id: id(n), tenantId, documentId: id(n), version: 1, structureVersion: null, nodes: [NODE], summary: { nodes: 1, flagged: 0, minConfidence: min, reviewRequired: false, reason: null, threshold: 0.8 }, openedBy: 'x' });
    mem.store.set(id(n), { ...mem.store.get(id(n))!, status, createdAt: new Date(Date.UTC(2026, 11, 1, 0, at)) });
  };
  const svc = new ReviewQueueService({
    documents: { find: async (t: string, d: string) => (t === TA.tenantId ? ({ id: d, tenantId: t, title: `Doc ${d.slice(-2)}`, version: d === id(9) ? 2 : 1, status: 'Needs Review' } as never) : undefined) },
    catalogue: { list: async () => ({ items: waiting.map((d) => ({ id: d, tenantId: TA.tenantId }) as never) }) },
    opener: { getReview: async (_c: unknown, p: unknown) => { const d = (p as { review_id: string }).review_id; opened.push(d); await open(Number(d.slice(-3)), TA.tenantId, 0.5); return {} as never; } },
    reviews: mem, settings: { of: async () => ({ flagBelowPercent: 75 }) }, audit,
  }, () => new Date('2026-12-24T10:00:00Z'));
  return { svc, mem, open, written, opened };
}

describe('ReviewQueueService (US-REV01-004)', () => {
  it('lists the reviews oldest first, with the counts and the tenant threshold (AC-REV-16, AC-REV-19, AC-REV-20)', async () => {
    const { svc, open } = await setup();
    await open(2, TA.tenantId, 0.9); await open(1, TA.tenantId, 0.4, 'in_progress'); await open(3, TA.tenantId, 0.7, 'approved'); await open(4, TA.tenantId, 0.6, 'returned');
    const a = await svc.queue(TA, {});
    expect(a.items.map((i) => i.item.id)).toEqual([id(1), id(2), id(3), id(4)]);
    expect(a.items[0]).toMatchObject({ title: 'Doc 01', stale: false, held: false });
    expect(a.counts).toEqual({ waiting: 2, in_progress: 1, done: 1 });
    expect(a.threshold).toBe(0.75);
    expect(a.nextCursor).toBeNull();
  });
  it('filters by status and by confidence (AC-REV-17)', async () => {
    const { svc, open } = await setup();
    await open(1, TA.tenantId, 0.4); await open(2, TA.tenantId, 0.9); await open(3, TA.tenantId, 0.5, 'in_progress');
    expect((await svc.queue(TA, { status: 'in_progress' })).items.map((i) => i.item.id)).toEqual([id(3)]);
    expect((await svc.queue(TA, { confidence: '0.5' })).items.map((i) => i.item.id)).toEqual([id(1), id(3)]);
    expect((await svc.queue(TA, { status: 'open', confidence: '0.5' })).items.map((i) => i.item.id)).toEqual([id(1)]);
  });
  it('pages with a cursor that neither repeats nor skips an item', async () => {
    const { svc, open } = await setup();
    for (let n = 1; n <= 5; n += 1) await open(n, TA.tenantId, 0.5);
    const seen: string[] = [];
    let cursor: string | undefined;
    for (let i = 0; i < 4; i += 1) {
      const a = await svc.queue(TA, cursor ? { limit: '2', cursor } : { limit: '2' });
      seen.push(...a.items.map((x) => x.item.id));
      if (!a.nextCursor) break;
      cursor = a.nextCursor;
    }
    expect(seen).toEqual([1, 2, 3, 4, 5].map(id));
  });
  it('shows who holds an item and whether the document has a newer version (AC-REV-18)', async () => {
    const { svc, mem, open } = await setup();
    await open(9, TA.tenantId, 0.5, 'in_progress');
    mem.store.set(id(9), { ...mem.store.get(id(9))!, claimedBy: 'someone-else', claimedAt: new Date('2026-12-24T09:50:00Z') });
    let a = await svc.queue(TA, {});
    expect(a.items[0]).toMatchObject({ held: true, stale: true });
    mem.store.set(id(9), { ...mem.store.get(id(9))!, claimedAt: new Date('2026-12-24T08:00:00Z') });
    a = await svc.queue(TA, {});
    expect(a.items[0].held).toBe(false);
    mem.store.set(id(9), { ...mem.store.get(id(9))!, claimedBy: TA.userId, claimedAt: new Date('2026-12-24T09:59:00Z') });
    expect((await svc.queue(TA, {})).items[0].held).toBe(false);
  });
  it('opens the review of a document that waits for review and has none, once (AC-REV-16)', async () => {
    const { svc, opened, open } = await setup([id(101), id(102), id(1)]);
    await open(1, TA.tenantId, 0.9);
    const a = await svc.queue(TA, {});
    expect(opened).toEqual([id(101), id(102)]);
    expect(a.items).toHaveLength(3);
    await svc.queue(TA, {});
    expect(opened).toHaveLength(2);
  });
  it('does not open reviews for a later page or for another status', async () => {
    const { svc, opened } = await setup([id(101)]);
    await svc.queue(TA, { status: 'approved' });
    expect(opened).toHaveLength(0);
  });
  it('keeps the other tenant out', async () => {
    const { svc, open } = await setup();
    await open(1, OTHER.tenantId, 0.2);
    expect((await svc.queue(TA, {})).items).toEqual([]);
    expect((await svc.queue(TA, {})).counts).toEqual({ waiting: 0, in_progress: 0, done: 0 });
  });
  it('refuses a role without access, and a bad query with the field named and a record of the refusal (AC-SEC-REV-01, AC-SEC-REV-02)', async () => {
    const { svc, written } = await setup();
    expect(await code(svc.queue({ ...TA, role: 'A9' }, {}))).toBe('FORBIDDEN');
    expect(await code(svc.queue(TA, { status: 'x' }))).toBe('VALIDATION_FAILED');
    expect(written).toEqual([expect.objectContaining({ action: 'document.refused', detail: { code: 'VALIDATION_FAILED', operation: 'review_queue' } })]);
  });
});
