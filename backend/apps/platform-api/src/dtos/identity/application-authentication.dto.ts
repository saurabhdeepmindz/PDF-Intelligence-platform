/**
 * @file    application-authentication.dto.ts
 * @module  EPIC-IDN-01 Sign-in, users, roles, keys and security settings
 *
 * @description
 * Describes the shape of the data the token call carries. In plain words: the request carries the key identifier and secret in the body; the answer carries the token and its life, never the secret.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-IDN-01-identity-access-and-security-v0.1.md
 * @lld-file      docs/modules/IDN/lld/EPIC-IDN-01/LLD-EPIC-IDN-01-identity-access-and-security-v0.1.md
 * @pseudo-source docs/modules/IDN/lld/EPIC-IDN-01/pseudo-code/backend/apps/platform-api/src/dtos/identity/application-authentication.dto.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story   US-IDN01-007
 * @subtask ST-IDN01-007-BE-04
 */

import type { FieldRule } from '@pdf/security';
import { TOKEN_FIELD_RULES } from '@pdf/identity';
import type { TokenGrant } from '@pdf/identity';

type Schema = Readonly<Record<string, FieldRule>>;

/**
 * ApplicationAuthenticationDto
 * Describes the shape of the data the contract carries.
 * In plain words: one request shape and one answer shape.
 *
 * @contract API-ACC-17
 * @story    US-IDN01-007
 */
export class ApplicationAuthenticationDto {
  static readonly token: Schema = TOKEN_FIELD_RULES;

  static toResponse(g: TokenGrant): Record<string, unknown> {
    return { access_token: g.accessToken, token_type: g.tokenType, expires_in: g.expiresIn, scope: g.scope ?? null };
  }
}
