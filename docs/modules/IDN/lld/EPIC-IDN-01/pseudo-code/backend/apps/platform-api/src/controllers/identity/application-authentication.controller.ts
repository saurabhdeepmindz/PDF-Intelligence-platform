/**
 * @file    application-authentication.controller.ts
 * @module  EPIC-IDN-01 Sign-in, users, roles, keys and security settings
 *
 * @description
 * The entry of the application token call. In plain words: a public call (the caller has no token yet); it hands the body to the rules and answers in the standard shape. The body is never passed to a log.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-IDN-01-identity-access-and-security-v0.1.md
 * @lld-file      docs/modules/IDN/lld/EPIC-IDN-01/LLD-EPIC-IDN-01-identity-access-and-security-v0.1.md
 * @pseudo-source docs/modules/IDN/lld/EPIC-IDN-01/pseudo-code/backend/apps/platform-api/src/controllers/identity/application-authentication.controller.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story   US-IDN01-007
 * @subtask ST-IDN01-007-BE-01
 */

import type { ApplicationAuthenticationService } from '@pdf/identity';
import { ApplicationAuthenticationDto as Dto } from '../../dtos/identity/application-authentication.dto';
import { failureAnswer } from '../../http/api-failure';
import type { ApiAnswer, ApiCall } from '../../http/api-failure';

/**
 * ApplicationAuthenticationController
 * Receives the call of the story and answers in the standard shape.
 * In plain words: one method; no guard, because the key and secret in the body are the proof of identity; it holds no rule of its own.
 *
 * @rtm      epic EPIC-IDN-01; stories US-IDN01-007; workflows none; frd FR-159; contracts API-ACC-17
 * @story    US-IDN01-007
 * @contract API-ACC-17
 * @ac       AC-IDN-01, AC-SEC-LGN-01-01
 */
export class ApplicationAuthenticationController {
  constructor(private readonly service: ApplicationAuthenticationService) {}

  /** POST /api/v1/access/token (API-ACC-17), public. */
  async exchangeCredentials(call: ApiCall): Promise<ApiAnswer> {
    try {
      return { status: 200, body: { data: Dto.toResponse(await this.service.exchangeCredentials(call.body)) } };
    } catch (e) {
      return failureAnswer(e, call.requestId);
    }
  }
}
