/**
 * @file    pluggable-storage-backends.controller.ts
 * @module  EPIC-DOC-01 Documents, versions and retention
 *
 * @description
 * The routes of the storage backends. In plain words: list, change and test are checked for the rights storage:read and storage:manage and passed to the service; no answer carries a secret.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-DOC-01-documents-versions-and-retention-v0.1.md
 * @lld-file      docs/modules/DOC/lld/EPIC-DOC-01/LLD-EPIC-DOC-01-documents-versions-and-retention-v0.1.md
 * @pseudo-source docs/modules/DOC/lld/EPIC-DOC-01/pseudo-code/backend/apps/platform-api/src/controllers/documents/pluggable-storage-backends.controller.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-DOC01-010
 * @ac       AC-DOC-28, AC-DOC-29, AC-DOC-30, AC-DOC-31, AC-SEC-DOC-01, AC-SEC-DOC-02, AC-SEC-DOC-04
 * @contract API-ENG-04, API-ENG-05, API-ENG-06
 * @subtask  ST-DOC01-010-BE-01
 */


import type { PluggableStorageBackendsService } from '@pdf/documents';
import type { Caller } from '@pdf/tenancy';
import type { Session } from '../../guards/access.guard';
import { PluggableStorageBackendsDto as Dto } from '../../dtos/documents/pluggable-storage-backends.dto';
import { failureAnswer } from '../../http/api-failure';
import type { ApiAnswer, ApiCall } from '../../http/api-failure';
import type { GuardPort } from '../tenancy/tenant-level-configuration.controller';

export class PluggableStorageBackendsController {
  constructor(private readonly guard: GuardPort, private readonly service: PluggableStorageBackendsService) {}

  /** GET /api/v1/engines/storage (API-ENG-04), right storage:read. */
  listStorageBackends(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, 'storage:read', async (who) => {
      const q = call.query ?? {};
      const page = await this.service.listStorageBackends(who, { ...q, ...(q.limit !== undefined && /^\d+$/.test(q.limit) ? { limit: Number(q.limit) } : {}) });
      return { status: 200, body: { data: page.items.map((b) => Dto.toBackend(b)), meta: { next_cursor: page.nextCursor ?? null } } };
    });
  }

  /** PATCH /api/v1/engines/storage/{backend_id} (API-ENG-05), right storage:manage. */
  updateStorageBackend(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, 'storage:manage', async (who) => ({ status: 200, body: { data: Dto.toBackend(await this.service.updateStorageBackend(who, call.params, call.body, call.idempotencyKey)) } }));
  }

  /** POST /api/v1/engines/storage/{backend_id}/test (API-ENG-06), right storage:manage. */
  testStorageBackend(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, 'storage:manage', async (who) => ({ status: 200, body: { data: Dto.toTested(await this.service.testStorageBackend(who, call.params, call.idempotencyKey)) } }));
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
