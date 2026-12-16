/**
 * @file    client-supplied-metadata-tags.service.spec.ts
 * @module  EPIC-ING-01 Document ingestion, batches and connectors
 *
 * @description
 * Tests of the document change. In plain words: a tenant changes its own document, metadata is merged, a repeat has one effect, another tenant sees nothing and every change is recorded.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-ING01-006
 * @ac       AC-ING-24, AC-ING-25, AC-ING-26, AC-ING-27, AC-ING-28, AC-SEC-ING-01, AC-SEC-ING-02, AC-SEC-ING-04
 * @contract API-DOC-08
 * @subtask  ST-ING01-006-BE-02
 */


import { randomUUID } from 'node:crypto';
import { RequestValidator } from '@pdf/security';
import { InMemoryDocuments } from '../testing/in-memory-documents';
import { ClientSuppliedMetadataTagsService } from './client-supplied-metadata-tags.service';

const T1 = '00000000-0000-4000-8000-000000000001';
const T2 = '00000000-0000-4000-8000-000000000002';
const TA = { userId: 'ta-1', tenantId: T1, role: 'A4' };
const OTHER = { userId: 'ta-2', tenantId: T2, role: 'A4' };
const code = (p: Promise<unknown>) => p.then(() => 'OK', (e: Error) => e.message);

async function build() {
  const repo = new InMemoryDocuments();
  const written: Record<string, unknown>[] = [];
  const seen = new Map<string, unknown>();
  const idempotency = { intercept: async <T>(_t: string, k: string, run: () => Promise<T>): Promise<T> => { if (!seen.has(k)) seen.set(k, await run()); return seen.get(k) as T; } };
  const service = new ClientSuppliedMetadataTagsService(repo, new RequestValidator(), { write: async (e) => { written.push(e as unknown as Record<string, unknown>); } }, idempotency as never);
  const id = randomUUID();
  await repo.save({ id, tenantId: T1, title: 'Old', description: 'd', tags: ['a'], metadata: { k: 'v', n: 1 }, profile: 'standard', originalName: 'a.pdf', contentType: 'application/pdf', sizeBytes: 1, contentHash: 'a'.repeat(64), storageKey: 'k', createdBy: 'u' });
  return { repo, service, written, id };
}

describe('updateDocumentMetadata (API-DOC-08)', () => {
  it('changes the fields named, merges metadata, and records the names of the fields only', async () => {
    const s = await build();
    const d = await s.service.updateDocumentMetadata(TA, { document_id: s.id }, { title: 'New', tags: ['b', 'c'], external_ref: 'PO-1', metadata: { n: null, x: 'y' } });
    expect(d).toMatchObject({ title: 'New', tags: ['b', 'c'], externalRef: 'PO-1', metadata: { k: 'v', x: 'y' }, description: 'd' });
    expect(s.written.at(-1)).toMatchObject({ action: 'document.metadata_changed', result: 'success', targetId: s.id, detail: { fields: ['title', 'external_ref', 'tags', 'metadata'] } });
    expect(JSON.stringify(s.written)).not.toContain('PO-1');
  });
  it('clears an optional field with null', async () => {
    const s = await build();
    expect((await s.service.updateDocumentMetadata(TA, { document_id: s.id }, { description: null })).description).toBeUndefined();
  });
  it('has one effect for a repeat with the same key', async () => {
    const s = await build();
    await s.service.updateDocumentMetadata(TA, { document_id: s.id }, { tags: ['z'] }, 'k1');
    await s.service.updateDocumentMetadata(TA, { document_id: s.id }, { tags: ['other'] }, 'k1');
    expect((await s.repo.find(T1, s.id))?.tags).toEqual(['z']);
    expect(s.written.filter((w) => w.action === 'document.metadata_changed')).toHaveLength(1);
  });
  it('shows another tenant nothing and changes nothing', async () => {
    const s = await build();
    expect(await code(s.service.updateDocumentMetadata(OTHER, { document_id: s.id }, { title: 'Hijack' }))).toBe('NOT_FOUND');
    expect((await s.repo.find(T1, s.id))?.title).toBe('Old');
  });
  it('refuses wrong fields naming them, and records the refusal without values', async () => {
    const s = await build();
    expect(await code(s.service.updateDocumentMetadata(TA, { document_id: s.id }, { status: 'Completed' }))).toBe('VALIDATION_FAILED');
    expect(await code(s.service.updateDocumentMetadata(TA, { document_id: 'nope' }, { title: 'x' }))).toBe('VALIDATION_FAILED');
    expect(await code(s.service.updateDocumentMetadata({ userId: 'a', tenantId: 'platform', role: 'A3' }, { document_id: s.id }, { title: 'x' }))).toBe('FORBIDDEN');
    expect(s.written.at(-1)).toMatchObject({ action: 'document.refused', result: 'refused' });
    expect((await s.repo.find(T1, s.id))?.title).toBe('Old');
  });
});
