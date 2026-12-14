/**
 * @file    evaluation-quality-benchmarks.dto.ts
 * @module  EPIC-AIG-01 AI providers, routing, prompts, cost and quality
 *
 * @description
 * Describes the shape of the golden set data the contract carries.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-AIG-01-ai-gateway-and-prompts-v0.1.md
 * @lld-file      docs/modules/AIG/lld/EPIC-AIG-01/LLD-EPIC-AIG-01-ai-gateway-and-prompts-v0.1.md
 * @pseudo-source docs/modules/AIG/lld/EPIC-AIG-01/pseudo-code/backend/apps/platform-api/src/dtos/tenancy/evaluation-quality-benchmarks.dto.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-AIG01-011
 * @ac       AC-AIG-17, AC-AIG-18, AC-AIG-19, AC-SEC-AIG-01, AC-SEC-AIG-02, AC-SEC-AIG-03, AC-SEC-AIG-04
 * @contract API-AIG-12, API-AIG-13, API-AIG-14
 * @subtask  ST-AIG01-011-BE-04
 */


import type { GoldenSetView, RunView } from '@pdf/tenancy';

/**
 * EvaluationQualityBenchmarksDto
 * Describes the shape of the data the contract carries. Accuracy is a whole number of thousandths (923 means 92.3 per cent).
 *
 * @contract API-AIG-12, API-AIG-13, API-AIG-14
 * @story    US-AIG01-011
 */
export class EvaluationQualityBenchmarksDto {
  static toSet(s: GoldenSetView): Record<string, unknown> {
    return {
      id: s.id, scope: s.scope, name: s.name, document_type: s.documentType, item_count: s.itemCount, item_names: s.itemNames, created_at: s.createdAt.toISOString(),
      last_run: s.lastRun ? { run_id: s.lastRun.runId, accuracy_permille: s.lastRun.accuracyPermille, worse_count: s.lastRun.worseCount, completed_at: s.lastRun.completedAt } : null,
    };
  }

  static toRun(r: RunView): Record<string, unknown> {
    return { id: r.id, golden_set_id: r.goldenSetId, state: r.state, prompt_id: r.promptId ?? null, provider_id: r.providerId ?? null, model: r.model ?? null, created_at: r.createdAt.toISOString() };
  }
}
