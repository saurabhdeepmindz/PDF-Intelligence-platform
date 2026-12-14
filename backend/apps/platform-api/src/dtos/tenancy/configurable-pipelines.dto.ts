/**
 * @file    configurable-pipelines.dto.ts
 * @module  EPIC-PIP-01 Pipelines, profiles, jobs and processing logs
 *
 * @description
 * The shapes of configurable pipelines. In plain words: a changed or copied pipeline looks the same as one that is read.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-PIP-01-pipelines-and-jobs-v0.1.md
 * @lld-file      docs/modules/PIP/lld/EPIC-PIP-01/LLD-EPIC-PIP-01-pipelines-and-jobs-v0.1.md
 * @pseudo-source docs/modules/PIP/lld/EPIC-PIP-01/pseudo-code/backend/apps/platform-api/src/dtos/tenancy/configurable-pipelines.dto.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-PIP01-006
 * @ac       AC-PIP-04, AC-PIP-05, AC-PIP-06, AC-SEC-PIP-01, AC-SEC-PIP-02, AC-SEC-PIP-03, AC-SEC-PIP-04
 * @contract API-PIP-04, API-PIP-03
 * @subtask  ST-PIP01-006-BE-04
 */


import type { PipelineView } from '@pdf/tenancy';
import { PredefinedPipelinesDto } from './predefined-pipelines.dto';

/**
 * ConfigurablePipelinesDto
 * Describes the shape of the data the contract carries.
 *
 * @contract API-PIP-04, API-PIP-03
 * @story    US-PIP01-006
 */
export class ConfigurablePipelinesDto {
  static toResponse(p: PipelineView): Record<string, unknown> { return PredefinedPipelinesDto.toResponse(p); }
}
