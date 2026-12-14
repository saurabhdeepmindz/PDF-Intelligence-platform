/**
 * @file    predefined-pipelines.dto.ts
 * @module  EPIC-PIP-01 Pipelines, profiles, jobs and processing logs
 *
 * @description
 * The shapes of pipelines. In plain words: how pipelines and the jobs of a run look on the way out.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-PIP-01-pipelines-and-jobs-v0.1.md
 * @lld-file      docs/modules/PIP/lld/EPIC-PIP-01/LLD-EPIC-PIP-01-pipelines-and-jobs-v0.1.md
 * @pseudo-source docs/modules/PIP/lld/EPIC-PIP-01/pseudo-code/backend/apps/platform-api/src/dtos/tenancy/predefined-pipelines.dto.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-PIP01-005
 * @ac       AC-PIP-01, AC-PIP-02, AC-PIP-03, AC-SEC-PADM-13-01, AC-SEC-PADM-13-02, AC-SEC-PADM-13-03, AC-SEC-PADM-13-04, AC-SEC-PADM-13-05
 * @contract API-PIP-01, API-PIP-02, API-PIP-05
 * @subtask  ST-PIP01-005-BE-04
 */


import type { PipelineView, PipelineRunView } from '@pdf/tenancy';

/**
 * PredefinedPipelinesDto
 * Describes the shape of the data the contract carries.
 *
 * @contract API-PIP-01, API-PIP-02, API-PIP-05
 * @story    US-PIP01-005
 */
export class PredefinedPipelinesDto {
  static toResponse(p: PipelineView): Record<string, unknown> {
    return { id: p.id, name: p.name, description: p.description, steps: p.steps.map((s) => ({ step: s.step, enabled: s.enabled, options: s.options })), predefined: p.predefined, version: p.version, scope: p.scope, copy_of: p.copyOf ?? null, updated_at: p.updatedAt.toISOString() };
  }

  static toRunResponse(r: PipelineRunView): Record<string, unknown> {
    return {
      pipeline_id: r.pipelineId, pipeline_version: r.pipelineVersion,
      jobs: r.jobs.map((j) => ({ job_id: j.jobId, document_id: j.documentId, state: j.state, priority: j.priority, run_after: j.runAfter?.toISOString() ?? null, status_path: `/api/v1/jobs/${j.jobId}`, steps: j.steps.map((s) => ({ position: s.position, step: s.step, state: s.state })) })),
    };
  }
}
