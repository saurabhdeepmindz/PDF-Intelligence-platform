/**
 * @file    on-premise-private-models.rules.ts
 * @module  EPIC-AIG-01 AI providers, routing, prompts, cost and quality
 *
 * @description
 * The rules of private models. In plain words: before any model call for a tenant, the gateway asks here; a tenant set to private models only is refused every cloud provider, the refusal is recorded, and an administrator can read what a private model does less well.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-AIG-01-ai-gateway-and-prompts-v0.1.md
 * @lld-file      docs/modules/AIG/lld/EPIC-AIG-01/LLD-EPIC-AIG-01-ai-gateway-and-prompts-v0.1.md
 * @pseudo-source docs/modules/AIG/lld/EPIC-AIG-01/pseudo-code/backend/libs/tenancy/src/services/on-premise-private-models.rules.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-AIG01-005
 * @ac       AC-AIG-04, AC-AIG-05, AC-SEC-PADM-10-01, AC-SEC-PADM-10-03
 * @contract none
 * @subtask  ST-AIG01-005-BE-01
 */


import type { AuditEntryInput } from '@pdf/audit-analytics';
import { OnPremisePrivateModelsPolicy } from '../policies/on-premise-private-models.policy';
import type { FeatureNote, ModelProfile, ProviderFacts } from '../policies/on-premise-private-models.policy';
import type { TenantSettingsRepository } from '../repositories/tenant-level-configuration';
import { effectiveSettings } from './tenant-settings.merge';
import type { AuditPort } from './tenant-onboarding.types';

const TENANT = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/**
 * OnPremisePrivateModelsRules
 * Holds the business rules of the story. No route: the AI gateway and the routing story call it.
 * In plain words: the answer is read from the tenant's own setting every time (never remembered), a refusal is written to the audit trail
 * with the provider and the tenant, and when the setting cannot be read the tenant is treated as private-only (fail closed).
 *
 * @rtm      epic EPIC-AIG-01; stories US-AIG01-005; workflows W26, W27, W34; frd FR-168.1, FR-168.2, FR-168.3, FR-168.4; contracts none
 * @story    US-AIG01-005
 * @contract none
 * @ac       AC-AIG-04, AC-AIG-05, AC-SEC-PADM-10-01, AC-SEC-PADM-10-03
 * @owasp   A01 AC-SEC-PADM-10-01
 * @owasp   A09 AC-SEC-PADM-10-03
 */
export class OnPremisePrivateModelsRules {
  private readonly policy = new OnPremisePrivateModelsPolicy();

  constructor(private readonly settings: TenantSettingsRepository, private readonly audit: AuditPort) {}

  /** Is this tenant set to private models only? An unreadable setting counts as yes. */
  async privateOnly(tenantId: string): Promise<boolean> {
    if (!TENANT.test(tenantId)) return true;
    try { return effectiveSettings(await this.settings.find(tenantId)).values.ai_private_models_only; } catch { return true; }
  }

  /** FR-168.1 and FR-168.3: refuse a provider the tenant may not use, before any network call; throws PRIVATE_MODELS_ONLY or PROVIDER_DISABLED. */
  async checkFR168_3(tenantId: string, provider: ProviderFacts): Promise<void> {
    const d = this.policy.decide(await this.privateOnly(tenantId), provider);
    if (d.allowed) return;
    await this.record(tenantId, provider.id, { reason: d.reason, kind: provider.kind });
    throw new Error(d.reason);
  }

  /** FR-168.2: the providers a tenant may use; a self-hosted model is listed like any other provider. */
  async checkFR168_2(tenantId: string, providers: readonly ProviderFacts[]): Promise<ProviderFacts[]> {
    return this.policy.usable(await this.privateOnly(tenantId), providers);
  }

  /** FR-168.4: what is less capable with the chosen private model. */
  checkFR168_4(profile: ModelProfile): FeatureNote[] {
    return this.policy.lessCapable(profile);
  }

  private record(tenantId: string, providerId: string, detail: Record<string, unknown>): Promise<void> {
    const entry: AuditEntryInput = { actorId: 'system', action: 'ai.outside_call_refused', tenantId, targetId: providerId, result: 'refused', detail };
    return this.audit.write(entry);
  }
}
