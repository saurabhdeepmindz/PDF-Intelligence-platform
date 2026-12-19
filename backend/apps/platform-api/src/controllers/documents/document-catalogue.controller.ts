/**
 * @file    document-catalogue.controller.ts
 * @module  EPIC-DOC-01 Documents, versions and retention
 *
 * @description
 * The routes of the document catalogue. In plain words: check the right, pass the query or the identifier to the service and answer 200.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-DOC-01-documents-versions-and-retention-v0.1.md
 * @lld-file      docs/modules/DOC/lld/EPIC-DOC-01/LLD-EPIC-DOC-01-documents-versions-and-retention-v0.1.md
 * @pseudo-source docs/modules/DOC/lld/EPIC-DOC-01/pseudo-code/backend/apps/platform-api/src/controllers/documents/document-catalogue.controller.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-DOC01-004
 * @ac       AC-DOC-06, AC-DOC-07, AC-DOC-08, AC-DOC-09, AC-DOC-10, AC-SEC-DOC-01, AC-SEC-DOC-02, AC-SEC-DOC-04
 * @contract API-DOC-06, API-DOC-07
 * @subtask  ST-DOC01-004-BE-01
 */


import type { DocumentCatalogueService } from '@pdf/documents';
import type { Caller } from '@pdf/tenancy';
import type { Session } from '../../guards/access.guard';
import { DocumentCatalogueDto as Dto } from '../../dtos/documents/document-catalogue.dto';
import { failureAnswer } from '../../http/api-failure';
import type { ApiAnswer, ApiCall } from '../../http/api-failure';
import type { GuardPort } from '../tenancy/tenant-level-configuration.controller';

export class DocumentCatalogueController {
  constructor(private readonly guard: GuardPort, private readonly service: DocumentCatalogueService) {}

  /** GET /api/v1/documents (API-DOC-06), right documents:read. */
  listDocuments(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, async (who) => {
      const q = call.query ?? {};
      const page = await this.service.listDocuments(who, { ...q, ...(q.limit !== undefined && /^\d+$/.test(q.limit) ? { limit: Number(q.limit) } : {}) });
      return { status: 200, body: { data: page.items.map((e) => Dto.toEntry(e)), meta: { next_cursor: page.nextCursor ?? null } } };
    });
  }

  /** GET /api/v1/documents/{document_id} (API-DOC-07), right documents:read. */
  getDocument(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, async (who) => ({ status: 200, body: { data: Dto.toEntry(await this.service.getDocument(who, call.params)) } }));
  }

  private async run(call: ApiCall, act: (who: Caller) => Promise<ApiAnswer>): Promise<ApiAnswer> {
    try {
      const granted = (await this.guard.canActivate({ method: call.method, path: call.path, credential: call.credential, permission: 'documents:read' })) as Session;
      return await act(granted);
    } catch (e) {
      return failureAnswer(e, call.requestId);
    }
  }
}
