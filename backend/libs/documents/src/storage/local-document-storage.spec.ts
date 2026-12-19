/**
 * @file    local-document-storage.spec.ts
 * @module  EPIC-ING-01 Document ingestion, batches and connectors
 *
 * @description
 * Tests of the folder store. In plain words: bytes are kept under two identifiers, never overwritten, never written outside the folder, and can be removed.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-ING01-001
 * @ac       AC-ING-01, AC-ING-02, AC-ING-05, AC-SEC-ING-02, AC-SEC-ING-03
 * @contract API-DOC-01
 * @subtask  ST-ING01-001-BE-02
 */


import { createHash } from 'node:crypto';
import { mkdtemp, readFile, stat } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { LocalDocumentStorage } from './local-document-storage';

const T = '00000000-0000-4000-8000-000000000001';
const D = '00000000-0000-4000-8000-0000000000d1';

describe('LocalDocumentStorage parts', () => {
  const U = '00000000-0000-4000-8000-0000000000a1';
  it('keeps parts, joins them in the order given with the size and hash of the whole, and removes them', async () => {
    const root = await mkdtemp(join(tmpdir(), 'pdfi-store-'));
    const s = new LocalDocumentStorage(root);
    const a = await s.putPart(T, U, 1, Buffer.from('%PDF-1.7 one,'));
    const b = await s.putPart(T, U, 2, Buffer.from('two'));
    const joined = await s.join(T, D, [a, b]);
    expect(joined).toMatchObject({ key: `${T}/${D}.pdf`, sizeBytes: 16 });
    expect(joined.sha256).toBe(createHash('sha256').update('%PDF-1.7 one,two').digest('hex'));
    expect((await readFile(join(root, joined.key))).toString()).toBe('%PDF-1.7 one,two');
    await s.removeMany([a, b]);
    await expect(stat(join(root, a))).rejects.toThrow();
  });
  it('replaces a part sent again and leaves no half file when a part is missing', async () => {
    const root = await mkdtemp(join(tmpdir(), 'pdfi-store-'));
    const s = new LocalDocumentStorage(root);
    const a = await s.putPart(T, U, 1, Buffer.from('old'));
    await s.putPart(T, U, 1, Buffer.from('new'));
    expect((await readFile(join(root, a))).toString()).toBe('new');
    await expect(s.join(T, D, [a, `${T}/uploads/${U}/9.part`])).rejects.toThrow();
    await expect(stat(join(root, `${T}/${D}.pdf`))).rejects.toThrow();
  });
  it('refuses keys that are not made from identifiers or that leave the folder', async () => {
    const s = new LocalDocumentStorage(await mkdtemp(join(tmpdir(), 'pdfi-store-')));
    await expect(s.putPart('../x', U, 1, Buffer.from('a'))).rejects.toThrow('STORAGE_KEY_INVALID');
    await expect(s.putPart(T, U, 0, Buffer.from('a'))).rejects.toThrow('STORAGE_KEY_INVALID');
    await expect(s.join(T, '..', [])).rejects.toThrow('STORAGE_KEY_INVALID');
    await expect(s.join(T, D, ['../../etc/passwd'])).rejects.toThrow('STORAGE_KEY_INVALID');
  });
});

describe('LocalDocumentStorage', () => {
  it('keeps the bytes under the tenant and document identifiers and reads back the same bytes', async () => {
    const root = await mkdtemp(join(tmpdir(), 'pdfi-store-'));
    const s = new LocalDocumentStorage(root);
    const key = await s.put(T, D, Buffer.from('%PDF-1.7 abc'));
    expect(key).toBe(`${T}/${D}.pdf`);
    expect((await readFile(join(root, key))).toString()).toBe('%PDF-1.7 abc');
  });
  it('never overwrites a stored file and removes one on request', async () => {
    const root = await mkdtemp(join(tmpdir(), 'pdfi-store-'));
    const s = new LocalDocumentStorage(root);
    const key = await s.put(T, D, Buffer.from('one'));
    await expect(s.put(T, D, Buffer.from('two'))).rejects.toThrow();
    await s.remove(key);
    await expect(stat(join(root, key))).rejects.toThrow();
    await s.remove(key);
  });
  it('refuses anything that is not a pair of identifiers, and keys that leave the folder', async () => {
    const s = new LocalDocumentStorage(await mkdtemp(join(tmpdir(), 'pdfi-store-')));
    await expect(s.put('../x', D, Buffer.from('a'))).rejects.toThrow('STORAGE_KEY_INVALID');
    await expect(s.put(T, '..\\..\\evil', Buffer.from('a'))).rejects.toThrow('STORAGE_KEY_INVALID');
    await expect(s.remove('../../outside.pdf')).rejects.toThrow('STORAGE_KEY_INVALID');
  });
});

describe('LocalDocumentStorage read', () => {
  it('reads back the bytes of a key of the tenant and refuses a key of another tenant or one outside the folder', async () => {
    const s = new LocalDocumentStorage(await mkdtemp(join(tmpdir(), 'pdfi-store-')));
    const key = await s.put(T, D, Buffer.from('%PDF-1.7 read me'));
    expect((await s.read(T, key)).toString()).toBe('%PDF-1.7 read me');
    await expect(s.read('00000000-0000-4000-8000-000000000002', key)).rejects.toThrow('STORAGE_KEY_INVALID');
    await expect(s.read(T, `${T}/../../x`)).rejects.toThrow('STORAGE_KEY_INVALID');
  });
});
