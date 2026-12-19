/**
 * @file    document-operations.service.ts
 * @module  EPIC-OPS-01 PDF core operations
 *
 * @description
 * Reading a request to change documents. In plain words: the caller follows a merge, split or page operation by its job reference and sees where it stands and, when done, the new documents.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-OPS-01-pdf-core-operations-v0.1.md
 * @lld-file      docs/modules/OPS/lld/EPIC-OPS-01/LLD-EPIC-OPS-01-pdf-core-operations-v0.1.md
 * @pseudo-source docs/modules/OPS/lld/EPIC-OPS-01/pseudo-code/backend/libs/documents/src/services/document-operations.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-OPS01-002
 * @ac       AC-OPS-05, AC-OPS-06, AC-OPS-07, AC-OPS-08, AC-SEC-OPS-01, AC-SEC-OPS-02, AC-SEC-OPS-04
 * @contract none
 * @subtask  ST-OPS01-002-BE-02
 */


import type { Caller } from '@pdf/tenancy';
import type { DocumentOperationsRepository, OperationRow } from '../repositories/document-operations';

const ROLES = new Set(['A1', 'A2', 'A4']);

/**
 * DocumentOperationsService
 * Holds the business rules of the story.
 * In plain words: a caller reads only the requests of its own tenant; another tenant's job reference answers not found.
 *
 * @rtm      epic EPIC-OPS-01; stories US-OPS01-002; contracts the operation status route
 * @story    US-OPS01-002
 * @contract none
 * @ac       AC-OPS-07, AC-SEC-OPS-01
 * @owasp   A01 AC-SEC-OPS-01
 */
export class DocumentOperationsService {
  constructor(private readonly operations: DocumentOperationsRepository) {}

  async getOperation(caller: Caller, jobId: string): Promise<OperationRow> {
    if (!ROLES.has(caller.role)) throw new Error('FORBIDDEN');
    const op = await this.operations.find(caller.tenantId, jobId);
    if (!op) throw new Error('NOT_FOUND');
    return op;
  }
}
