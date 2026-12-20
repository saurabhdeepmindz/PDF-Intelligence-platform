/**
 * @file    document-lifecycle-states.controller.ts
 * @module  EPIC-DOC-01 Documents, versions and retention
 *
 * @description
 * The route of the document lifecycle. In plain words: DELETE a document is checked for the right documents:delete and passed to the service; the answer is 204 with no body.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-DOC-01-documents-versions-and-retention-v0.1.md
 * @lld-file      docs/modules/DOC/lld/EPIC-DOC-01/LLD-EPIC-DOC-01-documents-versions-and-retention-v0.1.md
 * @pseudo-source docs/modules/DOC/lld/EPIC-DOC-01/pseudo-code/backend/apps/platform-api/src/controllers/documents/document-lifecycle-states.controller.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-DOC01-007
 * @ac       AC-DOC-19, AC-DOC-20, AC-DOC-21, AC-DOC-22, AC-DOC-23, AC-SEC-DOC-01, AC-SEC-DOC-02, AC-SEC-DOC-04
 * @contract API-DOC-09
 * @subtask  ST-DOC01-007-BE-01
 */


import type { DocumentLifecycleStatesService } from '@pdf/documents';
import type { Caller } from '@pdf/tenancy';
import type { Session } from '../../guards/access.guard';
import { failureAnswer } from '../../http/api-failure';
import type { ApiAnswer, ApiCall } from '../../http/api-failure';
import type { GuardPort } from '../tenancy/tenant-level-configuration.controller';

export class DocumentLifecycleStatesController {
  constructor(private readonly guard: GuardPort, private readonly service: DocumentLifecycleStatesService) {}

  /** DELETE /api/v1/documents/{document_id} (API-DOC-09), right documents:delete. A soft delete: the document leaves every read. */
  deleteDocument(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, 'documents:delete', async (who) => {
      await this.service.deleteDocument(who, call.params);
      return { status: 204, body: undefined };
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
