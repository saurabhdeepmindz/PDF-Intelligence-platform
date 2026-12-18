/**
 * @file    duplicate-detection.service.ts
 * @module  EPIC-ING-01 Document ingestion, batches and connectors
 *
 * @description
 * Duplicate detection service. In plain words: looks for an identical file among the documents of the same tenant only, and applies the tenant choice.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-ING-01-document-ingestion-and-intake-v0.1.md
 * @lld-file      docs/modules/ING/lld/EPIC-ING-01/LLD-EPIC-ING-01-document-ingestion-and-intake-v0.1.md
 * @pseudo-source docs/modules/ING/lld/EPIC-ING-01/pseudo-code/backend/libs/documents/src/services/duplicate-detection.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-ING01-008
 * @ac       AC-ING-33, AC-ING-34, AC-ING-35, AC-ING-36, AC-ING-37, AC-SEC-ING-01, AC-SEC-ING-02, AC-SEC-ING-04
 * @contract none
 * @subtask  ST-ING01-008-BE-02
 */


import { decideDuplicate, groupOf } from '../duplicate-rules';
import type { DuplicatePolicy, DuplicateVerdict } from '../duplicate-rules';
import type { DocumentRow, SingleFileUploadRepository } from '../repositories/single-file-upload';

/**
 * DuplicateDetectionService
 * Holds the business rules of the story. It has no route of its own: the upload services call it.
 * In plain words: the content hash is compared with the documents of the same tenant, never with those of another tenant.
 *
 * @rtm      epic EPIC-ING-01; stories US-ING01-008
 * @story    US-ING01-008
 * @ac       AC-ING-33, AC-ING-35, AC-ING-36, AC-ING-37
 * @owasp   A01 AC-SEC-ING-01
 */
export class DuplicateDetectionService {
  constructor(private readonly documents: SingleFileUploadRepository) {}

  /** @ac AC-ING-33, AC-ING-35, AC-ING-36, AC-ING-37 */
  async check(tenantId: string, contentHash: string, policy: DuplicatePolicy): Promise<DuplicateVerdict<DocumentRow>> {
    const first = await this.documents.findByHash(tenantId, contentHash);
    const latest = first && policy === 'new_version' ? await this.documents.latestVersion(tenantId, groupOf(first)) : 1;
    return decideDuplicate(policy, first, latest);
  }
}
