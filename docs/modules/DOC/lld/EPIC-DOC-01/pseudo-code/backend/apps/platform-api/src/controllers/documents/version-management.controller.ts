/**
 * @file    version-management.controller.ts
 * @module  EPIC-DOC-01 Documents, versions and retention
 *
 * @description
 * The routes of document versions. In plain words: check the right, pass the identifier, query or file to the service and answer 200 with the versions, 200 with one version, or 202 with the job of a new version.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-DOC-01-documents-versions-and-retention-v0.1.md
 * @lld-file      docs/modules/DOC/lld/EPIC-DOC-01/LLD-EPIC-DOC-01-documents-versions-and-retention-v0.1.md
 * @pseudo-source docs/modules/DOC/lld/EPIC-DOC-01/pseudo-code/backend/apps/platform-api/src/controllers/documents/version-management.controller.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-DOC01-005
 * @ac       AC-DOC-11, AC-DOC-12, AC-DOC-13, AC-DOC-14, AC-SEC-DOC-01, AC-SEC-DOC-02, AC-SEC-DOC-03, AC-SEC-DOC-04
 * @contract API-DOC-12, API-DOC-13, API-DOC-14
 * @subtask  ST-DOC01-005-BE-01
 */


import type { VersionManagementService } from '@pdf/documents';
import type { Caller } from '@pdf/tenancy';
import type { Session } from '../../guards/access.guard';
import { SingleFileUploadDto } from '../../dtos/documents/single-file-upload.dto';
import { VersionManagementDto as Dto } from '../../dtos/documents/version-management.dto';
import { failureAnswer } from '../../http/api-failure';
import type { ApiAnswer, ApiCall } from '../../http/api-failure';
import type { MultipartPart } from '../../http/multipart';
import type { GuardPort } from '../tenancy/tenant-level-configuration.controller';

export class VersionManagementController {
  constructor(private readonly guard: GuardPort, private readonly service: VersionManagementService) {}

  /** GET /api/v1/documents/{document_id}/versions (API-DOC-12), right documents:read. */
  listDocumentVersions(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, 'documents:read', async (who) => {
      const q = call.query ?? {};
      const page = await this.service.listDocumentVersions(who, call.params, { ...q, ...(q.limit !== undefined && /^\d+$/.test(q.limit) ? { limit: Number(q.limit) } : {}) });
      return { status: 200, body: { data: page.items.map((v) => Dto.toVersion(v)), meta: { next_cursor: page.nextCursor ?? null } } };
    });
  }

  /** GET /api/v1/documents/{document_id}/versions/{version_id} (API-DOC-13), right documents:read. */
  getDocumentVersion(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, 'documents:read', async (who) => ({ status: 200, body: { data: Dto.toVersion(await this.service.getDocumentVersion(who, call.params)) } }));
  }

  /** POST /api/v1/documents/{document_id}/versions (API-DOC-14), right documents:create. The body is the parts of a multipart request. */
  createDocumentVersion(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, 'documents:create', async (who) => {
      const parts = call.body as MultipartPart[] | undefined;
      if (!Array.isArray(parts)) throw Object.assign(new Error('VALIDATION_FAILED'), { fields: [{ field: '(body)', problem: 'must be multipart/form-data' }] });
      return { status: 202, body: { data: Dto.toAccepted(await this.service.createDocumentVersion(who, call.params, SingleFileUploadDto.fromParts(parts), call.idempotencyKey)) } };
    });
  }

  private async run(call: ApiCall, permission: string, act: (who: Caller) => Promise<ApiAnswer>): Promise<ApiAnswer> {
    try {
      const granted = (await this.guard.canActivate({ method: call.method, path: call.path, credential: call.credential, permission })) as Session;
      return await act(granted);
    } catch (e) {
      return failureAnswer(e, call.requestId);
    }
  }
}
