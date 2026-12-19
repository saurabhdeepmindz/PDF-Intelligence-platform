/**
 * @file    tenant-keys.ts
 * @module  EPIC-DOC-01 Documents, versions and retention
 *
 * @description
 * The keys that lock the documents of each tenant. In plain words: every tenant has its own key, made from the platform key and the tenant identifier, so one tenant's files cannot be opened with another's key; a key held by the customer plugs in here once KCHSL has answered the query on key ownership.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-DOC-01-documents-versions-and-retention-v0.1.md
 * @lld-file      docs/modules/DOC/lld/EPIC-DOC-01/LLD-EPIC-DOC-01-documents-versions-and-retention-v0.1.md
 * @pseudo-source docs/modules/DOC/lld/EPIC-DOC-01/pseudo-code/backend/libs/documents/src/storage/tenant-keys.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-DOC01-003
 * @ac       AC-DOC-01, AC-DOC-02, AC-DOC-03, AC-DOC-04, AC-DOC-05
 * @contract none
 * @subtask  ST-DOC01-003-BE-02
 */


import { hkdfSync } from 'node:crypto';

/** Gives the 32-byte key of a tenant. A customer-held key is another implementation of this port. */
export interface TenantKeyPort { keyFor(tenantId: string): Promise<Buffer> }

/** One key per tenant, derived (HKDF-SHA256) from the platform key (DOCUMENT_STORAGE_KEY, 16 characters or more). */
export class DerivedTenantKeys implements TenantKeyPort {
  private readonly master: Buffer;

  constructor(platformKey: string) {
    if (platformKey.length < 16) throw new Error('DOCUMENT_STORAGE_KEY_TOO_SHORT');
    this.master = Buffer.from(platformKey, 'utf8');
  }

  async keyFor(tenantId: string): Promise<Buffer> {
    if (!tenantId) throw new Error('STORAGE_KEY_INVALID');
    return Buffer.from(hkdfSync('sha256', this.master, Buffer.from(tenantId, 'utf8'), 'pdfi-document-storage-v1', 32));
  }
}
