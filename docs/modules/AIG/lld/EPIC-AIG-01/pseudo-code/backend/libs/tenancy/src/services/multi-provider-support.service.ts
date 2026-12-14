/**
 * @file    multi-provider-support.service.ts
 * @module  EPIC-AIG-01 AI providers, routing, prompts, cost and quality
 *
 * @description
 * Holds the business rules of AI providers. In plain words: a platform administrator lists, registers, changes, removes and tests the AI providers the platform may use; a key goes to the key service and only its reference is kept; nothing shows a key.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-AIG-01-ai-gateway-and-prompts-v0.1.md
 * @lld-file      docs/modules/AIG/lld/EPIC-AIG-01/LLD-EPIC-AIG-01-ai-gateway-and-prompts-v0.1.md
 * @pseudo-source docs/modules/AIG/lld/EPIC-AIG-01/pseudo-code/backend/libs/tenancy/src/services/multi-provider-support.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-AIG01-004
 * @ac       AC-AIG-01, AC-AIG-02, AC-AIG-03, AC-SEC-PADM-10-01 to AC-SEC-PADM-10-05
 * @contract API-AIG-01, API-AIG-02, API-AIG-03, API-AIG-04, API-AIG-05
 * @subtask  ST-AIG01-004-BE-02
 */


import type { AuditEntryInput } from '@pdf/audit-analytics';
import type { FieldProblem, RequestValidator } from '@pdf/security';
import { DEFAULT_LIMIT, MAX_PROVIDERS, PROVIDER_FIELD_RULES, checkProviderBody, maskKeyRef } from '../ai-provider-rules';
import type { ProviderInput } from '../ai-provider-rules';
import type { AiProviderRecord, MultiProviderSupportRepository, ProviderHealth, ProviderTx } from '../repositories/multi-provider-support';
import { PLATFORM_ADMIN } from './tenant-onboarding.types';
import type { AuditPort, Caller, IdempotencyPort, KeyServicePort } from './tenant-onboarding.types';

/** The outside check of a provider: the AI gateway makes the real call; the platform API never calls a provider itself. */
export interface ProviderProbePort {
  probe(target: { adapter: string; kind: string; baseUrl?: string; keyRef?: string }): Promise<{ outcome: ProviderHealth }>;
}
export interface ProviderView {
  id: string; name: string; kind: string; adapter: string; baseUrl?: string; keyMasked?: string; hasKey: boolean; enabled: boolean;
  health?: string; healthCheckedAt?: Date; createdAt: Date; updatedAt: Date;
}
export interface ProviderTestResult { providerId: string; ok: boolean; health: ProviderHealth; checkedAt: Date; message: string }
const SCOPE = 'platform';

/**
 * MultiProviderSupportService
 * Holds the business rules of the story.
 * In plain words: only a platform administrator manages providers; every change is audited; a failed save leaves no new key behind;
 * a replaced or removed key is withdrawn after the change is saved; a provider that cannot be reached is reported, never explained with internal detail.
 *
 * @rtm      epic EPIC-AIG-01; stories US-AIG01-004; workflows W26, W27, W34; frd FR-167.1, FR-167.2, FR-167.3, FR-167.4; contracts API-AIG-01, API-AIG-02, API-AIG-03, API-AIG-04, API-AIG-05
 * @story    US-AIG01-004
 * @contract API-AIG-01, API-AIG-02, API-AIG-03, API-AIG-04, API-AIG-05
 * @ac       AC-AIG-01, AC-AIG-02, AC-AIG-03, AC-SEC-PADM-10-01, AC-SEC-PADM-10-02, AC-SEC-PADM-10-03, AC-SEC-PADM-10-04, AC-SEC-PADM-10-05
 * @owasp   A01 AC-SEC-PADM-10-01
 * @owasp   A03 AC-SEC-PADM-10-02
 * @owasp   A09 AC-SEC-PADM-10-03
 * @owasp   A10 AC-SEC-PADM-10-05
 */
export class MultiProviderSupportService {
  constructor(
    private readonly providers: MultiProviderSupportRepository,
    private readonly keyService: KeyServicePort,
    private readonly probe: ProviderProbePort,
    private readonly validator: RequestValidator,
    private readonly audit: AuditPort,
    private readonly idempotency: IdempotencyPort,
    private readonly now: () => Date = () => new Date(),
    private readonly probeTimeoutMs = 10_000,
  ) {}

  /**
   * List AI providers.
   * In plain words: a page of the providers, never with a key.
   *
   * @contract API-AIG-01
   * @ac       AC-AIG-01, AC-SEC-PADM-10-01
   */
  async listAiProviders(caller: Caller, query: unknown): Promise<{ items: ProviderView[]; nextCursor?: string }> {
    await this.onlyPlatformAdmin(caller);
    const q = await this.checked(caller, () => this.validator.validate(PROVIDER_FIELD_RULES.list, query) as { limit?: number; cursor?: string });
    const page = await this.providers.list({ limit: q.limit ?? DEFAULT_LIMIT, cursor: q.cursor });
    return { items: page.items.map(view), nextCursor: page.nextCursor };
  }

  /**
   * Register an AI provider.
   * In plain words: a new provider; its key goes to the key service and only the reference is saved.
   *
   * @contract API-AIG-02
   * @ac       AC-AIG-01, AC-AIG-03, AC-SEC-PADM-10-02, AC-SEC-PADM-10-03, AC-SEC-PADM-10-04, AC-SEC-PADM-10-05
   */
  async registerAiProvider(caller: Caller, input: unknown, key?: string): Promise<ProviderView> {
    await this.onlyPlatformAdmin(caller);
    const req = await this.checked(caller, () => checkProviderBody(this.validator, 'create', input));
    return this.once(caller, 'register', key, async () => {
      const keyRef = req.api_key ? (await this.keyService.store(SCOPE, 'provider', req.api_key)).keyRef : undefined;
      try {
        const saved = await this.providers.inTransaction(async (tx) => {
          if (await this.providers.nameTaken(req.name as string, undefined, tx)) await this.refuse(caller, undefined, 'PROVIDER_NAME_TAKEN');
          if ((await this.providers.count(tx)) >= MAX_PROVIDERS) await this.refuse(caller, undefined, 'PROVIDER_LIMIT_REACHED');
          const made = await this.providers.create(tx, { name: req.name as string, kind: req.kind as 'cloud' | 'local', adapter: req.adapter as 'openai', baseUrl: req.base_url, keyRef, enabled: req.enabled ?? true, actorId: caller.userId });
          await this.record(caller, 'ai_provider.registered', made.id, 'success', { name: made.name, kind: made.kind, adapter: made.adapter, key: maskKeyRef(keyRef) });
          return made;
        });
        return view(saved);
      } catch (e) {
        if (keyRef) await this.keyService.withdraw(keyRef).catch(() => undefined);
        throw e;
      }
    });
  }

  /**
   * Change an AI provider.
   * In plain words: rename, change the address, replace the key or switch it on or off; the kind and the connector never change.
   *
   * @contract API-AIG-03
   * @ac       AC-AIG-03, AC-SEC-PADM-10-02, AC-SEC-PADM-10-03, AC-SEC-PADM-10-04, AC-SEC-PADM-10-05
   */
  async updateAiProvider(caller: Caller, params: unknown, input: unknown, key?: string): Promise<ProviderView> {
    await this.onlyPlatformAdmin(caller);
    const id = await this.providerId(caller, params);
    const current = await this.providers.find(id);
    if (!current) await this.refuse(caller, id, 'PROVIDER_NOT_FOUND');
    const req = await this.checked(caller, () => checkProviderBody(this.validator, 'update', input, (current as AiProviderRecord).kind));
    return this.once(caller, `change:${id}`, key, async () => {
      const newRef = req.api_key ? (await this.keyService.store(SCOPE, 'provider', req.api_key)).keyRef : undefined;
      try {
        const done = await this.providers.inTransaction(async (tx) => {
          const old = await this.providers.find(id, tx);
          if (!old) await this.refuse(caller, id, 'PROVIDER_NOT_FOUND');
          if (req.name && (await this.providers.nameTaken(req.name, id, tx))) await this.refuse(caller, id, 'PROVIDER_NAME_TAKEN');
          const saved = await this.providers.update(tx, id, { name: req.name, baseUrl: req.base_url, keyRef: newRef, enabled: req.enabled, actorId: caller.userId });
          await this.record(caller, 'ai_provider.changed', id, 'success', { fields: Object.keys(req).map((f) => (f === 'api_key' ? 'api_key (replaced)' : f)) });
          return { saved, retire: newRef ? (old as AiProviderRecord).keyRef : undefined };
        });
        if (done.retire) await this.keyService.withdraw(done.retire).catch(() => undefined);
        return view(done.saved);
      } catch (e) {
        if (newRef) await this.keyService.withdraw(newRef).catch(() => undefined);
        throw e;
      }
    });
  }

  /**
   * Remove an AI provider.
   * In plain words: the record goes, then its key is withdrawn from the key service.
   *
   * @contract API-AIG-04
   * @ac       AC-SEC-PADM-10-02, AC-SEC-PADM-10-03
   */
  async deleteAiProvider(caller: Caller, params: unknown, key?: string): Promise<void> {
    await this.onlyPlatformAdmin(caller);
    const id = await this.providerId(caller, params);
    await this.once(caller, `remove:${id}`, key, async () => {
      const retire = await this.providers.inTransaction(async (tx) => {
        const old = await this.providers.find(id, tx);
        if (!old) await this.refuse(caller, id, 'PROVIDER_NOT_FOUND');
        await this.providers.remove(tx, id);
        await this.record(caller, 'ai_provider.removed', id, 'success', { name: (old as AiProviderRecord).name });
        return (old as AiProviderRecord).keyRef;
      });
      if (retire) await this.keyService.withdraw(retire).catch(() => undefined);
    });
  }

  /**
   * Test an AI provider.
   * In plain words: ask the AI gateway to reach the provider within a time limit; the answer says whether it did, without internal detail.
   *
   * @contract API-AIG-05
   * @ac       AC-AIG-02, AC-SEC-PADM-10-03, AC-SEC-PADM-10-05
   */
  async testAiProvider(caller: Caller, params: unknown, key?: string): Promise<ProviderTestResult> {
    await this.onlyPlatformAdmin(caller);
    const id = await this.providerId(caller, params);
    const current = await this.providers.find(id);
    if (!current) await this.refuse(caller, id, 'PROVIDER_NOT_FOUND');
    return this.once(caller, `test:${id}`, key, async () => {
      const p = current as AiProviderRecord;
      const outcome = await this.withinTime(this.probe.probe({ adapter: p.adapter, kind: p.kind, baseUrl: p.baseUrl, keyRef: p.keyRef }).then((r) => r.outcome, () => 'unreachable' as ProviderHealth));
      const at = this.now();
      await this.providers.setHealth(id, outcome, at);
      await this.record(caller, 'ai_provider.tested', id, outcome === 'ok' ? 'success' : 'refused', { outcome });
      return { providerId: id, ok: outcome === 'ok', health: outcome, checkedAt: at, message: MESSAGES[outcome] };
    });
  }

  private withinTime(work: Promise<ProviderHealth>): Promise<ProviderHealth> {
    return Promise.race([work, new Promise<ProviderHealth>((resolve) => setTimeout(() => resolve('unreachable'), this.probeTimeoutMs).unref())]);
  }

  private async providerId(caller: Caller, params: unknown): Promise<string> {
    return this.checked(caller, () => (this.validator.validate(PROVIDER_FIELD_RULES.id, params) as { provider_id: string }).provider_id);
  }

  private async onlyPlatformAdmin(caller: Caller): Promise<void> {
    if (caller.role !== PLATFORM_ADMIN) await this.refuse(caller, undefined, 'FORBIDDEN');
  }

  private async refuse(caller: Caller, targetId: string | undefined, code: string): Promise<never> {
    await this.record(caller, 'ai_provider.refused', targetId, 'refused', { code });
    throw new Error(code);
  }

  /** Run the field checks; on a refusal write a "refused" audit entry (field names only, never values) and pass the error on. */
  private async checked<T>(caller: Caller, check: () => T): Promise<T> {
    try {
      return check();
    } catch (e) {
      const fields = (e as { fields?: FieldProblem[] }).fields;
      await this.record(caller, 'ai_provider.refused', undefined, 'refused', { code: (e as Error).message, fields: fields?.map((f) => f.field) });
      throw e;
    }
  }

  private once<T>(caller: Caller, what: string, key: string | undefined, run: () => Promise<T>): Promise<T> {
    return key ? this.idempotency.intercept(caller.tenantId, `${caller.userId}:providers:${what}:${key}`, run) : run();
  }

  private record(caller: Caller, action: string, targetId: string | undefined, result: AuditEntryInput['result'], detail: Record<string, unknown>): Promise<void> {
    return this.audit.write({ actorId: caller.userId, action, tenantId: caller.tenantId, targetId, result, detail });
  }
}

const MESSAGES: Record<ProviderHealth, string> = {
  ok: 'The provider answered.',
  unreachable: 'The platform could not reach the provider. Check the address and the key, then try again.',
  refused: 'The provider refused the key. Replace the key and try again.',
};

function view(r: AiProviderRecord): ProviderView {
  return { id: r.id, name: r.name, kind: r.kind, adapter: r.adapter, baseUrl: r.baseUrl, keyMasked: maskKeyRef(r.keyRef), hasKey: r.keyRef !== undefined, enabled: r.enabled, health: r.health, healthCheckedAt: r.healthCheckedAt, createdAt: r.createdAt, updatedAt: r.updatedAt };
}
export type { ProviderInput, ProviderTx };
