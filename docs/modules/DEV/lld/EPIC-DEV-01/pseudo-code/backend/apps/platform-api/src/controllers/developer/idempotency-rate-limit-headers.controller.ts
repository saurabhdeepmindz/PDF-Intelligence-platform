/**
 * @file    idempotency-rate-limit-headers.controller.ts
 * @module  EPIC-DEV-01 Developer portal, API versions, limits and OAuth clients
 *
 * @description
 * Receives the rate-limit call. In plain words: checks the right, hands over to the service, answers in the standard shape.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 * @lld           LLD-EPIC-DEV-01-developer-experience-v0.1.md
 * @lld-file      docs/modules/DEV/lld/EPIC-DEV-01/LLD-EPIC-DEV-01-developer-experience-v0.1.md
 * @pseudo-source docs/modules/DEV/lld/EPIC-DEV-01/pseudo-code/backend/apps/platform-api/src/controllers/developer/idempotency-rate-limit-headers.controller.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-DEV01-011
 * @ac       AC-DEV-31, AC-DEV-32, AC-DEV-33, AC-SEC-DEV-01, AC-SEC-DEV-02, AC-SEC-DEV-03
 * @contract API-DEV-02
 * @subtask  ST-DEV01-011-BE-01
 */


import type { IdempotencyRateLimitHeadersService } from '@pdf/developer';

import type { Caller } from '@pdf/tenancy';
import type { Session } from '../../guards/access.guard';
import { failureAnswer } from '../../http/api-failure';
import type { ApiAnswer, ApiCall } from '../../http/api-failure';
import type { GuardPort } from '../tenancy/tenant-level-configuration.controller';
import { IdempotencyRateLimitHeadersDto as Dto } from '../../dtos/developer/idempotency-rate-limit-headers.dto';

/**
 * IdempotencyRateLimitHeadersController
 * Receives the call of the story and answers in the standard shape.
 *
 * @rtm      epic EPIC-DEV-01; stories US-DEV01-011; workflows W21, W33; frd FR-151; contracts API-DEV-02
 * @story    US-DEV01-011
 * @contract API-DEV-02
 * @ac       AC-SEC-DEV-01
 */
export class IdempotencyRateLimitHeadersController {
  constructor(private readonly guard: GuardPort, private readonly service: IdempotencyRateLimitHeadersService) {}

  /** GET /api/v1/developer/limits (API-DEV-02), right developer:read. */
  getRateLimits(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, async (who) => ({ status: 200, body: { data: Dto.toLimits(await this.service.getRateLimits(who, call.query ?? {})) } }));
  }

  private async run(call: ApiCall, act: (who: Caller) => Promise<ApiAnswer>): Promise<ApiAnswer> {
    try {
      const granted = (await this.guard.canActivate({ method: call.method, path: call.path, credential: call.credential, permission: 'developer:read' })) as Session;
      return await act(granted);
    } catch (e) {
      return failureAnswer(e, call.requestId);
    }
  }
}
