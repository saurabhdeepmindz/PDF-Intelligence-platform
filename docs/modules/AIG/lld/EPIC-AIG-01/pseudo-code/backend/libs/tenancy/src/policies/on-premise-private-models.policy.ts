/**
 * @file    on-premise-private-models.policy.ts
 * @module  EPIC-AIG-01 AI providers, routing, prompts, cost and quality
 *
 * @description
 * The decisions of the private models rules. In plain words: pure functions with no input or output: whether a provider may be used for a tenant, and which features a private model is less capable at.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-AIG-01-ai-gateway-and-prompts-v0.1.md
 * @lld-file      docs/modules/AIG/lld/EPIC-AIG-01/LLD-EPIC-AIG-01-ai-gateway-and-prompts-v0.1.md
 * @pseudo-source docs/modules/AIG/lld/EPIC-AIG-01/pseudo-code/backend/libs/tenancy/src/policies/on-premise-private-models.policy.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-AIG01-005
 * @ac       AC-AIG-04, AC-AIG-05, AC-SEC-PADM-10-01, AC-SEC-PADM-10-03
 * @contract none
 * @subtask  ST-AIG01-005-BE-02
 */


import type { ProviderKind } from '../ai-provider-rules';

export interface ProviderFacts { id: string; kind: ProviderKind; enabled: boolean }
export type OutsideCallDecision = { allowed: true } | { allowed: false; reason: 'PRIVATE_MODELS_ONLY' | 'PROVIDER_DISABLED' };

/** What a private model can do. {blue}The capability flags and the 32000 token limit are suggestions; the model catalogue story fills them from the real models.{/blue} */
export interface ModelProfile { vision: boolean; contextTokens: number; jsonMode: boolean; multilingual: boolean }
export interface FeatureNote { feature: string; note: string }
export const LONG_DOCUMENT_TOKENS = 32_000;

/**
 * OnPremisePrivateModelsPolicy
 * Decides what is allowed.
 * In plain words: a tenant set to private models only never reaches a cloud provider; a self-hosted model is a provider like any other; and
 * an administrator is told, in plain words, what a chosen private model does less well.
 *
 * @rtm      epic EPIC-AIG-01; stories US-AIG01-005; workflows W26, W27, W34; frd FR-168.1, FR-168.2, FR-168.3, FR-168.4; contracts none
 * @story    US-AIG01-005
 * @contract none
 * @ac       AC-AIG-04, AC-AIG-05
 */
export class OnPremisePrivateModelsPolicy {
  /** FR-168.2 and FR-168.3: may this provider be called for a tenant? A cloud provider is refused for a private-only tenant, before any network call. */
  decide(privateOnly: boolean, provider: ProviderFacts): OutsideCallDecision {
    if (!provider.enabled) return { allowed: false, reason: 'PROVIDER_DISABLED' };
    if (privateOnly && provider.kind !== 'local') return { allowed: false, reason: 'PRIVATE_MODELS_ONLY' };
    return { allowed: true };
  }

  /** The providers a tenant may use, in the order given. */
  usable(privateOnly: boolean, providers: readonly ProviderFacts[]): ProviderFacts[] {
    return providers.filter((p) => this.decide(privateOnly, p).allowed);
  }

  /** FR-168.4: the features that are less capable with this private model, each with a plain sentence. Empty when nothing is lost. */
  lessCapable(profile: ModelProfile): FeatureNote[] {
    const notes: FeatureNote[] = [];
    if (!profile.vision) notes.push({ feature: 'Pages that are pictures', note: 'This model cannot read images, so scanned pages need the separate text reading step and may lose layout.' });
    if (profile.contextTokens < LONG_DOCUMENT_TOKENS) notes.push({ feature: 'Long documents', note: `This model reads about ${profile.contextTokens} tokens at once, so long documents are split and summaries may miss links between far-apart sections.` });
    if (!profile.jsonMode) notes.push({ feature: 'Structured results', note: 'This model does not guarantee a fixed result format, so results are checked and retried more often and may fail more often.' });
    if (!profile.multilingual) notes.push({ feature: 'Documents in other languages', note: 'This model is weaker outside English, so extraction quality can be lower.' });
    return notes;
  }
}
