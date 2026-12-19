/**
 * @file    local-document-storage.ts
 * @module  EPIC-ING-01 Document ingestion, batches and connectors
 *
 * @description
 * Keeps document bytes in a folder on the machine that runs the API. In plain words: the stand-in for object storage; the key is made only from two identifiers, never from a name the caller sent.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-ING01-001
 * @ac       AC-ING-01, AC-ING-02, AC-ING-05, AC-SEC-ING-01, AC-SEC-ING-02, AC-SEC-ING-03, AC-SEC-ING-04
 * @contract none
 * @subtask  ST-ING01-001-BE-02
 */


import { createHash } from 'node:crypto';
import { createReadStream, createWriteStream } from 'node:fs';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { once } from 'node:events';
import { dirname, join, resolve, sep } from 'node:path';
import type { DocumentStoragePort } from '../document-ports';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export class LocalDocumentStorage implements DocumentStoragePort {
  private readonly root: string;
  constructor(root: string) { this.root = resolve(root); }

  async put(tenantId: string, documentId: string, bytes: Buffer): Promise<string> {
    if (!UUID.test(tenantId) || !UUID.test(documentId)) throw new Error('STORAGE_KEY_INVALID');
    const key = `${tenantId}/${documentId}.pdf`;
    const path = this.pathOf(key);
    await mkdir(dirname(path), { recursive: true });
    await writeFile(path, bytes, { flag: 'wx' });
    return key;
  }

  async remove(key: string): Promise<void> {
    await rm(this.pathOf(key), { force: true });
  }

  async read(tenantId: string, key: string): Promise<Buffer> {
    if (!key.startsWith(`${tenantId}/`)) throw new Error('STORAGE_KEY_INVALID');
    return readFile(this.pathOf(key));
  }

  async removeMany(keys: string[]): Promise<void> {
    for (const key of keys) await this.remove(key);
  }

  async putPart(tenantId: string, uploadId: string, partNumber: number, bytes: Buffer): Promise<string> {
    if (!UUID.test(tenantId) || !UUID.test(uploadId) || !Number.isInteger(partNumber) || partNumber < 1) throw new Error('STORAGE_KEY_INVALID');
    const key = `${tenantId}/uploads/${uploadId}/${partNumber}.part`;
    const path = this.pathOf(key);
    await mkdir(dirname(path), { recursive: true });
    await writeFile(path, bytes);
    return key;
  }

  /** Writes the parts one after the other into the document file, hashing as it goes, so a large file is never held in memory. */
  async join(tenantId: string, documentId: string, partKeys: string[]): Promise<{ key: string; sizeBytes: number; sha256: string }> {
    if (!UUID.test(tenantId) || !UUID.test(documentId)) throw new Error('STORAGE_KEY_INVALID');
    const key = `${tenantId}/${documentId}.pdf`;
    const path = this.pathOf(key);
    await mkdir(dirname(path), { recursive: true });
    const hash = createHash('sha256');
    const out = createWriteStream(path, { flags: 'wx' });
    // A failure is reported through the awaits below; this keeps a late error of a stream destroyed on purpose from becoming an uncaught event.
    out.on('error', () => undefined);
    let size = 0;
    try {
      for (const part of partKeys) {
        for await (const chunk of createReadStream(this.pathOf(part))) {
          hash.update(chunk as Buffer);
          size += (chunk as Buffer).length;
          if (!out.write(chunk)) await once(out, 'drain');
        }
      }
      await new Promise<void>((resolve, reject) => { out.once('error', reject); out.end(resolve); });
    } catch (e) {
      out.destroy();
      await rm(path, { force: true });
      throw e;
    }
    return { key, sizeBytes: size, sha256: hash.digest('hex') };
  }

  private pathOf(key: string): string {
    const path = resolve(join(this.root, key));
    if (!path.startsWith(this.root + sep)) throw new Error('STORAGE_KEY_INVALID');
    return path;
  }
}
