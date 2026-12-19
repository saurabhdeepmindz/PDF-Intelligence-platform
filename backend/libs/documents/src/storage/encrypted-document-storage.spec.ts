/**
 * @file    encrypted-document-storage.spec.ts
 * @module  EPIC-DOC-01 Documents, versions and retention
 *
 * @description
 * Tests of secure storage. In plain words: files are kept locked, a tenant opens only its own, a changed or moved file is refused, and every write, read and removal is audited without the content.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-DOC01-003
 * @ac       AC-DOC-01, AC-DOC-02, AC-DOC-03, AC-DOC-04, AC-DOC-05
 * @contract none
 * @subtask  ST-DOC01-003-BE-03
 */


import { createHash } from 'node:crypto';
import { InMemoryStorage } from '../testing/in-memory-documents';
import { isLocked, lockBytes, unlockBytes } from './document-encryption';
import { EncryptedDocumentStorage } from './encrypted-document-storage';
import { DerivedTenantKeys } from './tenant-keys';

const T1 = '00000000-0000-4000-8000-000000000001';
const T2 = '00000000-0000-4000-8000-000000000002';
const DOC = '00000000-0000-4000-8000-0000000000d1';
const PDF = Buffer.from('%PDF-1.7\nsecret page text\n%%EOF\n');
const keys = new DerivedTenantKeys('a-test-only-storage-key');

function build() {
  const inner = new InMemoryStorage();
  const written: Record<string, unknown>[] = [];
  const store = new EncryptedDocumentStorage(inner, keys, { write: async (e) => { written.push(e as unknown as Record<string, unknown>); } });
  return { inner, store, written };
}

describe('DerivedTenantKeys', () => {
  it('gives a stable key of 32 bytes per tenant and a different one for each tenant', async () => {
    expect((await keys.keyFor(T1)).length).toBe(32);
    expect((await keys.keyFor(T1)).equals(await keys.keyFor(T1))).toBe(true);
    expect((await keys.keyFor(T1)).equals(await keys.keyFor(T2))).toBe(false);
    expect((await new DerivedTenantKeys('another-test-storage-key').keyFor(T1)).equals(await keys.keyFor(T1))).toBe(false);
  });
  it('refuses a short platform key and an empty tenant', async () => {
    expect(() => new DerivedTenantKeys('short')).toThrow('DOCUMENT_STORAGE_KEY_TOO_SHORT');
    await expect(keys.keyFor('')).rejects.toThrow('STORAGE_KEY_INVALID');
  });
});

describe('lockBytes and unlockBytes', () => {
  it('lock and unlock, never lock the same bytes the same way twice and refuse a changed file, a wrong key, another tenant and a plain file', async () => {
    const k1 = await keys.keyFor(T1);
    const k2 = await keys.keyFor(T2);
    const a = lockBytes(k1, T1, PDF);
    expect(isLocked(a)).toBe(true);
    expect(a.includes(Buffer.from('secret page text'))).toBe(false);
    expect(unlockBytes(k1, T1, a).equals(PDF)).toBe(true);
    expect(lockBytes(k1, T1, PDF).equals(a)).toBe(false);
    const changed = Buffer.from(a); changed[changed.length - 1] ^= 1;
    expect(() => unlockBytes(k1, T1, changed)).toThrow('STORAGE_DECRYPT_FAILED');
    expect(() => unlockBytes(k2, T1, a)).toThrow('STORAGE_DECRYPT_FAILED');
    expect(() => unlockBytes(k1, T2, a)).toThrow('STORAGE_DECRYPT_FAILED');
    expect(() => unlockBytes(k1, T1, PDF)).toThrow('STORAGE_NOT_ENCRYPTED');
    expect(isLocked(Buffer.alloc(3))).toBe(false);
  });
});

describe('EncryptedDocumentStorage', () => {
  it('keeps the document locked, gives the plain bytes back to its tenant and audits the write and the read without the content', async () => {
    const s = build();
    const key = await s.store.put(T1, DOC, PDF);
    expect(s.inner.files.get(key)?.includes(Buffer.from('secret page text'))).toBe(false);
    expect(isLocked(s.inner.files.get(key) as Buffer)).toBe(true);
    expect((await s.store.read(T1, key)).equals(PDF)).toBe(true);
    expect(s.written.map((w) => w.action)).toEqual(['storage.written', 'storage.read']);
    expect(s.written[0]).toMatchObject({ tenantId: T1, result: 'success', detail: { key, size_bytes: PDF.length } });
    expect(JSON.stringify(s.written)).not.toContain('secret page text');
  });
  it('keeps one tenant\'s files out of reach of another: a key of another tenant and a moved file are refused and the refusal is audited', async () => {
    const s = build();
    const key = await s.store.put(T1, DOC, PDF);
    await expect(s.store.read(T2, key)).rejects.toThrow('STORAGE_KEY_INVALID');
    s.inner.files.set(`${T2}/${DOC}`, s.inner.files.get(key) as Buffer);
    await expect(s.store.read(T2, `${T2}/${DOC}`)).rejects.toThrow('STORAGE_DECRYPT_FAILED');
    const refused = s.written.filter((w) => w.result === 'refused');
    expect(refused.map((w) => w.tenantId)).toEqual([T2, T2]);
    expect(refused[1]).toMatchObject({ detail: { code: 'STORAGE_DECRYPT_FAILED' } });
  });
  it('refuses a file that was stored without the lock', async () => {
    const s = build();
    s.inner.files.set(`${T1}/plain`, PDF);
    await expect(s.store.read(T1, `${T1}/plain`)).rejects.toThrow('STORAGE_NOT_ENCRYPTED');
  });
  it('joins locked parts into one locked document with the size and SHA-256 of the plain file', async () => {
    const s = build();
    const p1 = await s.store.putPart(T1, DOC, 1, PDF.subarray(0, 10));
    const p2 = await s.store.putPart(T1, DOC, 2, PDF.subarray(10));
    expect(s.inner.files.get(p1)?.equals(PDF.subarray(0, 10))).toBe(false);
    const j = await s.store.join(T1, DOC, [p1, p2]);
    expect(j).toMatchObject({ sizeBytes: PDF.length, sha256: createHash('sha256').update(PDF).digest('hex') });
    expect(isLocked(s.inner.files.get(j.key) as Buffer)).toBe(true);
    expect((await s.store.read(T1, j.key)).equals(PDF)).toBe(true);
    await expect(s.store.join(T2, DOC, [p1])).rejects.toThrow('STORAGE_KEY_INVALID');
  });
  it('removes files and audits each removal for the tenant named in the key', async () => {
    const s = build();
    const a = await s.store.put(T1, DOC, PDF);
    const b = await s.store.put(T2, DOC, PDF);
    await s.store.removeMany([a, b]);
    expect(s.inner.files.size).toBe(0);
    expect(s.written.filter((w) => w.action === 'storage.removed').map((w) => w.tenantId)).toEqual([T1, T2]);
  });
  it('gives different locked bytes for the same document of two tenants', async () => {
    const s = build();
    const a = await s.store.put(T1, DOC, PDF);
    const b = await s.store.put(T2, DOC, PDF);
    expect((s.inner.files.get(a) as Buffer).equals(s.inner.files.get(b) as Buffer)).toBe(false);
  });
});
