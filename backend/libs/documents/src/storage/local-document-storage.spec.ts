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


import { mkdtemp, readFile, stat } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { LocalDocumentStorage } from './local-document-storage';

const T = '00000000-0000-4000-8000-000000000001';
const D = '00000000-0000-4000-8000-0000000000d1';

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
