/**
 * @file    encrypted-document-storage.ts
 * @module  EPIC-DOC-01 Documents, versions and retention
 *
 * @description
 * Secure storage of documents. In plain words: wraps the place where files are kept so that everything written is locked with the tenant key, everything read is unlocked only for its own tenant, and every write, read and removal is recorded in the audit trail without the content.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-DOC-01-documents-versions-and-retention-v0.1.md
 * @lld-file      docs/modules/DOC/lld/EPIC-DOC-01/LLD-EPIC-DOC-01-documents-versions-and-retention-v0.1.md
 * @pseudo-source docs/modules/DOC/lld/EPIC-DOC-01/pseudo-code/backend/libs/documents/src/storage/encrypted-document-storage.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-DOC01-003
 * @ac       AC-DOC-01, AC-DOC-02, AC-DOC-03, AC-DOC-04, AC-DOC-05
 * @contract none
 * @subtask  ST-DOC01-003-BE-03
 */


import { createHash } from 'node:crypto';
import type { AuditPort } from '@pdf/tenancy';
import type { DocumentStoragePort } from '../document-ports';
import { lockBytes, unlockBytes } from './document-encryption';
import type { TenantKeyPort } from './tenant-keys';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * EncryptedDocumentStorage
 * Holds the rules of secure storage over any place that keeps files.
 * In plain words: locked at rest, one key per tenant, a tenant can only open its own files, and each write, read and removal is audited (the key of the file and its size, never the bytes).
 *
 * @rtm      epic EPIC-DOC-01; stories US-DOC01-003
 * @story    US-DOC01-003
 * @ac       AC-DOC-01, AC-DOC-02, AC-DOC-03, AC-DOC-04, AC-DOC-05
 * @owasp   A02 AC-DOC-02
 * @owasp   A01 AC-DOC-03
 * @owasp   A09 AC-DOC-05
 */
export class EncryptedDocumentStorage implements DocumentStoragePort {
  constructor(private readonly inner: DocumentStoragePort, private readonly keys: TenantKeyPort, private readonly audit: AuditPort) {}

  async put(tenantId: string, documentId: string, bytes: Buffer): Promise<string> {
    const key = await this.inner.put(tenantId, documentId, await this.lock(tenantId, bytes));
    await this.record('storage.written', tenantId, key, bytes.length);
    return key;
  }

  async putPart(tenantId: string, uploadId: string, partNumber: number, bytes: Buffer): Promise<string> {
    const key = await this.inner.putPart(tenantId, uploadId, partNumber, await this.lock(tenantId, bytes));
    await this.record('storage.written', tenantId, key, bytes.length);
    return key;
  }

  /** Opens each part, joins them and keeps the whole locked; the size and SHA-256 are those of the plain document. */
  async join(tenantId: string, documentId: string, partKeys: string[]): Promise<{ key: string; sizeBytes: number; sha256: string }> {
    const parts: Buffer[] = [];
    for (const k of partKeys) parts.push(await this.read(tenantId, k));
    const all = Buffer.concat(parts);
    const key = await this.inner.put(tenantId, documentId, await this.lock(tenantId, all));
    await this.record('storage.written', tenantId, key, all.length);
    return { key, sizeBytes: all.length, sha256: createHash('sha256').update(all).digest('hex') };
  }

  /** The plain bytes of a file of this tenant; a key of another tenant is refused. */
  async read(tenantId: string, key: string): Promise<Buffer> {
    try {
      if (!key.startsWith(`${tenantId}/`)) throw new Error('STORAGE_KEY_INVALID');
      const plain = unlockBytes(await this.keys.keyFor(tenantId), tenantId, await this.inner.read(tenantId, key));
      await this.record('storage.read', tenantId, key, plain.length);
      return plain;
    } catch (e) {
      await this.record('storage.read', tenantId, key, 0, 'refused', (e as Error).message);
      throw e;
    }
  }

  async remove(key: string): Promise<void> {
    await this.inner.remove(key);
    const tenantId = key.split('/')[0] ?? '';
    if (UUID.test(tenantId)) await this.record('storage.removed', tenantId, key, 0);
  }

  async removeMany(keys: string[]): Promise<void> {
    for (const k of keys) await this.remove(k);
  }

  private async lock(tenantId: string, bytes: Buffer): Promise<Buffer> {
    return lockBytes(await this.keys.keyFor(tenantId), tenantId, bytes);
  }

  private record(action: string, tenantId: string, key: string, size: number, result: 'success' | 'refused' = 'success', code?: string): Promise<void> {
    return this.audit.write({ actorId: 'system', action, tenantId, result, detail: { key, size_bytes: size, ...(code ? { code } : {}) } });
  }
}
