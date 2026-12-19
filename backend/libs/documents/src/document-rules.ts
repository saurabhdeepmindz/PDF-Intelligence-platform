/**
 * @file    document-rules.ts
 * @module  EPIC-ING-01 Document ingestion, batches and connectors
 *
 * @description
 * Rules of an uploaded document. In plain words: the limits on title, tags and metadata, the check that a file really is a PDF, the content hash and the safe name kept with the file.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-ING01-001
 * @ac       AC-ING-01, AC-ING-02, AC-ING-05, AC-SEC-ING-01, AC-SEC-ING-02, AC-SEC-ING-03, AC-SEC-ING-04
 * @contract API-DOC-01
 * @subtask  ST-ING01-001-BE-02
 */


import { createHash } from 'node:crypto';
import type { FieldProblem, FieldRule, RequestValidator } from '@pdf/security';
import { PROFILE_CODES, profileAllowed } from '@pdf/tenancy';
import type { DuplicatePolicy } from './duplicate-rules';

export const MAX_UPLOAD_BYTES = 25 * 1024 * 1024;
export const MAX_TITLE = 200;
export const MAX_DESCRIPTION = 1000;
export const MAX_REFERENCE = 100;
export const MAX_TAGS = 20;
export const MAX_TAG = 40;
export const MAX_METADATA_ENTRIES = 20;
export const MAX_METADATA_KEY = 40;
export const MAX_METADATA_VALUE = 200;
export const DOCUMENT_STATUSES = ['Uploaded', 'Queued', 'Processing', 'Needs Review', 'Completed', 'Failed', 'Quarantined'] as const;
export type DocumentStatus = (typeof DOCUMENT_STATUSES)[number];
/** The names of the ready-made pipelines; a profile names one of them until the profile list (API-PIP-06) is built. */
export const PROFILES = PROFILE_CODES;

/** What the tenant settings say about uploads. */
export interface IngestionSettings { defaultProfile: string; maxUploadBytes: number; enabledModules: readonly string[]; duplicatePolicy: DuplicatePolicy; reuseDuplicateResults: boolean; allowedHosts: readonly string[]; maxBatchFiles: number; maxBatchBytes: number; maxPages?: number; conformanceStandards?: readonly string[]; conformanceBlock?: boolean }

/** The profile an upload runs: the one asked for, else the tenant default; a profile the tenant may not use is refused with a plain reason. */
export function resolveProfile(requested: string | undefined, s: IngestionSettings): string {
  const code = requested ?? s.defaultProfile;
  if (!profileAllowed(code, s.enabledModules)) return fail([{ field: 'profile', problem: 'is not available for this tenant' }]);
  return code;
}

/** The password that opens a protected file: used for the request only, never stored or logged. */
export const PASSWORD_EXTRA: Readonly<Record<string, FieldRule>> = { password: { type: 'string', min: 1, max: 128, optional: true } };

export const DOCUMENT_RULES: Readonly<Record<string, Readonly<Record<string, FieldRule>>>> = {
  create: {
    title: { type: 'string', min: 1, max: MAX_TITLE },
    description: { type: 'string', min: 1, max: MAX_DESCRIPTION, optional: true },
    profile: { type: 'enum', values: [...PROFILES], optional: true },
    external_ref: { type: 'string', min: 1, max: MAX_REFERENCE, optional: true },
    owner: { type: 'string', min: 1, max: MAX_REFERENCE, optional: true },
  },
};

export interface UploadedFile { name: string; contentType: string; bytes: Buffer }
export type MetadataValue = string | number | boolean;
const fail = (problems: FieldProblem[]): never => { throw Object.assign(new Error('VALIDATION_FAILED'), { fields: problems }); };
const TAG = /^[\p{L}\p{N}][\p{L}\p{N} ._:-]*$/u;
const KEY = /^[A-Za-z][A-Za-z0-9_.-]*$/;
// eslint-disable-next-line no-control-regex
const CONTROL = /[\u0000-\u001f\u007f]/g;

/** A PDF starts with "%PDF-" within its first 1024 bytes. */
export const isPdf = (bytes: Buffer): boolean => bytes.subarray(0, 1024).includes('%PDF-');

export const sha256 = (bytes: Buffer): string => createHash('sha256').update(bytes).digest('hex');

/** The name kept with the file: no folders, no control characters, at most 200 characters. The name is never used as a path. */
export function safeName(name: string): string {
  const last = name.split(/[\\/]/).pop() ?? '';
  const clean = last.replace(CONTROL, '').trim().slice(0, 200);
  return clean || 'document.pdf';
}

export function checkFile(file: UploadedFile | undefined, maxBytes: number = MAX_UPLOAD_BYTES): UploadedFile {
  if (!file) return fail([{ field: 'file', problem: 'is required' }]);
  if (file.bytes.length === 0) return fail([{ field: 'file', problem: 'is empty' }]);
  if (file.bytes.length > Math.min(maxBytes, MAX_UPLOAD_BYTES)) throw new Error('PAYLOAD_TOO_LARGE');
  if (!isPdf(file.bytes)) return fail([{ field: 'file', problem: 'is not a PDF document' }]);
  return file;
}

export interface DocumentFields { title: string; description?: string; externalRef?: string; owner?: string; profile?: string; tags: string[]; metadata: Record<string, MetadataValue> }

// Control characters other than tab and line breaks (a NUL byte is refused by the database and has no use in a title or tag).
const HIDDEN_CONTROL = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/;
/** The name of the first field holding a control character in any text (also in tags, metadata names and values), or undefined. */
function controlCharacterField(v: Record<string, unknown>): string | undefined {
  const holds = (x: unknown): boolean => typeof x === 'string' ? HIDDEN_CONTROL.test(x) : Array.isArray(x) ? x.some(holds) : x && typeof x === 'object' ? Object.entries(x).some(([k, y]) => HIDDEN_CONTROL.test(k) || holds(y)) : false;
  return Object.keys(v).find((k) => holds(v[k]));
}
/** Checks the fields every upload carries (title, description, profile, reference, owner, tags, metadata) and returns every problem together. */
export function checkFields(validator: RequestValidator, input: Record<string, unknown>, extra: Readonly<Record<string, FieldRule>> = {}): { fields: DocumentFields; rest: Record<string, unknown> } {
  const { tags, metadata, ...scalars } = input;
  const problems: FieldProblem[] = [];
  const attempt = <T>(run: () => T): T | undefined => {
    try { return run(); } catch (e) {
      const fields = (e as { fields?: FieldProblem[] }).fields;
      if (!fields) throw e;
      problems.push(...fields);
      return undefined;
    }
  };
  const s = attempt(() => validator.validate({ ...DOCUMENT_RULES.create, ...extra }, scalars) as Record<string, unknown>);
  const t = attempt(() => checkTags(tags));
  const m = attempt(() => checkMetadata(metadata));
  const bad = s && t && m ? controlCharacterField({ ...s, tags: t, metadata: m }) : undefined;
  if (bad) problems.push({ field: bad, problem: 'must not contain control characters' });
  if (problems.length || !s || !t || !m) throw Object.assign(new Error('VALIDATION_FAILED'), { fields: problems });
  const { title, description, profile, external_ref: externalRef, owner, ...rest } = s as { title: string; description?: string; profile?: string; external_ref?: string; owner?: string } & Record<string, unknown>;
  return { fields: { title, description, externalRef, owner, profile, tags: t, metadata: m }, rest };
}

export function checkTags(tags: unknown): string[] {
  if (tags === undefined) return [];
  if (!Array.isArray(tags) || tags.some((t) => typeof t !== 'string')) return fail([{ field: 'tags', problem: 'must be a list of text values' }]);
  const problems: FieldProblem[] = [];
  if (tags.length > MAX_TAGS) problems.push({ field: 'tags', problem: `has more than ${MAX_TAGS} tags` });
  (tags as string[]).forEach((t, i) => { if (t.length < 1 || t.length > MAX_TAG || !TAG.test(t)) problems.push({ field: `tags[${i}]`, problem: `must be 1 to ${MAX_TAG} letters, digits or . _ : - characters` }); });
  if (!problems.length && new Set((tags as string[]).map((t) => t.toLowerCase())).size !== tags.length) problems.push({ field: 'tags', problem: 'names a tag more than once' });
  return problems.length ? fail(problems) : (tags as string[]);
}

export function checkMetadata(meta: unknown): Record<string, MetadataValue> {
  if (meta === undefined) return {};
  if (typeof meta !== 'object' || meta === null || Array.isArray(meta)) return fail([{ field: 'metadata', problem: 'must be an object of names and values' }]);
  if ('__invalid' in (meta as object)) return fail([{ field: 'metadata', problem: 'is not valid JSON' }]);
  const entries = Object.entries(meta as Record<string, unknown>);
  const problems: FieldProblem[] = [];
  if (entries.length > MAX_METADATA_ENTRIES) problems.push({ field: 'metadata', problem: `has more than ${MAX_METADATA_ENTRIES} entries` });
  for (const [k, v] of entries) {
    if (k.length > MAX_METADATA_KEY || !KEY.test(k)) problems.push({ field: `metadata.${k.slice(0, 40)}`, problem: `name must be 1 to ${MAX_METADATA_KEY} letters, digits or . _ - characters, starting with a letter` });
    else if (!(typeof v === 'string' || typeof v === 'boolean' || (typeof v === 'number' && Number.isFinite(v)))) problems.push({ field: `metadata.${k}`, problem: 'must be text, a number or true or false' });
    else if (typeof v === 'string' && v.length > MAX_METADATA_VALUE) problems.push({ field: `metadata.${k}`, problem: `must be at most ${MAX_METADATA_VALUE} characters` });
  }
  return problems.length ? fail(problems) : (Object.fromEntries(entries) as Record<string, MetadataValue>);
}
