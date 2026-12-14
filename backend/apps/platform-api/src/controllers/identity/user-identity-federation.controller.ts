/**
 * @file    user-identity-federation.controller.ts
 * @module  EPIC-IDN-01 Sign-in, users, roles, keys and security settings
 *
 * @description
 * The entry of the sign-in settings and current user calls. In plain words: checks the right to call, hands the request to the rules and answers in the standard shape.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-IDN-01-identity-access-and-security-v0.1.md
 * @lld-file      docs/modules/IDN/lld/EPIC-IDN-01/LLD-EPIC-IDN-01-identity-access-and-security-v0.1.md
 * @pseudo-source docs/modules/IDN/lld/EPIC-IDN-01/pseudo-code/backend/apps/platform-api/src/controllers/identity/user-identity-federation.controller.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-IDN01-008
 * @ac       AC-SEC-PADM-08-01, AC-SEC-PADM-08-02, AC-SEC-PADM-08-03, AC-SEC-PADM-08-04
 * @contract API-ACC-15, API-ACC-16, API-ACC-18
 * @subtask  ST-IDN01-008-BE-01
 */

import type { CurrentUserService, IdentityCaller, SecuritySettingsService } from '@pdf/identity';
import type { Session } from '../../guards/access.guard';
import { UserIdentityFederationDto as Dto } from '../../dtos/identity/user-identity-federation.dto';
import { failureAnswer } from '../../http/api-failure';
import type { ApiAnswer, ApiCall } from '../../http/api-failure';
import type { GuardPort } from '../tenancy/tenant-level-configuration.controller';

/**
 * UserIdentityFederationController
 * Receives the calls of the story and answers in the standard shape.
 * In plain words: one method per contract; the tenant is the session's, never a value of the request.
 *
 * @rtm      epic EPIC-IDN-01; stories US-IDN01-008; workflows W24, W25; frd FR-160; contracts API-ACC-15, API-ACC-16, API-ACC-18
 * @story    US-IDN01-008
 * @contract API-ACC-15, API-ACC-16, API-ACC-18
 * @ac       AC-SEC-PADM-08-01, AC-SEC-PADM-08-02, AC-SEC-PADM-08-03, AC-SEC-PADM-08-04
 */
export class UserIdentityFederationController {
  constructor(private readonly guard: GuardPort, private readonly settings: SecuritySettingsService, private readonly me: CurrentUserService) {}

  /** GET /api/v1/access/me (API-ACC-18), right session:read (held by every signed-in person). */
  getCurrentUser(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, 'session:read', async (who) => ({ status: 200, body: { data: Dto.userToResponse(await this.me.whoAmI(who)) } }));
  }

  /** GET /api/v1/access/security-settings (API-ACC-15), right access:read. */
  getSecuritySettings(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, 'access:read', async (who) => ({ status: 200, body: { data: Dto.settingsToResponse(await this.settings.getSettings(who)) } }));
  }

  /** PUT /api/v1/access/security-settings (API-ACC-16), right access:manage. */
  setSecuritySettings(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, 'access:manage', async (who) => ({ status: 200, body: { data: Dto.settingsToResponse(await this.settings.updateSettings(who, call.body, call.idempotencyKey, call.clientAddress)) } }));
  }

  private async run(call: ApiCall, permission: string, act: (who: IdentityCaller) => Promise<ApiAnswer>): Promise<ApiAnswer> {
    try {
      const granted = (await this.guard.canActivate({ method: call.method, path: call.path, credential: call.credential, permission })) as Session;
      return await act(granted);
    } catch (e) {
      return failureAnswer(e, call.requestId);
    }
  }
}
