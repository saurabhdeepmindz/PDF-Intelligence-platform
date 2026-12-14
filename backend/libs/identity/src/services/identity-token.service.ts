/**
 * @file    identity-token.service.ts
 * @module  EPIC-IDN-01 Sign-in, users, roles, keys and security settings
 *
 * @description
 * Accepts an identity token passed through from the host application. In plain words: the token must be correctly signed, not expired and issued for this tenant; every attempt is recorded with the method and result, and the token itself is never recorded.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-IDN-01-identity-access-and-security-v0.1.md
 * @lld-file      docs/modules/IDN/lld/EPIC-IDN-01/LLD-EPIC-IDN-01-identity-access-and-security-v0.1.md
 * @pseudo-source docs/modules/IDN/lld/EPIC-IDN-01/pseudo-code/backend/libs/identity/src/services/identity-token.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-IDN01-008
 * @ac       AC-SEC-PADM-08-04, AC-SEC-PADM-08-07, AC-SEC-IDN-01
 * @contract none
 * @subtask  ST-IDN01-008-BE-02
 */

import { ALLOWED_ALGORITHM, checkClaims, parseToken, signatureMatches } from '../identity-token-rules';
import type { IdentityClaims, Jwk, TokenRefusal } from '../identity-token-rules';
import type { SecuritySettingsRepository } from '../repositories/security-settings';
import type { RbacAuditPort } from './rbac-context';

/** Finds the public key of the organisation's sign-in service. The real one fetches the key set with a time limit; a failure answers undefined. */
export interface SigningKeyPort { find(jwksUri: string, keyId: string | undefined): Promise<Jwk | undefined> }

const NOBODY = '00000000-0000-4000-8000-000000000000';

/**
 * IdentityTokenService
 * In plain words: decides whether a person who arrives with an identity token is who the tenant's sign-in service says.
 *
 * @rtm      epic EPIC-IDN-01; stories US-IDN01-008; workflows W24, W25; frd FR-160; contracts none
 * @story    US-IDN01-008
 * @contract none
 * @ac       AC-SEC-PADM-08-04, AC-SEC-PADM-08-07, AC-SEC-IDN-01
 * @owasp   A07 AC-SEC-PADM-08-07
 * @owasp   A09 AC-SEC-PADM-08-04
 */
export class IdentityTokenService {
  constructor(private readonly settings: SecuritySettingsRepository, private readonly keys: SigningKeyPort, private readonly audit: RbacAuditPort, private readonly nowSeconds: () => number = () => Math.floor(Date.now() / 1000)) {}

  /** Accept the token for this tenant or throw `INVALID_IDENTITY_TOKEN`; one audit row either way (the reason is in the row, not in the answer). */
  async accept(tenantId: string, token: unknown): Promise<IdentityClaims> {
    const outcome = await this.check(tenantId, token);
    const ok = typeof outcome !== 'string';
    await this.audit.write({ actorId: NOBODY, action: 'sign_in', tenantId, result: ok ? 'success' : 'refused', detail: { method: 'oidc', ...(ok ? { subject: outcome.subject } : { code: outcome }) } });
    if (!ok) throw new Error('INVALID_IDENTITY_TOKEN');
    return outcome;
  }

  private async check(tenantId: string, token: unknown): Promise<IdentityClaims | TokenRefusal | 'NOT_CONFIGURED'> {
    const s = await this.settings.read(tenantId);
    if (s.ssoMethod !== 'oidc' || !s.issuer || !s.audience || !s.jwksUri) return 'NOT_CONFIGURED';
    const parsed = parseToken(token);
    if (!parsed) return 'MALFORMED';
    if (parsed.header.alg !== ALLOWED_ALGORITHM) return 'ALGORITHM_NOT_ALLOWED';
    const kid = typeof parsed.header.kid === 'string' ? parsed.header.kid : undefined;
    const key = await this.keys.find(s.jwksUri, kid).catch(() => undefined);
    if (!key) return 'UNKNOWN_KEY';
    if (!signatureMatches(parsed, key)) return 'BAD_SIGNATURE';
    return checkClaims(parsed.payload, { issuer: s.issuer, audience: s.audience }, this.nowSeconds());
  }
}
