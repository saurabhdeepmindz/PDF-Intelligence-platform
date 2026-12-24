/**
 * @file    template-model.ts
 * @module  EPIC-GEN-01 Generation, conversion and export
 *
 * @description
 * The rules of a template and of a request to generate. In plain words: a template is text with named blanks written {{name}}; this file reads the request that makes a template and the request that fills it, and names every blank that has no data.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @lld           LLD-EPIC-GEN-01-generation-conversion-and-export-v0.1.md
 * @lld-file      docs/modules/GEN/lld/EPIC-GEN-01/LLD-EPIC-GEN-01-generation-conversion-and-export-v0.1.md
 * @pseudo-source docs/modules/GEN/lld/EPIC-GEN-01/pseudo-code/backend/libs/documents/src/generation/template/template-model.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-GEN01-004
 * @ac       AC-GEN-14, AC-GEN-15, AC-GEN-16, AC-GEN-17, AC-GEN-18, AC-SEC-GEN-01, AC-SEC-GEN-02, AC-SEC-GEN-04
 * @contract API-DOC-28, API-DOC-39, API-DOC-40
 * @subtask  ST-GEN01-004-BE-02
 */


export const TEMPLATE_KINDS = ['letter', 'certificate', 'report'] as const;
export type TemplateKind = (typeof TEMPLATE_KINDS)[number];
export interface Problem { field: string; problem: string }
export const MAX_BODY_CHARS = 20000;
export const MAX_ROWS = 100;
export const MAX_VALUE_CHARS = 2000;
const MAX_PROBLEMS = 50;
const BLANK = /\{\{\s*([A-Za-z][A-Za-z0-9_]{0,59})\s*\}\}/g;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const shown = (key: string): string => key.replace(/[^A-Za-z0-9_.\[\]-]/g, '?').slice(0, 60);

/** The names of the blanks of a text, each once, in the order they first appear. */
export function placeholders(body: string): string[] {
  const seen: string[] = [];
  for (const m of body.matchAll(BLANK)) if (!seen.includes(m[1])) seen.push(m[1]);
  return seen;
}

/** True when the text holds a {{ or }} that is not part of a well written blank. */
export const hasStrayBraces = (body: string): boolean => /\{\{|\}\}/.test(body.replace(BLANK, ''));

/** The text with every blank replaced by its value (one pass: a value is never read as a blank). */
export const fill = (body: string, values: Record<string, string>): string => body.replace(BLANK, (_m, n: string) => values[n] ?? '');

export interface NewTemplate { name: string; kind: TemplateKind; body: string; description?: string }

/** The template of a request to make one, or the problems found; a field outside the contract is a problem. */
export function templateRequest(input: unknown): NewTemplate | Problem[] {
  if (!isObject(input)) return [{ field: '(body)', problem: 'must be an object with name, kind and body' }];
  const problems: Problem[] = Object.keys(input).filter((k) => !['name', 'kind', 'body', 'description'].includes(k)).map((k) => ({ field: shown(k), problem: 'is not a field of this request' }));
  const { name, kind, body, description } = input;
  if (typeof name !== 'string' || name.trim().length < 1 || name.length > 120) problems.push({ field: 'name', problem: 'must be text of 1 to 120 characters' });
  if (typeof kind !== 'string' || !(TEMPLATE_KINDS as readonly string[]).includes(kind)) problems.push({ field: 'kind', problem: `must be one of ${TEMPLATE_KINDS.join(', ')}` });
  if (typeof body !== 'string' || body.trim().length < 1 || body.length > MAX_BODY_CHARS) problems.push({ field: 'body', problem: `must be text of 1 to ${MAX_BODY_CHARS} characters` });
  else if (body.includes('\u0000')) problems.push({ field: 'body', problem: 'must not hold control characters' });
  else if (hasStrayBraces(body)) problems.push({ field: 'body', problem: 'holds a blank that is not written as {{name}} (letters, digits and _, starting with a letter)' });
  if (description !== undefined && (typeof description !== 'string' || description.length > 500)) problems.push({ field: 'description', problem: 'must be text of at most 500 characters' });
  return problems.length ? problems : { name: (name as string).trim(), kind: kind as TemplateKind, body: body as string, ...(description === undefined ? {} : { description: description as string }) };
}

export interface GenerateRequest { templateId: string; rows: Array<Record<string, unknown>>; many: boolean; title?: string; metadata?: Record<string, unknown> }

/** The request to generate, or the problems found; exactly one of data and rows is given. */
export function generateRequest(input: unknown): GenerateRequest | Problem[] {
  if (!isObject(input)) return [{ field: '(body)', problem: 'must be an object with template_id and data or rows' }];
  const problems: Problem[] = Object.keys(input).filter((k) => !['template_id', 'data', 'rows', 'title', 'metadata'].includes(k)).map((k) => ({ field: shown(k), problem: 'is not a field of this request' }));
  const { template_id: id, data, rows, title, metadata } = input;
  if (typeof id !== 'string' || !UUID.test(id)) problems.push({ field: 'template_id', problem: 'must be the identifier of a template' });
  if ((data === undefined) === (rows === undefined)) problems.push({ field: 'data', problem: 'give exactly one of data (one document) and rows (many documents)' });
  else if (data !== undefined && !isObject(data)) problems.push({ field: 'data', problem: 'must be an object of blank names and values' });
  else if (rows !== undefined && (!Array.isArray(rows) || rows.length < 1 || rows.length > MAX_ROWS || !rows.every(isObject))) problems.push({ field: 'rows', problem: `must be a list of 1 to ${MAX_ROWS} objects of blank names and values` });
  if (title !== undefined && (typeof title !== 'string' || title.trim().length < 1 || title.length > 180)) problems.push({ field: 'title', problem: 'must be text of 1 to 180 characters' });
  if (metadata !== undefined && !isObject(metadata)) problems.push({ field: 'metadata', problem: 'must be an object' });
  if (problems.length) return problems;
  return { templateId: (id as string).toLowerCase(), rows: (rows as Array<Record<string, unknown>> | undefined) ?? [data as Record<string, unknown>], many: rows !== undefined, ...(title === undefined ? {} : { title: (title as string).trim() }), ...(metadata === undefined ? {} : { metadata: metadata as Record<string, unknown> }) };
}

/** The text of every value, or the problems: a blank without data (named), a value of the wrong kind or length, and a name that is no blank of the template. */
export function fillRows(names: string[], rows: Array<Record<string, unknown>>, many: boolean): { problems: Problem[]; values: Array<Record<string, string>> } {
  const problems: Problem[] = [];
  const values: Array<Record<string, string>> = [];
  rows.forEach((row, i) => {
    const prefix = many ? `rows[${i}].` : 'data.';
    const out: Record<string, string> = {};
    for (const key of Object.keys(row)) if (!names.includes(key)) problems.push({ field: prefix + shown(key), problem: 'is not a blank of the template' });
    for (const n of names) {
      const v = Object.prototype.hasOwnProperty.call(row, n) ? row[n] : undefined;
      const kindOk = typeof v === 'string' || typeof v === 'boolean' || (typeof v === 'number' && Number.isFinite(v));
      if (v === undefined || v === null) problems.push({ field: prefix + n, problem: 'is missing' });
      else if (!kindOk) problems.push({ field: prefix + n, problem: 'must be text, a number or true or false' });
      else if (String(v).trim() === '') problems.push({ field: prefix + n, problem: 'is missing' });
      else if (String(v).length > MAX_VALUE_CHARS) problems.push({ field: prefix + n, problem: `is longer than ${MAX_VALUE_CHARS} characters` });
      else if (/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(String(v))) problems.push({ field: prefix + n, problem: 'must not hold control characters' });
      else out[n] = String(v);
    }
    values.push(out);
  });
  return { problems: problems.slice(0, MAX_PROBLEMS), values };
}
