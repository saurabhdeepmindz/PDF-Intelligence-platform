/**
 * @file    search-collections.controller.ts
 * @module  EPIC-SRC-01 Semantic search and knowledge base
 *
 * @description
 * The routes of the collections. In plain words: the right is checked and the call is passed to the service.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 * @lld           LLD-EPIC-SRC-01-semantic-search-and-knowledge-base-v0.1.md
 * @lld-file      docs/modules/SRC/lld/EPIC-SRC-01/LLD-EPIC-SRC-01-semantic-search-and-knowledge-base-v0.1.md
 * @pseudo-source docs/modules/SRC/lld/EPIC-SRC-01/pseudo-code/backend/apps/platform-api/src/controllers/search/search-collections.controller.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-SRC01-004
 * @ac       AC-SRC-15, AC-SEC-SRC-01
 * @contract API-SRC-03, API-SRC-04, API-SRC-05, API-SRC-06, API-SRC-07, API-SRC-08, API-SRC-09
 * @subtask  ST-SRC01-004-BE-01
 */


import type { SearchCollectionsService } from '@pdf/documents';
import type { Session } from '../../guards/access.guard';
import { SearchCollectionsDto as Dto } from '../../dtos/search/search-collections.dto';
import { failureAnswer } from '../../http/api-failure';
import type { ApiAnswer, ApiCall } from '../../http/api-failure';
import type { GuardPort } from '../tenancy/tenant-level-configuration.controller';

type Right = 'documents:read' | 'documents:update';
export class SearchCollectionsController {
  constructor(private readonly guard: GuardPort, private readonly service: SearchCollectionsService) {}

  /** GET /api/v1/search/collections (API-SRC-03), right documents:read. */
  listCollections(call: ApiCall): Promise<ApiAnswer> { return this.run(call, 'documents:read', async (who) => ({ status: 200, body: Dto.toPage(await this.service.listCollections(who, call.query)) })); }
  /** POST /api/v1/search/collections (API-SRC-04), right documents:update. Answers 201. */
  createCollection(call: ApiCall): Promise<ApiAnswer> { return this.run(call, 'documents:update', async (who) => ({ status: 201, body: { data: Dto.toCollection(await this.service.createCollection(who, call.body)) } })); }
  /** GET /api/v1/search/collections/{collection_id} (API-SRC-05), right documents:read. */
  getCollection(call: ApiCall): Promise<ApiAnswer> { return this.run(call, 'documents:read', async (who) => ({ status: 200, body: { data: Dto.toCollection(await this.service.getCollection(who, call.params)) } })); }
  /** PATCH /api/v1/search/collections/{collection_id} (API-SRC-06), right documents:update. */
  updateCollection(call: ApiCall): Promise<ApiAnswer> { return this.run(call, 'documents:update', async (who) => ({ status: 200, body: { data: Dto.toCollection(await this.service.updateCollection(who, call.params, call.body)) } })); }
  /** DELETE /api/v1/search/collections/{collection_id} (API-SRC-07), right documents:update. Answers 204; the documents stay. */
  deleteCollection(call: ApiCall): Promise<ApiAnswer> { return this.run(call, 'documents:update', async (who) => { await this.service.deleteCollection(who, call.params); return { status: 204, body: undefined }; }); }
  /** PUT /api/v1/search/collections/{collection_id}/documents/{document_id} (API-SRC-08), right documents:update. */
  addToCollection(call: ApiCall): Promise<ApiAnswer> { return this.run(call, 'documents:update', async (who) => ({ status: 200, body: { data: Dto.toMembership(await this.service.addDocument(who, call.params)) } })); }
  /** DELETE /api/v1/search/collections/{collection_id}/documents/{document_id} (API-SRC-09), right documents:update. Answers 204. */
  removeFromCollection(call: ApiCall): Promise<ApiAnswer> { return this.run(call, 'documents:update', async (who) => { await this.service.removeDocument(who, call.params); return { status: 204, body: undefined }; }); }

  private async run(call: ApiCall, permission: Right, work: (who: Session) => Promise<ApiAnswer>): Promise<ApiAnswer> {
    try {
      return await work((await this.guard.canActivate({ method: call.method, path: call.path, credential: call.credential, permission })) as Session);
    } catch (e) {
      return failureAnswer(e, call.requestId);
    }
  }
}
