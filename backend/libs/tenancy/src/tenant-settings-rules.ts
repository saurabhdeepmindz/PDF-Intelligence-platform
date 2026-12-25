/**
 * @file    tenant-settings-rules.ts
 * @module  EPIC-TEN-01 Tenant management, isolation and regions
 *
 * @description
 * The names, defaults and field rules of tenant settings. In plain words: which settings a tenant may choose, what each may hold, and the value each takes when the tenant has not chosen one (FR-154.1, FR-154.2). {blue}The default values are suggestions; KCHSL to confirm.{/blue}
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-TEN-01-tenant-management-v0.1.md
 * @lld-file      docs/modules/TEN/lld/EPIC-TEN-01/LLD-EPIC-TEN-01-tenant-management-v0.1.md
 * @pseudo-source docs/modules/TEN/lld/EPIC-TEN-01/pseudo-code/backend/libs/tenancy/src/tenant-settings-rules.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story   US-TEN01-006
 * @subtask ST-TEN01-006-BE-04
 */

import type { FieldProblem, FieldRule, RequestValidator } from '@pdf/security';
import { PROFILE_CODES } from './profile-rules';
import { TENANT_FIELD_RULES } from './tenant-field-rules';

export const SETTING_NAMES = [
  'enabled_modules', 'max_console_users', 'max_documents_per_month', 'document_retention_years',
  'audit_retention_years', 'restore_window_days', 'product_name', 'main_colour', 'time_zone', 'ai_private_models_only', 'ai_cache_hours',
  'default_profile', 'max_upload_mb', 'duplicate_policy', 'reuse_duplicate_results', 'allowed_source_hosts', 'max_batch_files', 'max_batch_mb', 'max_pages', 'conformance_standards', 'conformance_block', 'ocr_languages', 'ocr_engine', 'ocr_allow_cloud', 'ocr_flag_below',
  'structure_ai_limit', 'structure_chunk_pages', 'structure_chunk_overlap', 'structure_chunk_retries', 'structure_flag_below', 'structure_learning', 'review_approval_levels',
  'viewer_text_colour', 'viewer_background_colour', 'viewer_font', 'viewer_logo_url', 'allow_draft_assembly', 'require_redaction_review',
] as const;
export type SettingName = (typeof SETTING_NAMES)[number];
export interface SettingValues {
  enabled_modules: string[];
  max_console_users: number;
  max_documents_per_month: number;
  document_retention_years: number;
  audit_retention_years: number;
  restore_window_days: number;
  product_name: string;
  main_colour: string;
  time_zone: string;
  /** When true the platform makes no outside network call for this tenant: only private (local) models are used. */
  ai_private_models_only: boolean;
  /** Hours a reused AI result stays valid for this tenant; 0 switches reuse off. */
  ai_cache_hours: number;
  /** The processing profile used when an upload names none. */
  default_profile: string;
  /** The largest file this tenant may upload, in megabytes (the platform maximum is the ceiling). */
  max_upload_mb: number;
  /** What happens when a file identical to one the tenant holds is uploaded: allow it, refuse it, keep it as a new version, or link it to the first. */
  duplicate_policy: 'allow' | 'refuse' | 'new_version' | 'link';
  /** Whether the earlier results of an identical file may be reused. */
  reuse_duplicate_results: boolean;
  /** The web hosts a document may be fetched from, separated by commas (a name, or *.name for every sub-domain); empty means none. */
  allowed_source_hosts: string;
  /** The most files one batch may hold (a ZIP file counts the files inside it). */
  max_batch_files: number;
  /** The largest total size of one batch, in megabytes. */
  max_batch_mb: number;
  /** The most pages one document may have; a longer document is refused at intake. */
  max_pages: number;
  /** The standards each document is checked against, as codes joined by commas (pdfa, pdfua), or none. */
  conformance_standards: string;
  /** True when a document that fails a standard must be refused; false when the report is only kept. */
  conformance_block: boolean;
  ocr_languages: string;
  /** The engine tenant documents are read with: a code, or `default` for the engine the platform has chosen. */
  ocr_engine: string;
  /** True when engines that send pages outside the platform may be used for this tenant. */
  ocr_allow_cloud: boolean;
  /** Words and pages read with less confidence than this (percent) are flagged for review. */
  ocr_flag_below: number;
  /** How many doubtful blocks may be put to the AI model for one document (0 turns AI off for structuring). */
  structure_ai_limit: number;
  /** Pages in one chunk of a large document, the pages two chunks share, and how often a failing chunk is tried again. */
  structure_chunk_pages: number;
  structure_chunk_overlap: number;
  structure_chunk_retries: number;
  /** Structure content placed with less confidence than this (percent) is flagged for review. */
  structure_flag_below: number;
  /** True when the structuring learns from the corrections of the tenant's reviewers (only for this tenant). */
  structure_learning: boolean;
  /** How many levels of approval a review needs before the document can be published (1 to 3). */
  review_approval_levels: number;
  /** The published-document viewer theme (US-PUB01-005): text colour and background colour (`#RRGGBB`, readable together), a font from the allowed list, and an https link to a logo (empty means none). */
  viewer_text_colour: string;
  viewer_background_colour: string;
  viewer_font: 'system' | 'sans' | 'serif' | 'mono';
  /** True when a clean document may be re-assembled from a review that is not approved yet (US-GEN01-005); the file is then marked as a draft. */
  allow_draft_assembly: boolean;
  require_redaction_review: boolean;
  viewer_logo_url: string;
}

export const KNOWN_MODULES = ['documents', 'search', 'ai', 'comparison', 'workflows', 'analytics'] as const;

/** Platform defaults. {blue}Suggested values (HLD C-09 for retention); KCHSL to confirm.{/blue} */
export const PLATFORM_DEFAULTS: Readonly<SettingValues> = Object.freeze({
  enabled_modules: ['documents', 'search', 'ai'],
  max_console_users: 50,
  max_documents_per_month: 5000,
  document_retention_years: 7,
  audit_retention_years: 7,
  restore_window_days: 30,
  product_name: 'PDF Intelligence',
  main_colour: '#00646B',
  time_zone: 'Asia/Kolkata',
  ai_private_models_only: false,
  ai_cache_hours: 24,
  default_profile: 'extract_and_structure',
  max_upload_mb: 100,
  duplicate_policy: 'allow',
  reuse_duplicate_results: false,
  allowed_source_hosts: '',
  max_batch_files: 20,
  max_batch_mb: 50,
  max_pages: 2000,
  conformance_standards: 'pdfa,pdfua',
  conformance_block: false,
  ocr_languages: 'en',
  ocr_engine: 'default',
  ocr_allow_cloud: false,
  ocr_flag_below: 85,
  structure_ai_limit: 20,
  structure_chunk_pages: 50,
  structure_chunk_overlap: 2,
  structure_chunk_retries: 2,
  structure_flag_below: 60,
  structure_learning: true,
  review_approval_levels: 1,
  viewer_text_colour: '#1A1A1A',
  viewer_background_colour: '#FFFFFF',
  viewer_font: 'system',
  allow_draft_assembly: false,
  require_redaction_review: true,
  viewer_logo_url: '',
});

const SCALARS: Readonly<Record<string, FieldRule>> = {
  max_console_users: { type: 'int', min: 1, max: 10000, optional: true },
  max_documents_per_month: { type: 'int', min: 1, max: 10_000_000, optional: true },
  document_retention_years: { type: 'int', min: 1, max: 10, optional: true },
  audit_retention_years: { type: 'int', min: 1, max: 10, optional: true },
  restore_window_days: { type: 'int', min: 1, max: 90, optional: true },
  product_name: { type: 'string', min: 2, max: 60, pattern: /^[\p{L}\p{N} .,&()'-]+$/u, optional: true },
  main_colour: { type: 'string', min: 7, max: 7, pattern: /^#[0-9A-Fa-f]{6}$/, optional: true },
  time_zone: { type: 'string', min: 3, max: 40, pattern: /^[A-Za-z]+(\/[A-Za-z0-9_+-]+){0,2}$/, optional: true },
  ai_private_models_only: { type: 'bool', optional: true },
  ai_cache_hours: { type: 'int', min: 0, max: 720, optional: true },
  default_profile: { type: 'enum', values: [...PROFILE_CODES], optional: true },
  max_upload_mb: { type: 'int', min: 1, max: 500, optional: true },
  duplicate_policy: { type: 'enum', values: ['allow', 'refuse', 'new_version', 'link'], optional: true },
  reuse_duplicate_results: { type: 'bool', optional: true },
  allowed_source_hosts: { type: 'string', min: 1, max: 1000, pattern: /^[A-Za-z0-9*., -]+$/, optional: true },
  max_batch_files: { type: 'int', min: 1, max: 100, optional: true },
  max_batch_mb: { type: 'int', min: 1, max: 100, optional: true },
  max_pages: { type: 'int', min: 1, max: 10000, optional: true },
  conformance_standards: { type: 'string', min: 4, max: 20, pattern: /^(none|(pdfa|pdfua)(,(pdfa|pdfua))?)$/, optional: true },
  conformance_block: { type: 'bool', optional: true },
  ocr_languages: { type: 'string', min: 2, max: 40, pattern: /^[a-z]{2,3}(,[a-z]{2,3}){0,9}$/, optional: true },
  ocr_engine: { type: 'string', min: 1, max: 40, pattern: /^(default|[a-z0-9][a-z0-9-]{0,38}[a-z0-9])$/, optional: true },
  ocr_allow_cloud: { type: 'bool', optional: true },
  ocr_flag_below: { type: 'int', min: 0, max: 100, optional: true },
  structure_ai_limit: { type: 'int', min: 0, max: 500, optional: true },
  structure_chunk_pages: { type: 'int', min: 1, max: 500, optional: true },
  structure_chunk_overlap: { type: 'int', min: 0, max: 50, optional: true },
  structure_chunk_retries: { type: 'int', min: 0, max: 5, optional: true },
  structure_flag_below: { type: 'int', min: 0, max: 100, optional: true },
  structure_learning: { type: 'bool', optional: true },
  review_approval_levels: { type: 'int', min: 1, max: 3, optional: true },
  viewer_text_colour: { type: 'string', min: 7, max: 7, pattern: /^#[0-9A-Fa-f]{6}$/, optional: true },
  viewer_background_colour: { type: 'string', min: 7, max: 7, pattern: /^#[0-9A-Fa-f]{6}$/, optional: true },
  viewer_font: { type: 'enum', values: ['system', 'sans', 'serif', 'mono'], optional: true },
  allow_draft_assembly: { type: 'bool', optional: true },
  require_redaction_review: { type: 'bool', optional: true },
  viewer_logo_url: { type: 'string', min: 12, max: 500, pattern: /^https:\/\/[A-Za-z0-9._~:\/?#@!$&()*+,;=%-]+$/, optional: true },
};
/** API-TEN-10 body (own tenant) and API-TEN-04 body (any tenant, adds `name`). Lists are checked by hand: the validator reads scalars. */
export const SETTINGS_FIELD_RULES = { patch: SCALARS, patchWithName: { ...SCALARS, name: { ...TENANT_FIELD_RULES.create.name, optional: true } } as Readonly<Record<string, FieldRule>> };
/** API-TEN-18 body. */
export const EXPORT_FIELD_RULES: Readonly<Record<string, FieldRule>> = { scope: { type: 'enum', values: ['settings', 'documents', 'audit', 'all'] } };

export interface SettingsPatch { values: Partial<SettingValues>; reset: SettingName[]; name?: string }

function validTimeZone(zone: string): boolean {
  try { new Intl.DateTimeFormat('en', { timeZone: zone }); return true; } catch { return false; }
}

function listProblems(raw: Record<string, unknown>): FieldProblem[] {
  const out: FieldProblem[] = [];
  const mods = raw.enabled_modules;
  if (mods !== undefined) {
    if (!Array.isArray(mods) || mods.length < 1 || mods.length > KNOWN_MODULES.length) out.push({ field: 'enabled_modules', problem: 'must be a list of one or more modules' });
    else if (mods.some((m) => typeof m !== 'string' || !(KNOWN_MODULES as readonly string[]).includes(m)) || new Set(mods).size !== mods.length) out.push({ field: 'enabled_modules', problem: 'holds an unknown or repeated module' });
  }
  const reset = raw.reset;
  if (reset !== undefined) {
    if (!Array.isArray(reset) || reset.length < 1 || reset.some((r) => typeof r !== 'string' || !(SETTING_NAMES as readonly string[]).includes(r)) || new Set(reset).size !== reset.length) out.push({ field: 'reset', problem: 'must list known setting names once each' });
    else for (const r of reset as string[]) if (raw[r] !== undefined) out.push({ field: r, problem: 'cannot be set and reset together' });
  }
  return out;
}

/** Check a settings change; throws VALIDATION_FAILED with every problem named, and refuses an empty change. */
export function checkSettingsPatch(validator: RequestValidator, input: unknown, withName: boolean): SettingsPatch {
  const schema = withName ? SETTINGS_FIELD_RULES.patchWithName : SETTINGS_FIELD_RULES.patch;
  if (typeof input !== 'object' || input === null || Array.isArray(input)) { validator.validate(schema, input); }
  const { enabled_modules: modules, reset, ...scalars } = input as Record<string, unknown>;
  const problems = listProblems({ ...scalars, enabled_modules: modules, reset });
  let values: Record<string, unknown> = {};
  try { values = validator.validate(schema, scalars); } catch (e) { problems.push(...((e as { fields?: FieldProblem[] }).fields ?? [])); }
  if (typeof values.time_zone === 'string' && !validTimeZone(values.time_zone)) problems.push({ field: 'time_zone', problem: 'is not a known time zone' });
  const { name, ...rest } = values;
  if (modules !== undefined) rest.enabled_modules = modules;
  if (!problems.length && Object.keys(rest).length === 0 && reset === undefined && name === undefined) problems.push({ field: '(body)', problem: 'nothing to change' });
  if (problems.length) throw Object.assign(new Error('VALIDATION_FAILED'), { fields: problems });
  return { values: rest as Partial<SettingValues>, reset: (reset as SettingName[] | undefined) ?? [], ...(name !== undefined ? { name: name as string } : {}) };
}
