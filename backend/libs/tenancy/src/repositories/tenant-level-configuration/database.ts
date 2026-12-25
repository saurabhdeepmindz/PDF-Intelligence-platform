/**
 * @file    database.ts
 * @module  EPIC-TEN-01 Tenant management, isolation and regions
 *
 * @description
 * The PostgreSQL class of the tenant settings records. In plain words: the only code that reads and writes the settings table; every query uses bound values.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-TEN-01-tenant-management-v0.1.md
 * @lld-file      docs/modules/TEN/lld/EPIC-TEN-01/LLD-EPIC-TEN-01-tenant-management-v0.1.md
 * @pseudo-source docs/modules/TEN/lld/EPIC-TEN-01/pseudo-code/backend/libs/tenancy/src/repositories/tenant-level-configuration/database.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story   US-TEN01-006
 * @subtask ST-TEN01-006-BE-03
 */

import { Prisma } from '@pdf/db';
import type { PrismaClient } from '@pdf/db';
import type { TenantTx } from '../tenant-onboarding';
import { SETTING_NAMES } from '../../tenant-settings-rules';
import { PLATFORM_DEFAULTS } from '../../tenant-settings-rules';
import type { SettingName, SettingValues } from '../../tenant-settings-rules';
import type { SettingsRecord, SettingsToSave, TenantSettingsRepository } from './contract';

interface Handle extends TenantTx { client: Prisma.TransactionClient }
type Row = Awaited<ReturnType<PrismaClient['tenantSettings']['findUniqueOrThrow']>>;

/**
 * PrismaTenantSettingsRepository
 * The only code that touches PostgreSQL for the settings of a tenant.
 * In plain words: reads and saves one row per tenant, in the transaction the tenant repository started.
 *
 * @story    US-TEN01-006
 * @subtask  ST-TEN01-006-BE-03
 * @ac       AC-TEN-07, AC-SEC-PADM-05-03
 */
export class PrismaTenantSettingsRepository implements TenantSettingsRepository {
  constructor(private readonly db: PrismaClient) {}

  async find(tenantId: string, tx?: TenantTx): Promise<SettingsRecord | undefined> {
    const client = tx ? (tx as Handle).client : this.db;
    const row = await client.tenantSettings.findUnique({ where: { tenantId } });
    return row ? this.toRecord(row) : undefined;
  }

  async save(tx: TenantTx, input: SettingsToSave): Promise<SettingsRecord> {
    const client = (tx as Handle).client;
    const v = input.values;
    const chosen = new Set<SettingName>(input.chosen);
    const data = {
      enabledModules: v.enabled_modules,
      limits: { max_console_users: v.max_console_users, max_documents_per_month: v.max_documents_per_month, ai_private_models_only: v.ai_private_models_only, ai_cache_hours: v.ai_cache_hours, default_profile: v.default_profile, max_upload_mb: v.max_upload_mb, duplicate_policy: v.duplicate_policy, reuse_duplicate_results: v.reuse_duplicate_results, allowed_source_hosts: v.allowed_source_hosts, max_batch_files: v.max_batch_files, max_batch_mb: v.max_batch_mb, max_pages: v.max_pages, conformance_standards: v.conformance_standards, conformance_block: v.conformance_block, ocr_languages: v.ocr_languages, ocr_engine: v.ocr_engine, ocr_allow_cloud: v.ocr_allow_cloud, ocr_flag_below: v.ocr_flag_below, structure_ai_limit: v.structure_ai_limit, structure_chunk_pages: v.structure_chunk_pages, structure_chunk_overlap: v.structure_chunk_overlap, structure_chunk_retries: v.structure_chunk_retries, structure_flag_below: v.structure_flag_below, structure_learning: v.structure_learning, review_approval_levels: v.review_approval_levels, viewer_text_colour: v.viewer_text_colour, viewer_background_colour: v.viewer_background_colour, viewer_font: v.viewer_font, viewer_logo_url: v.viewer_logo_url, allow_draft_assembly: v.allow_draft_assembly, require_redaction_review: v.require_redaction_review },
      retention: { document_years: v.document_retention_years, audit_years: v.audit_retention_years, restore_window_days: v.restore_window_days },
      branding: chosen.has('product_name') || chosen.has('main_colour') ? { product_name: v.product_name, main_colour: v.main_colour } : Prisma.DbNull,
      timeZone: v.time_zone,
      settingSources: Object.fromEntries(input.chosen.map((n) => [n, 'tenant'])),
      updatedBy: input.actorId, updatedAt: new Date(),
    };
    const row = await client.tenantSettings.upsert({ where: { tenantId: input.tenantId }, update: data, create: { ...data, tenantId: input.tenantId, createdBy: input.actorId } });
    return this.toRecord(row);
  }

  private toRecord(r: Row): SettingsRecord {
    const limits = r.limits as { max_console_users: number; max_documents_per_month: number; ai_private_models_only?: boolean; ai_cache_hours?: number; default_profile?: string; max_upload_mb?: number; duplicate_policy?: SettingValues['duplicate_policy']; reuse_duplicate_results?: boolean; allowed_source_hosts?: string; max_batch_files?: number; max_batch_mb?: number; max_pages?: number; conformance_standards?: string; conformance_block?: boolean; ocr_languages?: string; ocr_engine?: string; ocr_allow_cloud?: boolean; ocr_flag_below?: number; structure_ai_limit?: number; structure_chunk_pages?: number; structure_chunk_overlap?: number; structure_chunk_retries?: number; structure_flag_below?: number; structure_learning?: boolean; review_approval_levels?: number; viewer_text_colour?: string; viewer_background_colour?: string; viewer_font?: SettingValues['viewer_font']; viewer_logo_url?: string; allow_draft_assembly?: boolean; require_redaction_review?: boolean };
    const ret = r.retention as { document_years: number; audit_years: number; restore_window_days: number };
    const brand = (r.branding ?? {}) as { product_name?: string; main_colour?: string };
    const values: SettingValues = {
      enabled_modules: r.enabledModules as string[], max_console_users: limits.max_console_users, max_documents_per_month: limits.max_documents_per_month,
      document_retention_years: ret.document_years, audit_retention_years: ret.audit_years, restore_window_days: ret.restore_window_days,
      product_name: brand.product_name ?? '', main_colour: brand.main_colour ?? '', time_zone: r.timeZone, ai_private_models_only: limits.ai_private_models_only ?? false, ai_cache_hours: limits.ai_cache_hours ?? 24,
      default_profile: limits.default_profile ?? PLATFORM_DEFAULTS.default_profile, max_upload_mb: limits.max_upload_mb ?? PLATFORM_DEFAULTS.max_upload_mb, duplicate_policy: limits.duplicate_policy ?? PLATFORM_DEFAULTS.duplicate_policy, reuse_duplicate_results: limits.reuse_duplicate_results ?? PLATFORM_DEFAULTS.reuse_duplicate_results, allowed_source_hosts: limits.allowed_source_hosts ?? PLATFORM_DEFAULTS.allowed_source_hosts, max_batch_files: limits.max_batch_files ?? PLATFORM_DEFAULTS.max_batch_files, max_batch_mb: limits.max_batch_mb ?? PLATFORM_DEFAULTS.max_batch_mb, max_pages: limits.max_pages ?? PLATFORM_DEFAULTS.max_pages, conformance_standards: limits.conformance_standards ?? PLATFORM_DEFAULTS.conformance_standards, conformance_block: limits.conformance_block ?? PLATFORM_DEFAULTS.conformance_block, ocr_languages: limits.ocr_languages ?? PLATFORM_DEFAULTS.ocr_languages, ocr_engine: limits.ocr_engine ?? PLATFORM_DEFAULTS.ocr_engine, ocr_allow_cloud: limits.ocr_allow_cloud ?? PLATFORM_DEFAULTS.ocr_allow_cloud, ocr_flag_below: limits.ocr_flag_below ?? PLATFORM_DEFAULTS.ocr_flag_below, structure_ai_limit: limits.structure_ai_limit ?? PLATFORM_DEFAULTS.structure_ai_limit, structure_chunk_pages: limits.structure_chunk_pages ?? PLATFORM_DEFAULTS.structure_chunk_pages, structure_chunk_overlap: limits.structure_chunk_overlap ?? PLATFORM_DEFAULTS.structure_chunk_overlap, structure_chunk_retries: limits.structure_chunk_retries ?? PLATFORM_DEFAULTS.structure_chunk_retries, structure_flag_below: limits.structure_flag_below ?? PLATFORM_DEFAULTS.structure_flag_below, structure_learning: limits.structure_learning ?? PLATFORM_DEFAULTS.structure_learning, review_approval_levels: limits.review_approval_levels ?? PLATFORM_DEFAULTS.review_approval_levels, viewer_text_colour: limits.viewer_text_colour ?? PLATFORM_DEFAULTS.viewer_text_colour, viewer_background_colour: limits.viewer_background_colour ?? PLATFORM_DEFAULTS.viewer_background_colour, viewer_font: limits.viewer_font ?? PLATFORM_DEFAULTS.viewer_font, viewer_logo_url: limits.viewer_logo_url ?? PLATFORM_DEFAULTS.viewer_logo_url, allow_draft_assembly: limits.allow_draft_assembly ?? PLATFORM_DEFAULTS.allow_draft_assembly, require_redaction_review: limits.require_redaction_review ?? PLATFORM_DEFAULTS.require_redaction_review,
    };
    const sources = r.settingSources as Record<string, string>;
    return { tenantId: r.tenantId, values, chosen: SETTING_NAMES.filter((n) => sources[n] === 'tenant'), updatedAt: r.updatedAt, updatedBy: r.updatedBy };
  }
}
