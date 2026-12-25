/**
 * @file    tenant-level-configuration.dto.ts
 * @module  EPIC-TEN-01 Tenant management, isolation and regions
 *
 * @description
 * Describes the shape of the data the tenant-level configuration contracts carry. In plain words: which fields a request or an answer may carry; the rules live in the tenancy library so the service can check them.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-TEN-01-tenant-management-v0.1.md
 * @lld-file      docs/modules/TEN/lld/EPIC-TEN-01/LLD-EPIC-TEN-01-tenant-management-v0.1.md
 * @pseudo-source docs/modules/TEN/lld/EPIC-TEN-01/pseudo-code/backend/apps/platform-api/src/dtos/tenancy/tenant-level-configuration.dto.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story   US-TEN01-006
 * @subtask ST-TEN01-006-BE-04
 * @contract API-TEN-04, API-TEN-09, API-TEN-10, API-TEN-18
 * @ac       AC-TEN-07, AC-SEC-PADM-05-03
 */

import type { FieldRule } from '@pdf/security';
import { EXPORT_FIELD_RULES, SETTING_NAMES, SETTINGS_FIELD_RULES } from '@pdf/tenancy';
import type { TenantConfiguration } from '@pdf/tenancy';
import { TenantOnboardingDto } from './tenant-onboarding.dto';

type Schema = Readonly<Record<string, FieldRule>>;

/**
 * TenantLevelConfigurationDto
 * Describes the shape of the data the contract carries.
 * In plain words: the settings come out grouped (modules, limits, retention, branding, time zone) and each setting says whether
 * it is the tenant's choice or the platform default.
 *
 * @contract API-TEN-04, API-TEN-09, API-TEN-10, API-TEN-18
 * @story    US-TEN01-006
 */
export class TenantLevelConfigurationDto {
  /** API-TEN-10 body. */
  static readonly updateCurrent: Schema = SETTINGS_FIELD_RULES.patch;
  /** API-TEN-04 body: the same plus the tenant name. */
  static readonly update: Schema = SETTINGS_FIELD_RULES.patchWithName;
  /** API-TEN-18 body. */
  static readonly exportBody: Schema = EXPORT_FIELD_RULES;
  /** The names a caller may list in `reset`. */
  static readonly settingNames: readonly string[] = SETTING_NAMES;

  /** The tenant (as the onboarding contracts show it) with its effective settings; nothing internal leaves the server. */
  static toResponse(c: TenantConfiguration): Record<string, unknown> {
    const v = c.settings.values;
    return {
      ...TenantOnboardingDto.toResponse(c.tenant),
      settings: {
        enabled_modules: v.enabled_modules,
        limits: { max_console_users: v.max_console_users, max_documents_per_month: v.max_documents_per_month },
        retention: { document_years: v.document_retention_years, audit_years: v.audit_retention_years, restore_window_days: v.restore_window_days },
        branding: { product_name: v.product_name, main_colour: v.main_colour },
        time_zone: v.time_zone,
        ai: { private_models_only: v.ai_private_models_only, cache_hours: v.ai_cache_hours },
        ingestion: { default_profile: v.default_profile, max_upload_mb: v.max_upload_mb, duplicate_policy: v.duplicate_policy, reuse_duplicate_results: v.reuse_duplicate_results, allowed_source_hosts: v.allowed_source_hosts, max_batch_files: v.max_batch_files, max_batch_mb: v.max_batch_mb, max_pages: v.max_pages, conformance_standards: v.conformance_standards, conformance_block: v.conformance_block },
        ocr: { languages: v.ocr_languages, engine: v.ocr_engine, allow_cloud: v.ocr_allow_cloud, flag_below: v.ocr_flag_below },
        structure: { ai_limit_per_document: v.structure_ai_limit, chunk_pages: v.structure_chunk_pages, chunk_overlap_pages: v.structure_chunk_overlap, chunk_retries: v.structure_chunk_retries, flag_below: v.structure_flag_below, learning: v.structure_learning },
        review: { approval_levels: v.review_approval_levels },
        viewer: { text_colour: v.viewer_text_colour, background_colour: v.viewer_background_colour, font: v.viewer_font, logo_url: v.viewer_logo_url },
        generation: { allow_draft_assembly: v.allow_draft_assembly },
        redaction: { require_redaction_review: v.require_redaction_review },
        setting_sources: c.settings.sources,
        updated_at: c.settings.updatedAt?.toISOString() ?? null,
      },
    };
  }
}
