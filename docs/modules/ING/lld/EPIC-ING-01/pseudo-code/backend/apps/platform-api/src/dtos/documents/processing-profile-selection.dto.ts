/**
 * @file    processing-profile-selection.dto.ts
 * @module  EPIC-ING-01 Document ingestion, batches and connectors
 *
 * @description
 * The answer shape of the profile list. In plain words: each profile with its steps, whether the tenant may use it, and whether it is the default.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-ING-01-document-ingestion-and-intake-v0.1.md
 * @lld-file      docs/modules/ING/lld/EPIC-ING-01/LLD-EPIC-ING-01-document-ingestion-and-intake-v0.1.md
 * @pseudo-source docs/modules/ING/lld/EPIC-ING-01/pseudo-code/backend/apps/platform-api/src/dtos/documents/processing-profile-selection.dto.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-ING01-007
 * @ac       AC-ING-29, AC-ING-30, AC-ING-31, AC-ING-32, AC-SEC-ING-01, AC-SEC-ING-02, AC-SEC-ING-04
 * @contract API-PIP-06
 * @subtask  ST-ING01-007-BE-04
 */


import type { ProfileView } from '@pdf/documents';

export class ProcessingProfileSelectionDto {
  static toResponse(p: ProfileView): Record<string, unknown> {
    return { profile_id: p.profileId, name: p.name, description: p.description, pipeline_id: p.pipelineId, steps: p.steps, allowed: p.allowed ?? null, is_default: p.isDefault };
  }
}
