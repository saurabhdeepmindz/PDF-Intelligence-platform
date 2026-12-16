/**
 * @file    api-keys-oauth-clients.controller.ts
 * @module  EPIC-DEV-01 Developer portal, API versions, limits and OAuth clients
 *
 * @description
 * Receives the key and OAuth client calls. In plain words: checks the right, hands over to the service, answers in the standard shape; a secret is never put in an address.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-DEV-01-developer-experience-v0.1.md
 * @lld-file      docs/modules/DEV/lld/EPIC-DEV-01/LLD-EPIC-DEV-01-developer-experience-v0.1.md
 * @pseudo-source docs/modules/DEV/lld/EPIC-DEV-01/pseudo-code/backend/apps/platform-api/src/controllers/developer/api-keys-oauth-clients.controller.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-DEV01-007
 * @ac       AC-DEV-19, AC-DEV-20, AC-DEV-21, AC-DEV-22, AC-DEV-23, AC-SEC-DEV-01, AC-SEC-DEV-02, AC-SEC-DEV-03, AC-SEC-DEV-04
 * @contract API-ACC-09, API-ACC-10, API-ACC-11, API-ACC-12, API-DEV-05, API-DEV-06, API-DEV-07
 * @subtask  ST-DEV01-007-BE-01
 */


import type { ApiKeysOauthClientsService } from '@pdf/developer';
import type { Caller } from '@pdf/tenancy';
import type { Session } from '../../guards/access.guard';
import { ApiKeysOauthClientsDto as Dto } from '../../dtos/developer/api-keys-oauth-clients.dto';
import { failureAnswer } from '../../http/api-failure';
import type { ApiAnswer, ApiCall } from '../../http/api-failure';
import type { GuardPort } from '../tenancy/tenant-level-configuration.controller';

/**
 * ApiKeysOauthClientsController
 * Receives the calls of the story and answers in the standard shape.
 *
 * @rtm      epic EPIC-DEV-01; stories US-DEV01-007; workflows W32; frd FR-187; contracts API-ACC-09 to API-ACC-12, API-DEV-05 to API-DEV-07
 * @story    US-DEV01-007
 * @contract API-ACC-09, API-ACC-10, API-ACC-11, API-ACC-12, API-DEV-05, API-DEV-06, API-DEV-07
 * @ac       AC-SEC-DEV-01
 */
export class ApiKeysOauthClientsController {
  constructor(private readonly guard: GuardPort, private readonly service: ApiKeysOauthClientsService) {}

  /** GET /api/v1/access/keys (API-ACC-09), right keys:read. */
  listApplicationKeys(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, 'keys:read', async (who) => {
      const page = await this.service.listApplicationKeys(who, this.query(call));
      return { status: 200, body: { data: page.items.map((k) => Dto.toKey(k)), meta: { next_cursor: page.nextCursor ?? null } } };
    });
  }

  /** POST /api/v1/access/keys (API-ACC-10), right keys:write. Answers 201; the secret is in this answer only. */
  createApplicationKey(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, 'keys:write', async (who) => ({ status: 201, body: { data: Dto.toKey(await this.service.createApplicationKey(who, call.body)) } }));
  }

  /** POST /api/v1/access/keys/{key_id}/rotate (API-ACC-11), right keys:write. */
  rotateApplicationKey(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, 'keys:write', async (who) => ({ status: 200, body: { data: Dto.toKey(await this.service.rotateApplicationKey(who, call.params)) } }));
  }

  /** DELETE /api/v1/access/keys/{key_id} (API-ACC-12), right keys:write. */
  revokeApplicationKey(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, 'keys:write', async (who) => ({ status: 200, body: { data: Dto.toKey(await this.service.revokeApplicationKey(who, call.params)) } }));
  }

  /** GET /api/v1/developer/oauth-clients (API-DEV-05), right oauth:read. */
  listOauthClients(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, 'oauth:read', async (who) => {
      const page = await this.service.listOauthClients(who, this.query(call));
      return { status: 200, body: { data: page.items.map((c) => Dto.toClient(c)), meta: { next_cursor: page.nextCursor ?? null } } };
    });
  }

  /** POST /api/v1/developer/oauth-clients (API-DEV-06), right oauth:write. Answers 201; the secret is in this answer only. */
  createOauthClient(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, 'oauth:write', async (who) => ({ status: 201, body: { data: Dto.toClient(await this.service.createOauthClient(who, call.body)) } }));
  }

  /** DELETE /api/v1/developer/oauth-clients/{client_id} (API-DEV-07), right oauth:write. */
  deleteOauthClient(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, 'oauth:write', async (who) => ({ status: 200, body: { data: Dto.toClient(await this.service.deleteOauthClient(who, call.params)) } }));
  }

  private query(call: ApiCall): Record<string, unknown> {
    const q = call.query ?? {};
    return { ...q, ...(q.limit !== undefined && /^\d+$/.test(q.limit) ? { limit: Number(q.limit) } : {}) };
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
