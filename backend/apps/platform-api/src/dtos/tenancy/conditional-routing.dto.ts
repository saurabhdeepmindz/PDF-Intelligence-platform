/**
 * @file    conditional-routing.dto.ts
 * @module  EPIC-PIP-01 Pipelines, profiles, jobs and processing logs
 *
 * @description
 * The shape of the routing answers. In plain words: turns the rules and a sample result into the fields of the contract.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-PIP-01-pipelines-and-jobs-v0.1.md
 * @lld-file      docs/modules/PIP/lld/EPIC-PIP-01/LLD-EPIC-PIP-01-pipelines-and-jobs-v0.1.md
 * @pseudo-source docs/modules/PIP/lld/EPIC-PIP-01/pseudo-code/backend/apps/platform-api/src/dtos/tenancy/conditional-routing.dto.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-PIP01-011
 * @ac       AC-PIP-21, AC-PIP-22, AC-PIP-23, AC-SEC-PIP-01, AC-SEC-PIP-02, AC-SEC-PIP-03, AC-SEC-PIP-04
 * @contract API-PIP-07, API-PIP-08
 * @subtask  ST-PIP01-011-BE-04
 */


import type { PipelineRoutingView } from '@pdf/tenancy';

/**
 * ConditionalRoutingDto
 * Describes the shape of the data the contract carries.
 *
 * @contract API-PIP-07, API-PIP-08
 * @story    US-PIP01-011
 */
export class ConditionalRoutingDto {
  static toResponse(r: PipelineRoutingView): Record<string, unknown> {
    return {
      pipeline_id: r.pipelineId, rules: r.rules.map((x) => ({ name: x.name, when: x.when, then: x.then.step ? x.then : { action: x.then.action } })), version: r.version,
      updated_at: r.updatedAt?.toISOString() ?? null, saved: r.saved, low_confidence_below: r.lowConfidence,
      ...(r.sample ? { sample_result: { route: r.sample.route, step: r.sample.step ?? null, rule: r.sample.rule ?? null, reason: r.sample.reason } } : {}),
    };
  }
}
