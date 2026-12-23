/**
 * @file    collection-chat.controller.ts
 * @module  EPIC-SRC-01 Semantic search and knowledge base
 *
 * @description
 * The route of the questions across collections. In plain words: the right is checked and the call is passed to the service.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 * @lld           LLD-EPIC-SRC-01-semantic-search-and-knowledge-base-v0.1.md
 * @lld-file      docs/modules/SRC/lld/EPIC-SRC-01/LLD-EPIC-SRC-01-semantic-search-and-knowledge-base-v0.1.md
 * @pseudo-source docs/modules/SRC/lld/EPIC-SRC-01/pseudo-code/backend/apps/platform-api/src/controllers/search/collection-chat.controller.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-SRC01-005
 * @ac       AC-SRC-20, AC-SEC-SRC-01
 * @contract API-SRC-02
 * @subtask  ST-SRC01-005-BE-01
 */


import type { CollectionChatService } from '@pdf/documents';
import type { Session } from '../../guards/access.guard';
import { CollectionChatDto as Dto } from '../../dtos/search/collection-chat.dto';
import { failureAnswer } from '../../http/api-failure';
import type { ApiAnswer, ApiCall } from '../../http/api-failure';
import type { GuardPort } from '../tenancy/tenant-level-configuration.controller';

export class CollectionChatController {
  constructor(private readonly guard: GuardPort, private readonly service: CollectionChatService) {}

  /** POST /api/v1/search/ask (API-SRC-02), right documents:read. Answers 200. */
  async askCollection(call: ApiCall): Promise<ApiAnswer> {
    try {
      const who = (await this.guard.canActivate({ method: call.method, path: call.path, credential: call.credential, permission: 'documents:read' })) as Session;
      return { status: 200, body: { data: Dto.toAnswer(await this.service.askCollection(who, call.body)) } };
    } catch (e) {
      return failureAnswer(e, call.requestId);
    }
  }
}
