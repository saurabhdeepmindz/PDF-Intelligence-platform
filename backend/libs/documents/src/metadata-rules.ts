/**
 * @file    metadata-rules.ts
 * @module  EPIC-ING-01 Document ingestion, batches and connectors
 *
 * @description
 * Rules of a change to a document description, tags and metadata. In plain words: only known fields, a null clears an optional one, metadata is merged key by key and stays within its limits.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-ING01-006
 * @ac       AC-ING-24, AC-ING-25, AC-ING-26, AC-ING-27, AC-ING-28, AC-SEC-ING-01, AC-SEC-ING-02, AC-SEC-ING-04
 * @contract API-DOC-08
 * @subtask  ST-ING01-006-BE-02
 */


import type { FieldProblem, FieldRule } from '@pdf/security';
import { DOCUMENT_CLASSES } from './validation/profiling-rules';
import { MAX_DESCRIPTION, MAX_METADATA_ENTRIES, MAX_REFERENCE, MAX_TITLE, checkMetadata, checkTags } from './document-rules';
import type { MetadataValue } from './document-rules';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export const METADATA_RULES: Readonly<Record<string, Readonly<Record<string, FieldRule>>>> = {
  path: { document_id: { type: 'string', min: 36, max: 36, pattern: UUID } },
};
const TEXT: Readonly<Record<string, { max: number; clearable: boolean }>> = {
  title: { max: MAX_TITLE, clearable: false }, description: { max: MAX_DESCRIPTION, clearable: true },
  external_ref: { max: MAX_REFERENCE, clearable: true }, owner: { max: MAX_REFERENCE, clearable: true },
};
const KNOWN = new Set([...Object.keys(TEXT), 'tags', 'metadata', 'classification']);

export interface DocumentPatch { title?: string; description?: string | null; externalRef?: string | null; owner?: string | null; tags?: string[]; metadata?: Record<string, MetadataValue>; classification?: string; classificationSource?: 'override' }
const camel = (k: string): string => (k === 'external_ref' ? 'externalRef' : k);
const fail = (problems: FieldProblem[]): never => { throw Object.assign(new Error('VALIDATION_FAILED'), { fields: problems }); };

/** Checks a change and returns what to write plus the names of the fields it touches. Metadata keys with null are removed; the others are set. */
export function checkUpdate(body: unknown, current: Record<string, MetadataValue>): { patch: DocumentPatch; changed: string[] } {
  if (typeof body !== 'object' || body === null || Array.isArray(body)) return fail([{ field: '(body)', problem: 'must be an object' }]);
  const input = body as Record<string, unknown>;
  const problems: FieldProblem[] = Object.keys(input).filter((k) => !KNOWN.has(k)).map((k) => ({ field: k.slice(0, 40), problem: 'unknown field' }));
  const patch: Record<string, unknown> = {};
  const changed: string[] = [];
  for (const [name, rule] of Object.entries(TEXT)) {
    if (!(name in input)) continue;
    const v = input[name];
    if (v === null && rule.clearable) patch[camel(name)] = null;
    else if (typeof v !== 'string' || v.length < 1 || v.length > rule.max) problems.push({ field: name, problem: `must be 1 to ${rule.max} characters${rule.clearable ? ' or null' : ''}` });
    else patch[camel(name)] = v;
    changed.push(name);
  }
  if ('classification' in input) {
    const c = input.classification;
    if (typeof c !== 'string' || !(DOCUMENT_CLASSES as readonly string[]).includes(c)) problems.push({ field: 'classification', problem: `must be one of ${DOCUMENT_CLASSES.join(', ')}` });
    else { patch.classification = c; patch.classificationSource = 'override'; }
    changed.push('classification');
  }
  const attempt = (run: () => void): void => { try { run(); } catch (e) { const f = (e as { fields?: FieldProblem[] }).fields; if (!f) throw e; problems.push(...f); } };
  if ('tags' in input) { attempt(() => { patch.tags = checkTags(input.tags); }); changed.push('tags'); }
  if ('metadata' in input) {
    attempt(() => {
      const m = input.metadata;
      if (typeof m !== 'object' || m === null || Array.isArray(m)) return fail([{ field: 'metadata', problem: 'must be an object of names and values' }]);
      const set = Object.fromEntries(Object.entries(m).filter(([, v]) => v !== null));
      const removed = Object.entries(m).filter(([, v]) => v === null).map(([k]) => k);
      const merged: Record<string, MetadataValue> = { ...current, ...checkMetadata(set) };
      for (const k of removed) delete merged[k];
      if (Object.keys(merged).length > MAX_METADATA_ENTRIES) fail([{ field: 'metadata', problem: `would hold more than ${MAX_METADATA_ENTRIES} entries` }]);
      patch.metadata = merged;
    });
    changed.push('metadata');
  }
  if (!changed.length && !problems.length) problems.push({ field: '(body)', problem: 'names no field to change' });
  return problems.length ? fail(problems) : { patch: patch as DocumentPatch, changed };
}
