/**
 * @file    model-routing-fallback.service.ts
 * @module  EPIC-AIG-01 AI providers, routing, prompts, cost and quality
 *
 * @description
 * Holds the business rules of model routing. In plain words: the platform administrator sets which providers answer each task and cost tier, in order, with a time limit; a tenant administrator forbids providers for its own tenant; both read what applies.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-AIG-01-ai-gateway-and-prompts-v0.1.md
 * @lld-file      docs/modules/AIG/lld/EPIC-AIG-01/LLD-EPIC-AIG-01-ai-gateway-and-prompts-v0.1.md
 * @pseudo-source docs/modules/AIG/lld/EPIC-AIG-01/pseudo-code/backend/libs/tenancy/src/services/model-routing-fallback.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-AIG01-006
 * @ac       AC-AIG-06, AC-AIG-07, AC-SEC-AIG-01, AC-SEC-AIG-02, AC-SEC-AIG-03, AC-SEC-AIG-04
 * @contract API-AIG-06, API-AIG-07
 * @subtask  ST-AIG01-006-BE-02
 */


import type { AuditEntryInput } from '@pdf/audit-analytics';
import type { FieldProblem, RequestValidator } from '@pdf/security';
import { DEFAULT_TIMEOUT_SECONDS, checkPlatformRouting, checkTenantRouting } from '../ai-routing-rules';
import type { RoutingRule } from '../ai-routing-rules';
import { OnPremisePrivateModelsPolicy } from '../policies/on-premise-private-models.policy';
import type { MultiProviderSupportRepository } from '../repositories/multi-provider-support';
import type { ModelRoutingFallbackRepository } from '../repositories/model-routing-fallback';
import { PLATFORM_ADMIN } from './tenant-onboarding.types';
import type { AuditPort, Caller, IdempotencyPort } from './tenant-onboarding.types';

const TENANT_ADMIN = 'A4';
const CLOSED = new Set(['deleting', 'removed']);
export interface RoutingStepView { providerId: string; model?: string; usable?: boolean }
export interface RoutingRuleView { task: string; costTier: string; chain: RoutingStepView[] }
export interface RoutingView {
  scope: 'platform' | 'tenant'; rules: RoutingRuleView[]; timeoutSeconds: number; forbiddenProviderIds: string[];
  privateModelsOnly?: boolean; uncovered?: { task: string; costTier: string }[]; updatedAt?: Date;
}
export interface TenantFlags { privateOnly(tenantId: string): Promise<boolean>; statusOf(tenantId: string): Promise<string | undefined> }

/**
 * ModelRoutingFallbackService
 * Holds the business rules of the story.
 * In plain words: the platform administrator owns the rules; a tenant administrator owns only the list of providers it forbids; every
 * provider named must exist; a list replaces the old one in one write; every change is audited.
 *
 * @rtm      epic EPIC-AIG-01; stories US-AIG01-006; workflows W26, W27, W34; frd FR-169; contracts API-AIG-06, API-AIG-07
 * @story    US-AIG01-006
 * @contract API-AIG-06, API-AIG-07
 * @ac       AC-AIG-06, AC-AIG-07, AC-SEC-AIG-01, AC-SEC-AIG-02, AC-SEC-AIG-04
 * @owasp   A01 AC-SEC-AIG-01
 * @owasp   A03 AC-SEC-AIG-02
 * @owasp   A09 AC-SEC-AIG-04
 */
export class ModelRoutingFallbackService {
  private readonly policy = new OnPremisePrivateModelsPolicy();
  constructor(
    private readonly routing: ModelRoutingFallbackRepository,
    private readonly providers: MultiProviderSupportRepository,
    private readonly tenants: TenantFlags,
    private readonly validator: RequestValidator,
    private readonly audit: AuditPort,
    private readonly idempotency: IdempotencyPort,
  ) {}

  /**
   * Read model routing and fall-back.
   * In plain words: a platform administrator sees the rules and the time limit; a tenant administrator sees the same rules marked with what it may use.
   *
   * @contract API-AIG-06
   * @ac       AC-AIG-07, AC-SEC-AIG-01
   */
  async getAiRouting(caller: Caller): Promise<RoutingView> {
    this.known(caller);
    const platform = await this.routing.find('platform');
    const rules = platform?.rules ?? [];
    const timeoutSeconds = platform?.timeoutSeconds ?? DEFAULT_TIMEOUT_SECONDS;
    if (caller.role === PLATFORM_ADMIN) return { scope: 'platform', rules: rules.map((r) => ({ task: r.task, costTier: r.costTier, chain: r.chain })), timeoutSeconds, forbiddenProviderIds: [], updatedAt: platform?.updatedAt };
    const own = await this.routing.find(caller.tenantId);
    const forbidden = new Set(own?.forbiddenProviderIds ?? []);
    const privateOnly = await this.tenants.privateOnly(caller.tenantId);
    const view: RoutingRuleView[] = [];
    for (const r of rules) {
      const chain: RoutingStepView[] = [];
      for (const s of r.chain) {
        const p = await this.providers.find(s.providerId);
        chain.push({ providerId: s.providerId, model: s.model, usable: p !== undefined && !forbidden.has(s.providerId) && this.policy.decide(privateOnly, p).allowed });
      }
      view.push({ task: r.task, costTier: r.costTier, chain });
    }
    return { scope: 'tenant', rules: view, timeoutSeconds, forbiddenProviderIds: [...forbidden], privateModelsOnly: privateOnly,
      uncovered: view.filter((r) => !r.chain.some((s) => s.usable)).map((r) => ({ task: r.task, costTier: r.costTier })), updatedAt: own?.updatedAt };
  }

  /**
   * Change model routing and fall-back.
   * In plain words: a platform administrator replaces the rules and the time limit; a tenant administrator replaces its list of forbidden providers.
   *
   * @contract API-AIG-07
   * @ac       AC-AIG-06, AC-AIG-07, AC-SEC-AIG-02, AC-SEC-AIG-04
   */
  async setAiRouting(caller: Caller, input: unknown, key?: string): Promise<RoutingView> {
    this.known(caller);
    if (caller.role === TENANT_ADMIN && CLOSED.has((await this.tenants.statusOf(caller.tenantId)) ?? 'removed')) await this.refuse(caller, 'TRANSITION_REFUSED');
    return this.once(caller, key, async () => {
      if (caller.role === PLATFORM_ADMIN) {
        const req = await this.checked(caller, () => checkPlatformRouting(this.validator, input));
        await this.checked(caller, async () => this.knownProviders((req.rules ?? []).flatMap((r, i) => r.chain.map((s, j) => ({ id: s.providerId, field: `rules[${i}].chain[${j}].provider_id` })))));
        await this.routing.inTransaction(async (tx) => {
          await this.routing.save(tx, { scopeKey: 'platform', rules: req.rules, timeoutSeconds: req.timeoutSeconds, actorId: caller.userId });
          await this.record(caller, { scope: 'platform', rules: req.rules?.length, timeout_seconds: req.timeoutSeconds });
        });
      } else {
        const list = await this.checked(caller, () => checkTenantRouting(this.validator, input));
        await this.checked(caller, async () => this.knownProviders(list.map((id) => ({ id, field: 'forbidden_provider_ids' }))));
        await this.routing.inTransaction(async (tx) => {
          await this.routing.save(tx, { scopeKey: caller.tenantId, tenantId: caller.tenantId, forbiddenProviderIds: list, actorId: caller.userId });
          await this.record(caller, { scope: 'tenant', forbidden: list.length });
        });
      }
      return this.getAiRouting(caller);
    });
  }

  private async knownProviders(items: { id: string; field: string }[]): Promise<void> {
    const problems: FieldProblem[] = [];
    const cache = new Map<string, boolean>();
    for (const { id, field } of items) {
      if (!cache.has(id)) cache.set(id, (await this.providers.find(id)) !== undefined);
      if (!cache.get(id)) problems.push({ field, problem: 'is not a known provider' });
    }
    if (problems.length) throw Object.assign(new Error('VALIDATION_FAILED'), { fields: problems });
  }

  private known(caller: Caller): void {
    if (caller.role !== PLATFORM_ADMIN && caller.role !== TENANT_ADMIN) throw new Error('FORBIDDEN');
  }

  private async refuse(caller: Caller, code: string): Promise<never> {
    await this.audit.write({ actorId: caller.userId, action: 'ai_routing.refused', tenantId: caller.tenantId, result: 'refused', detail: { code } });
    throw new Error(code);
  }

  /** Run the field checks; on a refusal write a "refused" audit entry (field names only, never values) and pass the error on. */
  private async checked<T>(caller: Caller, check: () => T | Promise<T>): Promise<T> {
    try {
      return await check();
    } catch (e) {
      const fields = (e as { fields?: FieldProblem[] }).fields;
      await this.audit.write({ actorId: caller.userId, action: 'ai_routing.refused', tenantId: caller.tenantId, result: 'refused', detail: { code: (e as Error).message, fields: fields?.map((f) => f.field) } });
      throw e;
    }
  }

  private once<T>(caller: Caller, key: string | undefined, run: () => Promise<T>): Promise<T> {
    return key ? this.idempotency.intercept(caller.tenantId, `${caller.userId}:routing:${key}`, run) : run();
  }

  private record(caller: Caller, detail: Record<string, unknown>): Promise<void> {
    const entry: AuditEntryInput = { actorId: caller.userId, action: 'ai_routing.changed', tenantId: caller.tenantId, result: 'success', detail };
    return this.audit.write(entry);
  }
}
export type { RoutingRule };
