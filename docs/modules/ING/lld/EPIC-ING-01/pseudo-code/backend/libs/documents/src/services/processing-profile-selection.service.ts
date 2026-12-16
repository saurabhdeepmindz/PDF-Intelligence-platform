/**
 * @file    processing-profile-selection.service.ts
 * @module  EPIC-ING-01 Document ingestion, batches and connectors
 *
 * @description
 * Rules of the processing profile list. In plain words: a caller sees the ready-made profiles, which ones the tenant may use, and which one runs when an upload names none.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-ING-01-document-ingestion-and-intake-v0.1.md
 * @lld-file      docs/modules/ING/lld/EPIC-ING-01/LLD-EPIC-ING-01-document-ingestion-and-intake-v0.1.md
 * @pseudo-source docs/modules/ING/lld/EPIC-ING-01/pseudo-code/backend/libs/documents/src/services/processing-profile-selection.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-ING01-007
 * @ac       AC-ING-29, AC-ING-30, AC-ING-31, AC-ING-32, AC-SEC-ING-01, AC-SEC-ING-02, AC-SEC-ING-04
 * @contract API-PIP-06
 * @subtask  ST-ING01-007-BE-01
 */


import { DEFAULT_PROFILE_CODE, PROFILES, pipelineOfProfile, profileAllowed } from '@pdf/tenancy';
import type { Caller } from '@pdf/tenancy';
import type { IngestionSettingsPort } from '../document-ports';

export interface ProfileView {
  profileId: string;
  name: string;
  description: string;
  pipelineId: string;
  steps: readonly string[];
  /** Whether this tenant may use the profile; undefined for the platform administrator, who has no tenant. */
  allowed?: boolean;
  isDefault: boolean;
}

const ROLES = new Set(['A1', 'A2', 'A3', 'A4']);

/**
 * ProcessingProfileSelectionService
 * Holds the business rules of the story.
 * In plain words: lists the profiles a caller can name at upload and marks the ones the tenant may use and the tenant default.
 *
 * @rtm      epic EPIC-ING-01; stories US-ING01-007; contracts API-PIP-06
 * @story    US-ING01-007
 * @contract API-PIP-06
 * @ac       AC-ING-29, AC-ING-30, AC-ING-31, AC-ING-32, AC-SEC-ING-01
 * @owasp   A01 AC-SEC-ING-01
 */
export class ProcessingProfileSelectionService {
  constructor(private readonly settings: IngestionSettingsPort) {}

  /** @contract API-PIP-06 @ac AC-ING-29, AC-ING-30, AC-ING-31, AC-ING-32 */
  async listProcessingProfiles(caller: Caller): Promise<ProfileView[]> {
    if (!ROLES.has(caller.role)) throw new Error('FORBIDDEN');
    const own = caller.role === 'A3' ? undefined : await this.settings.of(caller.tenantId);
    const defaultCode = own?.defaultProfile ?? DEFAULT_PROFILE_CODE;
    return PROFILES.map((p) => {
      const pipeline = pipelineOfProfile(p.code);
      return { profileId: p.code, name: p.name, description: p.description, pipelineId: pipeline?.id ?? '', steps: pipeline?.steps ?? [], allowed: own ? profileAllowed(p.code, own.enabledModules) : undefined, isDefault: p.code === defaultCode };
    });
  }
}
