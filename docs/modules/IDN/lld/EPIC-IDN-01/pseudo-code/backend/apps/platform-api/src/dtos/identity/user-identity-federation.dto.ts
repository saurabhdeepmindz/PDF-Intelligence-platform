/**
 * @file    user-identity-federation.dto.ts
 * @module  EPIC-IDN-01 Sign-in, users, roles, keys and security settings
 *
 * @description
 * The shape of the sign-in settings and current user answers. In plain words: names follow the contract style (snake case).
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-IDN-01-identity-access-and-security-v0.1.md
 * @lld-file      docs/modules/IDN/lld/EPIC-IDN-01/LLD-EPIC-IDN-01-identity-access-and-security-v0.1.md
 * @pseudo-source docs/modules/IDN/lld/EPIC-IDN-01/pseudo-code/backend/apps/platform-api/src/dtos/identity/user-identity-federation.dto.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-IDN01-008
 * @ac       AC-SEC-PADM-08-03
 * @contract API-ACC-15, API-ACC-16, API-ACC-18
 * @subtask  ST-IDN01-008-BE-04
 */

import type { CurrentUser, SecuritySettings } from '@pdf/identity';

/**
 * UserIdentityFederationDto
 * Describes the shape of the data the contract carries.
 *
 * @contract API-ACC-15, API-ACC-16, API-ACC-18
 * @story    US-IDN01-008
 */
export class UserIdentityFederationDto {
  static settingsToResponse(s: SecuritySettings): Record<string, unknown> {
    return { sso_method: s.ssoMethod, issuer: s.issuer ?? null, audience: s.audience ?? null, jwks_uri: s.jwksUri ?? null, access_token_minutes: s.accessTokenMinutes, session_max_hours: s.sessionMaxHours, allowed_networks: s.allowedNetworks };
  }

  static userToResponse(u: CurrentUser): Record<string, unknown> {
    return { user_id: u.userId, tenant_id: u.tenantId ?? null, role: u.role, email: u.email ?? null, display_name: u.displayName ?? null, roles: u.roles, rights: u.rights };
  }
}
