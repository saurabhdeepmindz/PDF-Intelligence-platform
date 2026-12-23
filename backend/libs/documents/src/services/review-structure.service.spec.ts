/**
 * @file    review-structure.service.spec.ts
 * @module  EPIC-REV-01 Human review and editing
 *
 * @description
 * Tests of the service that gives a reviewer the review of a document: it is opened on first use, kept, never given to another tenant, and refused without a record of any text.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 *
 * @story    US-REV01-001
 * @ac       AC-REV-01, AC-REV-04, AC-SEC-REV-01, AC-SEC-REV-02, AC-SEC-REV-04
 * @contract API-REV-02
 * @subtask  ST-REV01-001-BE-05
 */




import { randomUUID } from 'node:crypto';
import type { CanonicalDocument } from '../structuring/canonical-output';
import type { ReviewRow, ReviewsRepository } from '../repositories/document-reviews';
import { ADMIN, OTHER, TA, code } from '../testing/structure-fixture';
import { ReviewStructureService } from './review-structure.service';

const DOC = '11111111-1111-4111-8111-111111111111';
const BOX = { x: 1, y: 2, width: 3, height: 4 };
const canonical = (): CanonicalDocument => ({
  schemaVersion: '1.0', document: { id: DOC, version: 1, title: 'T', pageCount: 2 }, notes: [], observations: [],
  processing: { ai: {} as never, chunks: {} as never, flagBelow: 0.8, flagged: 0, typeProfile: null, learned: [] },
  sections: [
    { sectionId: 's1', parentId: null, level: 1, confidence: 0.95, number: { printed: '1', label: '1', keyword: null }, title: 'Fees', heading: { blockId: 'h1', text: 'Fees', page: 1, bbox: BOX, source: 'size', origin: 'rules' as never, confidence: 0.95 }, blocks: [{ blockId: 'b1', type: 'paragraph', text: 'The late fee is five percent.', page: 1, bbox: BOX, order: 1, confidence: 0.9, needsReview: false, reason: null }], children: [] },
    { sectionId: 's2', parentId: null, level: 1, confidence: 0.4, number: null, title: 'Unclear', heading: null, blocks: [], children: [] },
  ],
});

function setup(status = 'Completed', version = 1) {
  const written: Record<string, unknown>[] = [];
  const audit = { write: async (e: unknown) => { written.push(e as Record<string, unknown>); } } as never;
  const store = new Map<string, ReviewRow>();
  let built = 0;
  const reviews: ReviewsRepository = {
    find: async (t, d) => { const r = store.get(d); return r && r.tenantId === t ? r : undefined; },
    open: async (n) => { const had = store.get(n.id); if (had) return { row: had, created: false }; const row: ReviewRow = { ...n, status: 'open', revision: 1, claimedBy: null, claimedAt: null, assignedTo: null, createdAt: new Date(), updatedAt: new Date() }; store.set(n.id, row); return { row, created: true }; },
  };
  const doc = { id: DOC, tenantId: TA.tenantId, title: 'Contract', version, status };
  const svc = new ReviewStructureService(
    { find: async (t: string, id: string) => (id === DOC && t === TA.tenantId ? (doc as never) : undefined) },
    { getContentStructure: async () => { built += 1; return { document: canonical(), review: { threshold: 0.8 }, generated: { number: 3 } } as never; } },
    reviews, audit);
  return { svc, written, store, built: () => built };
}
const P = { review_id: DOC };

describe('ReviewStructureService (US-REV01-001)', () => {
  it('opens the review on first use with the sections as nodes and records it with numbers only (AC-REV-01)', async () => {
    const { svc, written, store } = setup();
    const v = await svc.getReview(TA, P);
    expect(v).toMatchObject({ stale: false, title: 'Contract' });
    expect(v.row).toMatchObject({ id: DOC, status: 'open', revision: 1, version: 1, structureVersion: 3, openedBy: TA.userId });
    expect(v.row.nodes.map((n) => [n.id, n.number, n.title, n.needsReview])).toEqual([['s1', '1', 'Fees', false], ['s2', null, 'Unclear', true]]);
    expect(v.row.summary).toMatchObject({ nodes: 2, flagged: 1 });
    expect(store.size).toBe(1);
    expect(written).toEqual([expect.objectContaining({ action: 'review.opened', result: 'success', targetId: DOC, detail: { nodes: 2, flagged: 1, version: 1 } })]);
    expect(JSON.stringify(written)).not.toMatch(/late fee|Fees/);
  });
  it('builds the structure once and gives the kept draft after that', async () => {
    const { svc, built, written } = setup();
    const a = await svc.getReview(TA, P);
    const b = await svc.getReview(TA, P);
    expect(built()).toBe(1);
    expect(b.row).toBe(a.row);
    expect(written).toHaveLength(1);
  });
  it('says the draft is stale when the document has a newer version', async () => {
    const { svc, store } = setup('Completed', 1);
    await svc.getReview(TA, P);
    store.get(DOC)!.version = 0;
    expect((await svc.getReview(TA, P)).stale).toBe(true);
  });
  it('refuses a platform administrator, another tenant and a bad or unknown identifier (AC-REV-04, AC-SEC-REV-01)', async () => {
    const { svc, store } = setup();
    expect(await code(svc.getReview(ADMIN, P))).toBe('FORBIDDEN');
    expect(await code(svc.getReview(OTHER, P))).toBe('NOT_FOUND');
    for (const bad of [undefined, 5, 'x', "x' OR '1'='1", randomUUID(), DOC.slice(1)]) expect(await code(svc.getReview(TA, { review_id: bad }))).toBe('NOT_FOUND');
    expect(await code(svc.getReview(TA, undefined))).toBe('NOT_FOUND');
    expect(store.size).toBe(0);
  });
  it('refuses a document that cannot be reviewed yet, with the field named, and records the refusal by its code (AC-SEC-REV-02, AC-SEC-REV-04)', async () => {
    const { svc, written, store } = setup('Quarantined');
    const e = (await svc.getReview(TA, P).then(() => null, (x: unknown) => x)) as { message: string; fields: { field: string }[] };
    expect(e.message).toBe('VALIDATION_FAILED');
    expect(e.fields[0].field).toBe('review_id');
    expect(store.size).toBe(0);
    expect(written).toEqual([expect.objectContaining({ action: 'document.refused', result: 'refused', detail: { code: 'VALIDATION_FAILED', operation: 'content' } })]);
  });
});
