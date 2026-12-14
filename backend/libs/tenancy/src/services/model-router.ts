/**
 * @file    model-router.ts
 * @module  EPIC-AIG-01 AI providers, routing, prompts, cost and quality
 *
 * @description
 * The model router. In plain words: for one request it lists the providers that may answer, in order, tries them within the time limit, moves to the next when one fails or is too slow, and records which one answered.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-AIG01-006
 * @ac       AC-AIG-04, AC-AIG-06, AC-AIG-07
 * @contract none
 * @subtask  ST-AIG01-006-BE-05
 */


import { DEFAULT_TIMEOUT_SECONDS } from '../ai-routing-rules';
import type { ChainStep, CostTier, RoutingTask } from '../ai-routing-rules';
import type { MultiProviderSupportRepository } from '../repositories/multi-provider-support';
import type { ModelRoutingFallbackRepository } from '../repositories/model-routing-fallback';
import type { OnPremisePrivateModelsRules } from './on-premise-private-models.rules';
import type { AuditPort } from './tenant-onboarding.types';

export interface RoutedRequest { requestId: string; task: RoutingTask; costTier: CostTier }
export interface Attempt { providerId: string; model?: string; outcome: 'answered' | 'failed' | 'too_slow' }
export interface Routed<T> { result: T; answered: { providerId: string; model?: string }; attempts: Attempt[] }

/**
 * ModelRouter
 * In plain words: the gateway asks here before and during a model call. A provider the tenant forbids, a disabled one, and (for a tenant set to
 * private models only) every cloud one are skipped without any call; the rest are tried in order; the answer says who answered.
 * Library only: the AI gateway service calls it.
 *
 * @story    US-AIG01-006
 * @contract none
 * @ac       AC-AIG-04, AC-AIG-06, AC-AIG-07
 */
export class ModelRouter {
  constructor(
    private readonly routing: ModelRoutingFallbackRepository,
    private readonly providers: MultiProviderSupportRepository,
    private readonly private_: OnPremisePrivateModelsRules,
    private readonly audit: AuditPort,
  ) {}

  /** The providers that may answer this request, in order. Throws ROUTE_NOT_FOUND (no rule) or NO_PROVIDER_AVAILABLE (none left). */
  async resolve(tenantId: string, req: Pick<RoutedRequest, 'task' | 'costTier'>): Promise<{ steps: ChainStep[]; timeoutSeconds: number }> {
    const platform = await this.routing.find('platform');
    const rule = platform?.rules.find((r) => r.task === req.task && r.costTier === req.costTier);
    if (!rule) throw new Error('ROUTE_NOT_FOUND');
    const forbidden = new Set((await this.routing.find(tenantId))?.forbiddenProviderIds ?? []);
    const steps: ChainStep[] = [];
    for (const s of rule.chain) {
      const p = await this.providers.find(s.providerId);
      if (!p || !p.enabled || forbidden.has(p.id)) continue;
      try { await this.private_.checkFR168_3(tenantId, p); } catch { continue; }
      steps.push(s);
    }
    if (steps.length === 0) throw new Error('NO_PROVIDER_AVAILABLE');
    return { steps, timeoutSeconds: platform?.timeoutSeconds ?? DEFAULT_TIMEOUT_SECONDS };
  }

  /** Try each provider in order within the time limit; the first answer wins; the answering provider is recorded. Throws ALL_PROVIDERS_FAILED. */
  async run<T>(tenantId: string, req: RoutedRequest, call: (step: ChainStep, timeoutMs: number) => Promise<T>, limitMs?: number): Promise<Routed<T>> {
    const { steps, timeoutSeconds } = await this.resolve(tenantId, req);
    const ms = limitMs ?? timeoutSeconds * 1000;
    const attempts: Attempt[] = [];
    for (const step of steps) {
      const slow = Symbol('slow');
      let timer: NodeJS.Timeout | undefined;
      try {
        const got = await Promise.race([call(step, ms), new Promise<typeof slow>((resolve) => { timer = setTimeout(() => resolve(slow), ms); })]);
        if (got === slow) { attempts.push({ providerId: step.providerId, model: step.model, outcome: 'too_slow' }); continue; }
        attempts.push({ providerId: step.providerId, model: step.model, outcome: 'answered' });
        await this.audit.write({ actorId: 'system', action: 'ai.answered', tenantId, targetId: step.providerId, result: 'success', detail: { request_id: req.requestId, task: req.task, cost_tier: req.costTier, model: step.model, attempt: attempts.length, fell_back: attempts.length > 1 } });
        return { result: got as T, answered: { providerId: step.providerId, model: step.model }, attempts };
      } catch {
        attempts.push({ providerId: step.providerId, model: step.model, outcome: 'failed' });
      } finally { if (timer) clearTimeout(timer); }
    }
    await this.audit.write({ actorId: 'system', action: 'ai.answered', tenantId, result: 'refused', detail: { request_id: req.requestId, task: req.task, cost_tier: req.costTier, attempts: attempts.length } });
    throw new Error('ALL_PROVIDERS_FAILED');
  }
}
