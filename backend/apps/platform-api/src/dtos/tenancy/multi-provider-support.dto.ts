/**
 * @file    multi-provider-support.dto.ts
 * @module  EPIC-AIG-01 AI providers, routing, prompts, cost and quality
 *
 * @description
 * The shapes of the AI provider answers. In plain words: a provider as the contract shows it, never with a key.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-AIG-01-ai-gateway-and-prompts-v0.1.md
 * @lld-file      docs/modules/AIG/lld/EPIC-AIG-01/LLD-EPIC-AIG-01-ai-gateway-and-prompts-v0.1.md
 * @pseudo-source docs/modules/AIG/lld/EPIC-AIG-01/pseudo-code/backend/apps/platform-api/src/dtos/tenancy/multi-provider-support.dto.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-AIG01-004
 * @ac       AC-AIG-01, AC-AIG-02, AC-AIG-03, AC-SEC-PADM-10-01 to AC-SEC-PADM-10-05
 * @contract API-AIG-01, API-AIG-02, API-AIG-03, API-AIG-04, API-AIG-05
 * @subtask  ST-AIG01-004-BE-04
 */


import type { ProviderTestResult, ProviderView } from '@pdf/tenancy';

/**
 * MultiProviderSupportDto
 * Describes the shape of the data the contract carries.
 *
 * @contract API-AIG-01, API-AIG-02, API-AIG-03, API-AIG-05
 * @story    US-AIG01-004
 */
export class MultiProviderSupportDto {
  static toResponse(p: ProviderView): Record<string, unknown> {
    return {
      id: p.id, name: p.name, kind: p.kind, adapter: p.adapter, base_url: p.baseUrl ?? null, has_key: p.hasKey, key_hint: p.keyMasked ?? null,
      enabled: p.enabled, health: p.health ?? null, health_checked_at: p.healthCheckedAt?.toISOString() ?? null,
      created_at: p.createdAt.toISOString(), updated_at: p.updatedAt.toISOString(),
    };
  }

  static toTestResponse(t: ProviderTestResult): Record<string, unknown> {
    return { provider_id: t.providerId, ok: t.ok, health: t.health, checked_at: t.checkedAt.toISOString(), message: t.message };
  }
}
