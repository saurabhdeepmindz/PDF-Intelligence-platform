/**
 * @file    application-authentication.service.ts
 * @module  EPIC-IDN-01 Sign-in, users, roles, keys and security settings
 *
 * @description
 * Holds the business rules of the application token call. In plain words: an application sends its key identifier and secret; the platform checks them without telling an outsider which part was wrong, checks the key is not revoked or expired and its tenant is open, narrows the rights to what the key allows, and hands back a short-lived token. Every attempt is recorded and the secret is never recorded.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-IDN-01-identity-access-and-security-v0.1.md
 * @lld-file      docs/modules/IDN/lld/EPIC-IDN-01/LLD-EPIC-IDN-01-identity-access-and-security-v0.1.md
 * @pseudo-source docs/modules/IDN/lld/EPIC-IDN-01/pseudo-code/backend/libs/identity/src/services/application-authentication.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-IDN01-007
 * @subtask  ST-IDN01-007-BE-02
 */

import type { AuditEntryInput } from '@pdf/audit-analytics';
import type { FieldProblem, RequestValidator } from '@pdf/security';
import { GRANT_TYPE, TOKEN_FIELD_RULES, TOKEN_LIFETIME_SECONDS, requestedScopes, secretMatches } from '../application-authentication-rules';
import type { ApplicationKeysRepository } from '../repositories/application-authentication';

/** The tenant states that may not get a token: a stopped tenant's applications are stopped with it. */
const CLOSED_STATES: readonly string[] = ['suspended', 'deleting', 'removed'];
/** A stored hash used for the wrong-key case so a missing key takes as long to refuse as a wrong secret. */
const DUMMY_HASH = 'scrypt$16384$8$1$AAAAAAAAAAAAAAAAAAAAAA==$AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=';

export interface TenantStatusPort { statusOf(tenantId: string): Promise<string | undefined> }
export interface TokenIssuerPort {
  issue(claims: { clientId: string; tenantId: string; scopes: string[]; lifetimeSeconds: number }): Promise<{ accessToken: string }>;
}
export interface ApplicationAuditPort { write(entry: AuditEntryInput): Promise<void> }
export interface TokenGrant { accessToken: string; tokenType: 'Bearer'; expiresIn: number; scope?: string }

/**
 * ApplicationAuthenticationService
 * Holds the business rules of the story.
 * In plain words: exchange a key identifier and secret for a token, or refuse and say which check failed (never revealing a secret).
 *
 * @rtm      epic EPIC-IDN-01; stories US-IDN01-007; workflows none; frd FR-159; contracts API-ACC-17
 * @story    US-IDN01-007
 * @contract API-ACC-17
 * @ac       AC-IDN-01, AC-IDN-02, AC-SEC-LGN-01-01, AC-SEC-LGN-01-02
 * @owasp   A01 AC-SEC-LGN-01-01
 * @owasp   A01 AC-SEC-LGN-01-02
 */
export class ApplicationAuthenticationService {
  constructor(
    private readonly keys: ApplicationKeysRepository,
    private readonly tenants: TenantStatusPort,
    private readonly issuer: TokenIssuerPort,
    private readonly validator: RequestValidator,
    private readonly audit: ApplicationAuditPort,
    private readonly now: () => Date = () => new Date(),
  ) {}

  /**
   * Exchange credentials.
   * In plain words: check the key and secret, then issue a token for the rights the key allows.
   *
   * @contract API-ACC-17
   * @ac       AC-IDN-01, AC-IDN-02, AC-SEC-LGN-01-02
   * @param   input - the body: grant_type, client_id, client_secret, optional scope
   * @returns the token, its life in seconds and the rights granted; throws VALIDATION_FAILED, INVALID_CREDENTIALS, KEY_REVOKED, KEY_EXPIRED, TENANT_UNAVAILABLE, SCOPE_NOT_ALLOWED
   */
  async exchangeCredentials(input: unknown): Promise<TokenGrant> {
    const body = await this.checked(() => this.validator.validate(TOKEN_FIELD_RULES, input) as { grant_type: string; client_id: string; client_secret: string; scope?: string });
    const key = await this.keys.findByKeyId(body.client_id);
    const secretOk = secretMatches(body.client_secret, key?.secretHash ?? DUMMY_HASH);
    if (!key || !secretOk) return this.refuse(key?.tenantId ?? 'platform', key?.keyId, 'INVALID_CREDENTIALS');
    // From here the caller has proved it holds the secret, so naming the failed check reveals nothing to a stranger.
    const at = this.now();
    if (key.revokedAt) return this.refuse(key.tenantId, key.keyId, 'KEY_REVOKED');
    if (key.expiresAt && key.expiresAt.getTime() <= at.getTime()) return this.refuse(key.tenantId, key.keyId, 'KEY_EXPIRED');
    const status = await this.tenants.statusOf(key.tenantId);
    if (!status || CLOSED_STATES.includes(status)) return this.refuse(key.tenantId, key.keyId, 'TENANT_UNAVAILABLE');
    const asked = requestedScopes(body.scope);
    const outside = key.allowedOperations.length > 0 ? asked.filter((s) => !key.allowedOperations.includes(s)) : [];
    if (outside.length > 0) return this.refuse(key.tenantId, key.keyId, 'SCOPE_NOT_ALLOWED', ['scope']);
    const scopes = asked.length > 0 ? asked : key.allowedOperations;
    const { accessToken } = await this.issuer.issue({ clientId: key.keyId, tenantId: key.tenantId, scopes, lifetimeSeconds: TOKEN_LIFETIME_SECONDS });
    await this.audit.write({ actorId: key.keyId, action: 'application.token_issued', tenantId: key.tenantId, targetId: key.id, result: 'success', detail: { grant: GRANT_TYPE, scopes } });
    await this.keys.touch(key.keyId, at);
    return { accessToken, tokenType: 'Bearer', expiresIn: TOKEN_LIFETIME_SECONDS, ...(scopes.length > 0 ? { scope: scopes.join(' ') } : {}) };
  }

  /** Record a refusal (code and field names only, never a secret or a key identifier of a stranger) and stop. */
  private async refuse(tenantId: string, keyId: string | undefined, code: string, fields?: string[]): Promise<never> {
    await this.audit.write({ actorId: keyId ?? 'anonymous', action: 'application.token_issued', tenantId, targetId: undefined, result: 'refused', detail: { code, ...(fields ? { fields } : {}) } });
    if (fields) throw Object.assign(new Error(code), { fields: fields.map((f): FieldProblem => ({ field: f, problem: 'not allowed' })) });
    throw new Error(code);
  }

  private async checked<T>(check: () => T): Promise<T> {
    try {
      return check();
    } catch (e) {
      const fields = (e as { fields?: FieldProblem[] }).fields;
      await this.audit.write({ actorId: 'anonymous', action: 'application.token_issued', tenantId: 'platform', result: 'refused', detail: { code: (e as Error).message, fields: fields?.map((f) => f.field) } });
      throw e;
    }
  }
}
