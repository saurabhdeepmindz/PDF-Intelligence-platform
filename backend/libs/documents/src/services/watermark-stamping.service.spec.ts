/**
 * @file    watermark-stamping.service.spec.ts
 * @module  EPIC-OPS-01 PDF core operations
 *
 * @description
 * Tests of watermarking and its rules. In plain words: every kind of stamp is checked, the pages are checked against the document, the answer says how many pages will be stamped, the original is untouched, and a document that cannot be used or belongs to another tenant is refused.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-OPS01-004
 * @ac       AC-OPS-13, AC-OPS-14, AC-OPS-15, AC-OPS-16, AC-SEC-OPS-01, AC-SEC-OPS-02, AC-SEC-OPS-04
 * @contract API-DOC-22
 * @subtask  ST-OPS01-004-BE-02
 */


import { InMemoryDocuments } from '../testing/in-memory-documents';
import { InMemoryOperations } from '../testing/in-memory-operations';
import { checkWatermark, pagesToStamp } from '../operations/watermark-rules';
import { WatermarkStampingService } from './watermark-stamping.service';

const T1 = '00000000-0000-4000-8000-000000000001';
const T2 = '00000000-0000-4000-8000-000000000002';
const TA = { userId: 'ta-1', tenantId: T1, role: 'A4' };
const OTHER = { userId: 'tb-1', tenantId: T2, role: 'A4' };
const ADMIN = { userId: 'admin-1', tenantId: 'platform', role: 'A3' };
const ID = (n: number) => `00000000-0000-4000-8000-0000000001${String(n).padStart(2, '0')}`;
const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2, 3]).toString('base64');
const code = (p: Promise<unknown>) => p.then(() => 'OK', (e: Error) => e.message);
const fieldsOf = (p: Promise<unknown>) => p.then(() => [], (e: { fields?: { field: string; problem: string }[] }) => (e.fields ?? []).map((f) => f.field));
const names = (run: () => unknown): string[] => { try { run(); return []; } catch (e) { return ((e as { fields?: { field: string }[] }).fields ?? []).map((f) => f.field); } };
const text = { kind: 'text_watermark', text: 'CONFIDENTIAL' };

async function build(status = 'active') {
  const docs = new InMemoryDocuments();
  const ops = new InMemoryOperations();
  const written: Record<string, unknown>[] = [];
  const cache = new Map<string, unknown>();
  const idempotency = { intercept: async <T>(t: string, k: string, run: () => Promise<T>): Promise<T> => { const id = `${t}:${k}`; if (!cache.has(id)) cache.set(id, await run()); return cache.get(id) as T; } };
  const service = new WatermarkStampingService(ops, docs, { statusOf: async () => status }, { write: async (e) => { written.push(e as unknown as Record<string, unknown>); } }, idempotency as never);
  const make = async (tenantId: string, n: number, over: Record<string, unknown> = {}) => {
    const d = await docs.save({ id: ID(n), tenantId, title: `Doc ${n}`, tags: [], metadata: {}, profile: 'extract_and_structure', originalName: `d${n}.pdf`, contentType: 'application/pdf', sizeBytes: 1000, contentHash: String(n).repeat(64).slice(0, 64), storageKey: `k${n}`, createdBy: 'u', pageCount: 9, ...over } as never);
    const row = docs.rows.find((x) => x.id === d.id); if (row) row.status = (over.status as typeof row.status) ?? 'Queued';
    return d;
  };
  return { docs, ops, written, service, make };
}

describe('checkWatermark', () => {
  it('fills the defaults of each kind', () => {
    const r = checkWatermark({ stamps: [text, { kind: 'image_watermark', image_data: PNG }, { kind: 'header', text: 'Draft' }, { kind: 'footer', text: 'Page {page}' }, { kind: 'page_number' }, { kind: 'bates', prefix: 'ABC-' }] });
    expect(r.stamps.map((s) => [s.kind, s.position, s.opacityPercent])).toEqual([['text_watermark', 'center', 30], ['image_watermark', 'center', 30], ['header', 'top_center', 100], ['footer', 'bottom_center', 100], ['page_number', 'bottom_center', 100], ['bates', 'bottom_right', 100]]);
    expect(r.stamps[0]).toMatchObject({ fontSizePt: 48, rotationDegrees: 45, colour: '#808080' });
    expect(r.stamps[4].format).toBe('Page {page} of {total}');
    expect(r.stamps[5]).toMatchObject({ prefix: 'ABC-', start: 1, digits: 6 });
  });
  it('lets the caller choose position, size and transparency', () => {
    const r = checkWatermark({ stamps: [{ ...text, position: 'tiled', font_size_pt: 20, opacity_percent: 10, rotation_degrees: -30, colour: '#FF0000' }], pages: ['1-3', '9'], title: 'Stamped' });
    expect(r.stamps[0]).toMatchObject({ position: 'tiled', fontSizePt: 20, opacityPercent: 10, rotationDegrees: -30, colour: '#FF0000' });
    expect(r.pages).toEqual(['1-3', '9']);
    expect(r.title).toBe('Stamped');
  });
  it('names every wrong field', () => {
    expect(names(() => checkWatermark({}))).toEqual(['stamps']);
    expect(names(() => checkWatermark({ stamps: [] }))).toEqual(['stamps']);
    expect(names(() => checkWatermark({ stamps: Array(11).fill(text) }))).toEqual(['stamps']);
    expect(names(() => checkWatermark({ stamps: [text], extra: 1 }))).toEqual(['extra']);
    expect(names(() => checkWatermark({ stamps: [{ kind: 'stamp' }] }))).toEqual(['stamps[0].kind']);
    expect(names(() => checkWatermark({ stamps: [{ kind: 'text_watermark' }] }))).toEqual(['stamps[0].text']);
    expect(names(() => checkWatermark({ stamps: [{ ...text, position: 'left' }] }))).toEqual(['stamps[0].position']);
    expect(names(() => checkWatermark({ stamps: [{ kind: 'header', text: 'x', position: 'bottom_left' }] }))).toEqual(['stamps[0].position']);
    expect(names(() => checkWatermark({ stamps: [{ ...text, opacity_percent: 0, font_size_pt: 5, rotation_degrees: 181, colour: 'red' }] }))).toEqual(['stamps[0].colour', 'stamps[0].font_size_pt', 'stamps[0].opacity_percent', 'stamps[0].rotation_degrees']);
    expect(names(() => checkWatermark({ stamps: [{ ...text, text: 'a {name} b' }] }))).toEqual(['stamps[0].text']);
    expect(names(() => checkWatermark({ stamps: [{ ...text, text: 'bad\u0000' }] }))).toEqual(['stamps[0].text']);
    expect(names(() => checkWatermark({ stamps: [{ ...text, image_data: PNG }] }))).toEqual(['stamps[0].image_data']);
    expect(names(() => checkWatermark({ stamps: [{ kind: 'page_number', format: 'no number' }] }))).toEqual(['stamps[0].format']);
    expect(names(() => checkWatermark({ stamps: [{ kind: 'bates', prefix: '../x', start: -1, digits: 11 }] }))).toEqual(['stamps[0].prefix', 'stamps[0].start', 'stamps[0].digits']);
    expect(names(() => checkWatermark({ stamps: [text], pages: [], title: ' ' }))).toEqual(['pages', 'title']);
    expect(names(() => checkWatermark({ stamps: [text], pages: ['a', '2-4'] }))).toEqual(['pages[0]']);
  });
  it('accepts only a PNG or JPEG image of a limited size', () => {
    const jpg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 1]).toString('base64');
    expect(names(() => checkWatermark({ stamps: [{ kind: 'image_watermark', image_data: jpg }] }))).toEqual([]);
    expect(names(() => checkWatermark({ stamps: [{ kind: 'image_watermark', image_data: Buffer.from('GIF89a....').toString('base64') }] }))).toEqual(['stamps[0].image_data']);
    expect(names(() => checkWatermark({ stamps: [{ kind: 'image_watermark', image_data: 'not base64!' }] }))).toEqual(['stamps[0].image_data']);
    expect(names(() => checkWatermark({ stamps: [{ kind: 'image_watermark', image_data: Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47]), Buffer.alloc(600 * 1024)]).toString('base64') }] }))).toEqual(['stamps[0].image_data']);
    expect(names(() => checkWatermark({ stamps: [{ kind: 'image_watermark' }] }))).toEqual(['stamps[0].image_data']);
  });
});

describe('pagesToStamp', () => {
  it('counts the pages named, or all pages', () => {
    expect(pagesToStamp(undefined, 9)).toBe(9);
    expect(pagesToStamp(['1-3', '2-4', '9'], 9)).toBe(5);
    expect(pagesToStamp(['7-'], 9)).toBe(3);
    expect(names(() => pagesToStamp(['5-12'], 9))).toEqual(['pages[0]']);
    expect(names(() => pagesToStamp(undefined, undefined))).toEqual(['pages']);
  });
});

describe('watermarkDocument (API-DOC-22)', () => {
  it('queues the request, says how many pages are stamped and leaves the original unchanged', async () => {
    const s = await build();
    await s.make(T1, 1);
    const before = JSON.stringify(s.docs.rows);
    const r = await s.service.watermarkDocument(TA, ID(1), { stamps: [text, { kind: 'bates' }], pages: ['2-5'] });
    expect(r.pagesStamped).toBe(4);
    expect(s.ops.rows[0]).toMatchObject({ id: r.jobId, kind: 'watermark', sourceIds: [ID(1)], state: 'queued', params: { pages: ['2-5'], pages_stamped: 4 } });
    expect(JSON.stringify(s.docs.rows)).toBe(before);
    expect(s.written.at(-1)).toMatchObject({ action: 'document.watermark_requested', result: 'success', detail: { stamps: 2, kinds: ['text_watermark', 'bates'], pages_stamped: 4 } });
  });
  it('keeps the image with the request but never writes it to the audit entry', async () => {
    const s = await build();
    await s.make(T1, 1);
    await s.service.watermarkDocument(TA, ID(1), { stamps: [{ kind: 'image_watermark', image_data: PNG }] });
    expect(JSON.stringify(s.ops.rows[0].params)).toContain(PNG);
    expect(JSON.stringify(s.written)).not.toContain(PNG);
    expect(s.written.at(-1)).toMatchObject({ detail: { pages_stamped: 9 } });
  });
  it('refuses a wrong body, a range outside the document and a source that cannot be used', async () => {
    const s = await build();
    await s.make(T1, 1); await s.make(T1, 2, { status: 'Quarantined' }); await s.make(T1, 3, { pageCount: undefined });
    expect(await fieldsOf(s.service.watermarkDocument(TA, ID(1), { stamps: [] }))).toEqual(['stamps']);
    expect(await fieldsOf(s.service.watermarkDocument(TA, ID(1), { stamps: [text], pages: ['8-12'] }))).toEqual(['pages[0]']);
    expect(await fieldsOf(s.service.watermarkDocument(TA, ID(2), { stamps: [text] }))).toEqual(['document_id']);
    expect(await fieldsOf(s.service.watermarkDocument(TA, ID(3), { stamps: [text] }))).toEqual(['pages']);
    expect(s.ops.rows).toHaveLength(0);
    expect(s.written.at(-1)).toMatchObject({ action: 'document.refused', detail: { code: 'VALIDATION_FAILED', operation: 'watermark' } });
  });
  it('treats another tenant, a missing document and a hostile identifier as not found; the administrator is refused', async () => {
    const s = await build();
    await s.make(T1, 1);
    for (const id of [ID(1), ID(9), "x'; DROP TABLE documents;--", '']) expect(await code(s.service.watermarkDocument(OTHER, id, { stamps: [text] }))).toBe('NOT_FOUND');
    expect(await code(s.service.watermarkDocument(ADMIN, ID(1), { stamps: [text] }))).toBe('FORBIDDEN');
    expect(s.ops.rows).toHaveLength(0);
  });
  it('gives the first answer for a repeated key and refuses a closed tenant', async () => {
    const s = await build();
    await s.make(T1, 1);
    const a = await s.service.watermarkDocument(TA, ID(1), { stamps: [text] }, 'k');
    expect(await s.service.watermarkDocument(TA, ID(1), { stamps: [text] }, 'k')).toEqual(a);
    expect(s.ops.rows).toHaveLength(1);
    const closed = await build('removed');
    expect(await code(closed.service.watermarkDocument(TA, ID(1), { stamps: [text] }))).toBe('TRANSITION_REFUSED');
  });
});
