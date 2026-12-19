/**
 * @file    document-encryption.ts
 * @module  EPIC-DOC-01 Documents, versions and retention
 *
 * @description
 * Locks and unlocks the bytes of a stored document. In plain words: a document is kept only in locked form (AES-256-GCM); the lock is tied to the tenant, so a file moved to another tenant cannot be opened, and a changed file is refused.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-DOC-01-documents-versions-and-retention-v0.1.md
 * @lld-file      docs/modules/DOC/lld/EPIC-DOC-01/LLD-EPIC-DOC-01-documents-versions-and-retention-v0.1.md
 * @pseudo-source docs/modules/DOC/lld/EPIC-DOC-01/pseudo-code/backend/libs/documents/src/storage/document-encryption.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-DOC01-003
 * @ac       AC-DOC-01, AC-DOC-02, AC-DOC-03, AC-DOC-04, AC-DOC-05
 * @contract none
 * @subtask  ST-DOC01-003-BE-01
 */


import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';

/** The first bytes of every stored file: the format and its version. */
export const STORED_MAGIC = Buffer.from('PDFE1');
const HEAD = STORED_MAGIC.length + 12 + 16;

export const isLocked = (blob: Buffer): boolean => blob.length >= HEAD && blob.subarray(0, STORED_MAGIC.length).equals(STORED_MAGIC);

/** Locks the bytes with the tenant key; the tenant identifier is part of what the lock checks. */
export function lockBytes(key: Buffer, tenantId: string, plain: Buffer): Buffer {
  const iv = randomBytes(12);
  const c = createCipheriv('aes-256-gcm', key, iv, { authTagLength: 16 });
  c.setAAD(Buffer.from(tenantId, 'utf8'));
  const data = Buffer.concat([c.update(plain), c.final()]);
  return Buffer.concat([STORED_MAGIC, iv, c.getAuthTag(), data]);
}

/** Opens locked bytes; a file that is not locked, is changed or belongs to another tenant is refused. */
export function unlockBytes(key: Buffer, tenantId: string, blob: Buffer): Buffer {
  if (!isLocked(blob)) throw new Error('STORAGE_NOT_ENCRYPTED');
  const at = STORED_MAGIC.length;
  try {
    const d = createDecipheriv('aes-256-gcm', key, blob.subarray(at, at + 12), { authTagLength: 16 });
    d.setAAD(Buffer.from(tenantId, 'utf8'));
    d.setAuthTag(blob.subarray(at + 12, HEAD));
    return Buffer.concat([d.update(blob.subarray(HEAD)), d.final()]);
  } catch {
    throw new Error('STORAGE_DECRYPT_FAILED');
  }
}
