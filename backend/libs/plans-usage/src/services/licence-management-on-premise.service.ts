/**
 * @file    licence-management-on-premise.service.ts
 * @module  EPIC-USG-01 Usage metering, plans, quotas and billing export
 *
 * @description
 * Holds the business rules of licences. In plain words: a platform administrator lists licences and activates or replaces one with a signed key; the key is checked on the installation with no connection to the internet and is never stored or shown; administrators are warned before a licence expires and an expired licence leaves the installation read-only.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-USG-01-usage-quotas-and-billing-v0.1.md
 * @lld-file      docs/modules/USG/lld/EPIC-USG-01/LLD-EPIC-USG-01-usage-quotas-and-billing-v0.1.md
 * @pseudo-source docs/modules/USG/lld/EPIC-USG-01/pseudo-code/backend/libs/plans-usage/src/services/licence-management-on-premise.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-USG01-008
 * @ac       AC-USG-08, AC-USG-09, AC-USG-10, AC-SEC-USG-01, AC-SEC-USG-02, AC-SEC-USG-03, AC-SEC-USG-04
 * @contract API-USG-09, API-USG-10
 * @subtask  ST-USG01-008-BE-02
 */


import type { FieldProblem, RequestValidator } from '@pdf/security';
import type { AuditPort, Caller, IdempotencyPort } from '@pdf/tenancy';
import { DEFAULT_LICENCE_PAGE, LICENCE_RULES, checkKey, daysLeft, digestOf, modeOf, stateOf } from '../licence-rules';
import type { LicenceMode, LicenceState } from '../licence-rules';
import type { Limits } from '../plan-rules';
import type { LicenceManagementRepository, LicenceRecord } from '../repositories/licence-management-on-premise';

export interface LicenceView { id: string; customer: string; features: string[]; limits: Limits; issuedAt: Date; expiresAt: Date; activatedAt: Date; version: number; state: LicenceState; daysLeft: number; message?: string }
export interface LicenceModeView { mode: LicenceMode; message: string; expiresAt?: Date }
/** Where an expiry warning goes (mail to the administrators). Until the notification channel is built, a stand-in does nothing. */
export interface LicenceAlertPort { warn(licences: { id: string; state: LicenceState; daysLeft: number }[]): Promise<void> }

/**
 * LicenceManagementOnPremiseService
 * Holds the business rules of the story.
 * In plain words: only the platform administrator reads or changes licences; a key must carry the signature of the solution provider and must not be past its date;
 * the same key cannot sit under two records; replacing a licence keeps its record and raises its version; after the last date the installation reads only.
 *
 * @rtm      epic EPIC-USG-01; stories US-USG01-008; workflows W29, W30; frd FR-185; contracts API-USG-09, API-USG-10
 * @story    US-USG01-008
 * @contract API-USG-09, API-USG-10
 * @ac       AC-USG-08, AC-USG-09, AC-USG-10, AC-SEC-USG-01, AC-SEC-USG-02, AC-SEC-USG-03, AC-SEC-USG-04
 * @owasp   A01 AC-SEC-USG-01
 * @owasp   A03 AC-SEC-USG-02
 * @owasp   A04 AC-SEC-USG-03
 * @owasp   A09 AC-SEC-USG-04
 */
export class LicenceManagementOnPremiseService {
  constructor(
    private readonly repo: LicenceManagementRepository,
    /** The public key of the solution provider, kept on the installation. Without it no key can be checked. */
    private readonly publicKey: string | undefined,
    private readonly validator: RequestValidator,
    private readonly audit: AuditPort,
    private readonly idempotency: IdempotencyPort,
    private readonly alerts: LicenceAlertPort,
    private readonly clock: () => Date = () => new Date(),
  ) {}

  /**
   * List licences.
   * In plain words: each with what it allows, its last date, its state and the days left; an expired licence says that the installation reads only.
   *
   * @contract API-USG-09
   * @ac       AC-USG-08, AC-USG-09, AC-SEC-USG-01
   */
  async listLicences(caller: Caller, query: unknown): Promise<{ items: LicenceView[]; nextCursor?: string }> {
    if (caller.role !== 'A3') await this.refuse(caller, 'FORBIDDEN');
    const q = await this.checked(caller, () => this.validator.validate(LICENCE_RULES.list, query) as { limit?: number; cursor?: string });
    const page = await this.repo.list({ limit: q.limit ?? DEFAULT_LICENCE_PAGE, cursor: q.cursor });
    const now = this.clock();
    return { items: page.items.map((l) => this.view(l, now)), nextCursor: page.nextCursor };
  }

  /**
   * Activate or replace a licence.
   * In plain words: the key is checked for its signature and its date; the record for this identifier is created or replaced; a repeat with the same key has no second effect.
   *
   * @contract API-USG-10
   * @ac       AC-USG-08, AC-USG-10, AC-SEC-USG-02, AC-SEC-USG-04
   */
  async activateLicence(caller: Caller, params: unknown, input: unknown, key?: string): Promise<LicenceView> {
    if (caller.role !== 'A3') await this.refuse(caller, 'FORBIDDEN');
    const id = await this.checked(caller, () => (this.validator.validate(LICENCE_RULES.id, params) as { licence_id: string }).licence_id);
    const body = await this.checked(caller, () => this.validator.validate(LICENCE_RULES.activate, input) as { licence_key: string });
    return this.once(caller, `activate:${id}`, key, async () => {
      const check = checkKey(body.licence_key, this.publicKey);
      if (!check.ok) return this.refuse(caller, check.reason === 'unavailable' ? 'LICENCE_UNAVAILABLE' : 'LICENCE_INVALID', id);
      const now = this.clock();
      if (stateOf(check.payload.expiresAt, now) === 'expired') return this.refuse(caller, 'LICENCE_EXPIRED', id);
      const keyDigest = digestOf(body.licence_key);
      const saved = await this.repo.inTransaction(async (tx) => {
        if (await this.repo.digestUsedElsewhere(keyDigest, id, tx)) await this.refuse(caller, 'LICENCE_IN_USE', id);
        const replaced = (await this.repo.find(id, tx)) !== undefined;
        const done = await this.repo.save(tx, { id, keyDigest, customer: check.payload.customer, features: check.payload.features, limits: check.payload.limits, issuedAt: check.payload.issuedAt, expiresAt: check.payload.expiresAt, actorId: caller.userId });
        await this.audit.write({ actorId: caller.userId, action: 'licence.activated', tenantId: caller.tenantId, result: 'success', detail: { licence_id: id, replaced, expires_at: done.expiresAt.toISOString(), version: done.version } });
        return done;
      });
      return this.view(saved, now);
    });
  }

  /**
   * What the installation does now (called by the intake of documents and by the console).
   * In plain words: normal, warning (a last date is near), or read only after the last date; no licence at all is "none" (a cloud installation has none).
   *
   * @contract API-USG-09
   * @ac       AC-USG-10
   */
  async currentMode(): Promise<LicenceModeView> {
    return modeOf((await this.repo.all()).map((l) => l.expiresAt), this.clock());
  }

  /**
   * Warn about licences that are near their date or past it (called by a scheduled job).
   * In plain words: the warning is sent and one audit entry names the licences, never the keys.
   *
   * @contract API-USG-09
   * @ac       AC-USG-09
   */
  async checkExpiry(): Promise<{ id: string; state: LicenceState; daysLeft: number }[]> {
    const now = this.clock();
    const due = (await this.repo.all()).map((l) => ({ id: l.id, state: stateOf(l.expiresAt, now), daysLeft: daysLeft(l.expiresAt, now) })).filter((l) => l.state !== 'valid');
    if (due.length > 0) {
      await this.alerts.warn(due).catch(() => undefined);
      await this.audit.write({ actorId: 'system', action: 'licence.expiry_warned', tenantId: 'platform', result: 'success', detail: { licences: due.map((d) => ({ licence_id: d.id, state: d.state })) } });
    }
    return due;
  }

  private view(l: LicenceRecord, now: Date): LicenceView {
    const state = stateOf(l.expiresAt, now);
    const message = state === 'expired' ? 'Expired. Existing documents can still be read; new work is not accepted until a new licence is activated.' : state === 'expiring' ? `Expires in ${daysLeft(l.expiresAt, now)} days.` : undefined;
    return { id: l.id, customer: l.customer, features: l.features, limits: l.limits, issuedAt: l.issuedAt, expiresAt: l.expiresAt, activatedAt: l.activatedAt, version: l.version, state, daysLeft: daysLeft(l.expiresAt, now), message };
  }

  private async refuse(caller: Caller, code: string, id?: string): Promise<never> {
    await this.audit.write({ actorId: caller.userId, action: 'licence.refused', tenantId: caller.tenantId, result: 'refused', detail: { code, ...(id ? { licence_id: id } : {}) } });
    throw new Error(code);
  }

  /** Run the field checks; on a refusal write a "refused" audit entry (field names only, never values: the key is never written) and pass the error on. */
  private async checked<T>(caller: Caller, check: () => T | Promise<T>): Promise<T> {
    try {
      return await check();
    } catch (e) {
      const fields = (e as { fields?: FieldProblem[] }).fields;
      await this.audit.write({ actorId: caller.userId, action: 'licence.refused', tenantId: caller.tenantId, result: 'refused', detail: { code: (e as Error).message, fields: fields?.map((f) => f.field) } });
      throw e;
    }
  }

  private once<T>(caller: Caller, scope: string, key: string | undefined, run: () => Promise<T>): Promise<T> {
    return key ? this.idempotency.intercept(caller.tenantId, `${caller.userId}:${scope}:${key}`, run) : run();
  }
}
