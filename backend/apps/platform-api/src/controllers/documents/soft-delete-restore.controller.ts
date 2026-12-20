/**
 * @file    soft-delete-restore.controller.ts
 * @module  EPIC-DOC-01 Documents, versions and retention
 *
 * @description
 * The route of the restore. In plain words: POST restore is checked for the right documents:delete and passed to the service with the idempotency key; the answer is 200.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-DOC-01-documents-versions-and-retention-v0.1.md
 * @lld-file      docs/modules/DOC/lld/EPIC-DOC-01/LLD-EPIC-DOC-01-documents-versions-and-retention-v0.1.md
 * @pseudo-source docs/modules/DOC/lld/EPIC-DOC-01/pseudo-code/backend/apps/platform-api/src/controllers/documents/soft-delete-restore.controller.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-DOC01-009
 * @ac       AC-DOC-25, AC-DOC-26, AC-DOC-27, AC-SEC-DOC-01, AC-SEC-DOC-02, AC-SEC-DOC-04
 * @contract API-DOC-10
 * @subtask  ST-DOC01-009-BE-01
 */


import type { SoftDeleteRestoreService } from '@pdf/documents';
import type { Session } from '../../guards/access.guard';
import { SoftDeleteRestoreDto as Dto } from '../../dtos/documents/soft-delete-restore.dto';
import { failureAnswer } from '../../http/api-failure';
import type { ApiAnswer, ApiCall } from '../../http/api-failure';
import type { GuardPort } from '../tenancy/tenant-level-configuration.controller';

export class SoftDeleteRestoreController {
  constructor(private readonly guard: GuardPort, private readonly service: SoftDeleteRestoreService) {}

  /** POST /api/v1/documents/{document_id}/restore (API-DOC-10), right documents:delete. */
  async restoreDocument(call: ApiCall): Promise<ApiAnswer> {
    try {
      const who = (await this.guard.canActivate({ method: call.method, path: call.path, credential: call.credential, permission: 'documents:delete' })) as Session;
      return { status: 200, body: { data: Dto.toRestored(await this.service.restoreDocument(who, call.params, call.body, call.idempotencyKey)) } };
    } catch (e) {
      return failureAnswer(e, call.requestId);
    }
  }
}
