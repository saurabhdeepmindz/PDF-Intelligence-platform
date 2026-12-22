/**
 * @file    full-text-search.controller.ts
 * @module  EPIC-SRC-01 Semantic search and knowledge base
 *
 * @description
 * The route of the word search. In plain words: the right is checked and the call is passed to the service.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 * @lld           LLD-EPIC-SRC-01-semantic-search-and-knowledge-base-v0.1.md
 * @lld-file      docs/modules/SRC/lld/EPIC-SRC-01/LLD-EPIC-SRC-01-semantic-search-and-knowledge-base-v0.1.md
 * @pseudo-source docs/modules/SRC/lld/EPIC-SRC-01/pseudo-code/backend/apps/platform-api/src/controllers/search/full-text-search.controller.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-SRC01-001
 * @ac       AC-SRC-01, AC-SEC-SRC-01
 * @contract API-SRC-01
 * @subtask  ST-SRC01-001-BE-01
 */


import type { FullTextSearchService } from '@pdf/documents';
import type { Session } from '../../guards/access.guard';
import { FullTextSearchDto as Dto } from '../../dtos/search/full-text-search.dto';
import { failureAnswer } from '../../http/api-failure';
import type { ApiAnswer, ApiCall } from '../../http/api-failure';
import type { GuardPort } from '../tenancy/tenant-level-configuration.controller';

export class FullTextSearchController {
  constructor(private readonly guard: GuardPort, private readonly service: FullTextSearchService) {}

  /** POST /api/v1/search/query (API-SRC-01), right documents:read. Answers 200. */
  async searchDocuments(call: ApiCall): Promise<ApiAnswer> {
    try {
      const who = (await this.guard.canActivate({ method: call.method, path: call.path, credential: call.credential, permission: 'documents:read' })) as Session;
      return { status: 200, body: { data: Dto.toAnswer(await this.service.searchDocuments(who, call.body)) } };
    } catch (e) {
      return failureAnswer(e, call.requestId);
    }
  }
}
