/**
 * @file    security-settings.service.ts
 * @module  EPIC-IDN-01 Sign-in, users, roles, keys and security settings
 *
 * @description
 * Holds the business rules of the sign-in settings. In plain words: a tenant administrator reads and changes how people sign in; an outside address must be secure and public; sign-in cannot be switched on half set; every change is recorded.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-IDN-01-identity-access-and-security-v0.1.md
 * @lld-file      docs/modules/IDN/lld/EPIC-IDN-01/LLD-EPIC-IDN-01-identity-access-and-security-v0.1.md
 * @pseudo-source docs/modules/IDN/lld/EPIC-IDN-01/pseudo-code/backend/libs/identity/src/services/security-settings.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-IDN01-008
 * @ac       AC-SEC-PADM-08-01 to AC-SEC-PADM-08-07, AC-SEC-TADM-08-01 to AC-SEC-TADM-08-07
 * @contract API-ACC-15, API-ACC-16, API-ACC-18
 * @subtask  ST-IDN01-008-BE-02
 */

import { SETTINGS_FIELD_RULES, addressProblem, consistencyProblems } from '../security-settings-rules';
import { MAX_NETWORKS, networkProblem, wouldBlockAddress } from './ip-allow-listing-network-controls.rules';
import type { SecuritySettings } from '../security-settings-rules';
import type { SecuritySettingsRepository } from '../repositories/security-settings';
import { RbacContext } from './rbac-context';
import type { Caller, RbacAuditPort, RbacIdempotencyPort, TenantStatusLookup } from './rbac-context';

type Body = { sso_method?: 'none' | 'oidc'; issuer?: string; audience?: string; jwks_uri?: string; access_token_minutes?: number; session_max_hours?: number; allowed_networks?: string[]; confirm_lockout?: boolean };

/**
 * SecuritySettingsService
 * Holds the business rules of the story.
 * In plain words: the sign-in settings of the caller's own tenant.
 *
 * @rtm      epic EPIC-IDN-01; stories US-IDN01-008; workflows W24, W25; frd FR-160; contracts API-ACC-15, API-ACC-16
 * @story    US-IDN01-008
 * @contract API-ACC-15, API-ACC-16
 * @ac       AC-SEC-PADM-08-01, AC-SEC-PADM-08-02, AC-SEC-PADM-08-03, AC-SEC-PADM-08-04, AC-SEC-PADM-08-05, AC-SEC-PADM-08-07
 * @owasp   A01 AC-SEC-PADM-08-01
 * @owasp   A01 AC-SEC-PADM-08-02
 * @owasp   A03 AC-SEC-PADM-08-03
 * @owasp   A09 AC-SEC-PADM-08-04
 * @owasp   A04 AC-SEC-PADM-08-05
 * @owasp   A10 AC-SEC-PADM-08-07
 */
export class SecuritySettingsService {
  private readonly ctx: RbacContext;
  constructor(private readonly repo: SecuritySettingsRepository, tenants: TenantStatusLookup, validator: ConstructorParameters<typeof RbacContext>[0], audit: RbacAuditPort, idempotency: RbacIdempotencyPort) {
    this.ctx = new RbacContext(validator, audit, idempotency, tenants);
  }

  /** API-ACC-15. The settings of the caller's own tenant (the defaults when none were saved). */
  async getSettings(caller: Caller): Promise<SecuritySettings> {
    const tenantId = await this.ctx.ownTenantId(caller, 'security_settings.read');
    return this.repo.read(tenantId);
  }

  /** API-ACC-16. Change the settings; only the fields sent change; the result must be complete. */
  async updateSettings(caller: Caller, input: unknown, key?: string, clientAddress?: string): Promise<SecuritySettings> {
    const tenantId = await this.ctx.ownTenantId(caller, 'security_settings.changed');
    const body = await this.ctx.checkBody<Body>(caller, 'security_settings.changed', tenantId, SETTINGS_FIELD_RULES, input, { allowed_networks: { item: networkProblem, min: 0, max: MAX_NETWORKS, optional: true } });
    if (Object.keys(body).filter((k) => k !== 'confirm_lockout').length === 0) await this.ctx.refuse(caller, 'security_settings.changed', tenantId, undefined, 'VALIDATION_FAILED', [{ field: '(body)', problem: 'holds no field to change' }]);
    const addresses = (['issuer', 'jwks_uri'] as const).flatMap((f) => { const p = body[f] === undefined ? undefined : addressProblem(body[f] as string); return p ? [{ field: f, problem: p }] : []; });
    if (addresses.length > 0) await this.ctx.refuse(caller, 'security_settings.changed', tenantId, undefined, 'VALIDATION_FAILED', addresses);
    return this.ctx.once(caller, 'settings', key, () => this.repo.inTransaction(async (tx) => {
      await this.ctx.requireOpenTenant(caller, 'security_settings.changed', tenantId);
      const before = await this.repo.read(tenantId, tx);
      const after: SecuritySettings = { ...before, ...(body.sso_method ? { ssoMethod: body.sso_method } : {}), ...(body.issuer ? { issuer: body.issuer } : {}), ...(body.audience ? { audience: body.audience } : {}),
        ...(body.jwks_uri ? { jwksUri: body.jwks_uri } : {}), ...(body.access_token_minutes ? { accessTokenMinutes: body.access_token_minutes } : {}), ...(body.session_max_hours ? { sessionMaxHours: body.session_max_hours } : {}), ...(body.allowed_networks ? { allowedNetworks: [...body.allowed_networks] } : {}) };
      const gaps = consistencyProblems(after);
      if (gaps.length > 0) await this.ctx.refuse(caller, 'security_settings.changed', tenantId, undefined, 'VALIDATION_FAILED', gaps);
      if (JSON.stringify(before) === JSON.stringify(after)) return before;
      if (body.allowed_networks && wouldBlockAddress(after.allowedNetworks, clientAddress) && body.confirm_lockout !== true) {
        await this.ctx.refuse(caller, 'security_settings.changed', tenantId, undefined, 'VALIDATION_FAILED', [{ field: 'allowed_networks', problem: 'would block your own current address; send confirm_lockout true to save anyway' }]);
      }
      const saved = await this.repo.save(tx, tenantId, after, caller.userId);
      await this.ctx.record(caller, 'security_settings.changed', tenantId, undefined, 'success', { fields: Object.keys(body).filter((k) => k !== 'confirm_lockout'), lockoutConfirmed: body.confirm_lockout === true, method: { old: before.ssoMethod, new: saved.ssoMethod } });
      return saved;
    }));
  }
}
