/**
 * @file    bring-your-own-keys-models.service.ts
 * @module  EPIC-TEN-01 Tenant management, isolation and regions
 *
 * @description
 * Holds the business rules of tenant-held keys. In plain words: a platform administrator sets, replaces or withdraws a key a tenant
 * supplied (a data-encryption key or an AI provider key); the key goes to the key service, only a reference is kept, and the key
 * never appears in an answer, an audit entry or an error.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-TEN-01-tenant-management-v0.1.md
 * @lld-file      docs/modules/TEN/lld/EPIC-TEN-01/LLD-EPIC-TEN-01-tenant-management-v0.1.md
 * @pseudo-source docs/modules/TEN/lld/EPIC-TEN-01/pseudo-code/backend/libs/tenancy/src/services/bring-your-own-keys-models.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story   US-TEN01-009
 * @subtask ST-TEN01-009-BE-02
 */
import type { AuditEntryInput } from '@pdf/audit-analytics';
import type { FieldProblem, RequestValidator } from '@pdf/security';
import { KEY_FIELD_RULES, checkKeyRequest, maskRef, withdrawalImpact } from '../key-rules';
import type { KeyPurpose } from '../key-rules';
import type { TenantKeysRepository } from '../repositories/bring-your-own-keys-models';
import type { TenantOnboardingRepository } from '../repositories/tenant-onboarding';
import { PLATFORM_ADMIN } from './tenant-onboarding.types';
import type { AuditPort, Caller, IdempotencyPort, KeyServicePort } from './tenant-onboarding.types';

export interface KeyView {
  purpose: KeyPurpose;
  provider?: string;
  origin: 'customer' | 'platform';
  keyRefMasked?: string;
  status: 'set' | 'rotated' | 'withdrawn';
  rotatedAt?: Date;
  impact?: string;
}
const CLOSED = new Set(['deleting', 'removed']);

/**
 * BringYourOwnKeysModelsService
 * Holds the business rules of the story.
 * In plain words: the key is checked for form, stored in the key service, and only its reference is saved; a replaced or withdrawn
 * key is removed from the key service after the change is safely saved; a failed save removes the new key again.
 *
 * @rtm      epic EPIC-TEN-01; stories US-TEN01-009; workflows W22, W23; frd FR-157.1, FR-157.2, FR-157.3, FR-157.4; contracts API-TEN-13
 * @story    US-TEN01-009
 * @contract API-TEN-13
 * @ac       AC-TEN-15, AC-TEN-16, AC-SEC-TEN-01, AC-SEC-TEN-02, AC-SEC-TEN-04
 * @owasp   A01 AC-SEC-TEN-01
 * @owasp   A03 AC-SEC-TEN-02
 * @owasp   A09 AC-SEC-TEN-04
 */
export class BringYourOwnKeysModelsService {
  constructor(
    private readonly tenants: TenantOnboardingRepository,
    private readonly keys: TenantKeysRepository,
    private readonly keyService: KeyServicePort,
    private readonly validator: RequestValidator,
    private readonly audit: AuditPort,
    private readonly idempotency: IdempotencyPort,
  ) {}

  /**
   * Set tenant keys.
   * In plain words: set, replace or withdraw one tenant-held key of the tenant named in the path.
   *
   * @contract API-TEN-13
   * @ac       AC-TEN-15, AC-TEN-16, AC-SEC-TEN-02, AC-SEC-TEN-04
   * @param   caller - the session of the platform administrator
   * @param   params - the path with tenant_id
   * @param   input - purpose, action, provider (provider keys) and key (when setting)
   * @param   key - the idempotency key, when sent
   * @returns the key in masked form, or the withdrawal with what becomes unavailable; throws FORBIDDEN, NOT_FOUND, KEY_NOT_FOUND, VALIDATION_FAILED, TRANSITION_REFUSED
   */
  async setTenantKeys(caller: Caller, params: unknown, input: unknown, key?: string): Promise<KeyView> {
    if (caller.role !== PLATFORM_ADMIN) await this.refuse(caller, caller.tenantId, undefined, 'FORBIDDEN');
    const { id, req } = await this.checked(caller, () => ({
      id: (this.validator.validate(KEY_FIELD_RULES.idOnly, params) as { tenant_id: string }).tenant_id,
      req: checkKeyRequest(this.validator, input),
    }));
    const done = await this.once(caller, id, req.purpose, key, () => this.tenants.inTransaction(async (tx) => {
      const tenant = await this.tenants.find(id, tx);
      if (!tenant) throw new Error('NOT_FOUND');
      if (CLOSED.has(tenant.status)) await this.refuse(caller, id, id, 'TRANSITION_REFUSED');
      const current = await this.keys.find(id, req.purpose, req.provider, tx);
      if (req.action === 'withdraw') return this.withdraw(caller, id, req.purpose, req.provider, current, tx);
      const { keyRef } = await this.keyService.store(id, req.purpose, req.key as string);
      try {
        const saved = await this.keys.save(tx, { tenantId: id, purpose: req.purpose, provider: req.provider, keyRef, rotated: current !== undefined, actorId: caller.userId });
        await this.record(caller, id, id, 'success', { purpose: req.purpose, provider: req.provider, change: current ? 'rotated' : 'set', keyRef: maskRef(keyRef) });
        const view: KeyView = { purpose: req.purpose, provider: req.provider, origin: 'customer', keyRefMasked: maskRef(keyRef), status: current ? 'rotated' : 'set', rotatedAt: saved.rotatedAt };
        return { view, retire: current?.keyRef };
      } catch (e) {
        await this.keyService.withdraw(keyRef).catch(() => undefined);
        throw e;
      }
    }));
    if (done.retire) await this.keyService.withdraw(done.retire).catch(() => undefined);
    return done.view;
  }

  private async withdraw(caller: Caller, id: string, purpose: KeyPurpose, provider: string | undefined, current: { keyRef: string } | undefined, tx: Parameters<TenantKeysRepository['remove']>[0]): Promise<{ view: KeyView; retire?: string }> {
    if (!current) await this.refuse(caller, id, id, 'KEY_NOT_FOUND');
    await this.keys.remove(tx, id, purpose, provider);
    await this.record(caller, id, id, 'success', { purpose, provider, change: 'withdrawn', keyRef: maskRef((current as { keyRef: string }).keyRef) });
    return { view: { purpose, provider, origin: 'platform', status: 'withdrawn', impact: withdrawalImpact(purpose, provider) }, retire: (current as { keyRef: string }).keyRef };
  }

  private async refuse(caller: Caller, tenantId: string, targetId: string | undefined, code: string): Promise<never> {
    await this.record(caller, tenantId, targetId, 'refused', { code });
    throw new Error(code);
  }

  /** Run the field checks; on a refusal write a "refused" audit entry (field names only, never values) and pass the error on. */
  private async checked<T>(caller: Caller, check: () => T): Promise<T> {
    try {
      return check();
    } catch (e) {
      const fields = (e as { fields?: FieldProblem[] }).fields;
      await this.record(caller, caller.tenantId, undefined, 'refused', { code: (e as Error).message, fields: fields?.map((f) => f.field) });
      throw e;
    }
  }

  private once<T>(caller: Caller, id: string, purpose: string, key: string | undefined, run: () => Promise<T>): Promise<T> {
    return key ? this.idempotency.intercept(caller.tenantId, `${caller.userId}:keys:${id}:${purpose}:${key}`, run) : run();
  }

  private record(caller: Caller, tenantId: string, targetId: string | undefined, result: AuditEntryInput['result'], detail: Record<string, unknown>): Promise<void> {
    return this.audit.write({ actorId: caller.userId, action: 'tenant.key_changed', tenantId, targetId, result, detail });
  }
}
