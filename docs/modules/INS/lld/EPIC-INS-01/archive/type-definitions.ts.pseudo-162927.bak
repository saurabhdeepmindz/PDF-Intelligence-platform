/**
 * @file    type-definitions.ts
 * @module  EPIC-INS-01 AI document understanding and insights
 *
 * @description
 * The types of a request. In plain words: reads the types a tenant names, in a query (invoice:finance,contract) or in a body ({name, category, keywords}), and says in plain words what is wrong; the types are the tenant's own for this request and are never shared.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-22
 *
 * @lld           LLD-EPIC-INS-01-ai-understanding-and-insights-v0.1.md
 * @lld-file      docs/modules/INS/lld/EPIC-INS-01/LLD-EPIC-INS-01-ai-understanding-and-insights-v0.1.md
 * @pseudo-source docs/modules/INS/lld/EPIC-INS-01/pseudo-code/backend/libs/documents/src/insights/type-definitions.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-INS01-001
 * @ac       AC-INS-01, AC-INS-04, AC-SEC-INS-02
 * @contract API-CNT-09, API-CNT-10
 * @subtask  ST-INS01-001-BE-05
 */


import type { TypeDefinition } from './classification-model';

export const MAX_TYPES = 20, MAX_NAME = 48, MAX_KEYWORDS = 10, MAX_KEYWORD = 32;
export const DEFAULT_MIN_CONFIDENCE = 0.6;
export type Problem = { field: string; problem: string };
const LABEL = /^[\p{L}\p{N}][\p{L}\p{N} _\-/&.]*$/u;

function one(name: unknown, category: unknown, keywords: unknown, at: string, out: Problem[]): TypeDefinition | undefined {
  const n = typeof name === 'string' ? name.trim() : '';
  if (!n || n.length > MAX_NAME || !LABEL.test(n)) { out.push({ field: `${at}name`, problem: `give a name of 1 to ${MAX_NAME} letters, digits, spaces or - _ / & .` }); return undefined; }
  const c = category === undefined || category === null ? null : typeof category === 'string' ? category.trim() : '';
  if (c !== null && (!c || c.length > MAX_NAME || !LABEL.test(c))) { out.push({ field: `${at}category`, problem: `give a category of 1 to ${MAX_NAME} letters, digits, spaces or - _ / & .` }); return undefined; }
  const list = keywords === undefined ? [] : Array.isArray(keywords) ? keywords : null;
  if (!list || list.length > MAX_KEYWORDS || list.some((k) => typeof k !== 'string' || k.trim().length < 3 || k.length > MAX_KEYWORD)) { out.push({ field: `${at}keywords`, problem: `give at most ${MAX_KEYWORDS} words of 3 to ${MAX_KEYWORD} characters` }); return undefined; }
  return { name: n, category: c, keywords: (list as string[]).map((k) => k.trim()) };
}

function checked(found: Array<TypeDefinition | undefined>, out: Problem[], field: string): TypeDefinition[] {
  const defs = found.filter((d): d is TypeDefinition => !!d);
  const seen = new Set<string>();
  for (const d of defs) { const k = d.name.toLowerCase(); if (seen.has(k)) out.push({ field, problem: `the type "${d.name}" is named twice` }); seen.add(k); }
  return defs;
}

/** From a query: `invoice:finance,contract,receipt:finance` (a name, then an optional category). */
export function typesFromQuery(text: unknown): TypeDefinition[] | Problem[] {
  const out: Problem[] = [];
  if (typeof text !== 'string' || !text.trim()) return [{ field: 'types', problem: 'name the types of documents to choose from, for example types=invoice:finance,contract' }];
  const parts = text.split(',');
  if (parts.length > MAX_TYPES) return [{ field: 'types', problem: `name at most ${MAX_TYPES} types` }];
  const defs = checked(parts.map((p, i) => { const [n, ...rest] = p.split(':'); return one(n, rest.length ? rest.join(':') : null, undefined, `types[${i}].`, out); }), out, 'types');
  return out.length ? out : defs;
}

/** From a body: `[{name, category?, keywords?}]`. */
export function typesFromBody(list: unknown): TypeDefinition[] | Problem[] {
  const out: Problem[] = [];
  if (!Array.isArray(list) || list.length === 0) return [{ field: 'types', problem: 'name the types of documents to choose from (a list of {name, category, keywords})' }];
  if (list.length > MAX_TYPES) return [{ field: 'types', problem: `name at most ${MAX_TYPES} types` }];
  const defs = checked(list.map((t, i) => {
    if (typeof t !== 'object' || t === null || Array.isArray(t)) { out.push({ field: `types[${i}]`, problem: 'give an object with a name' }); return undefined; }
    const o = t as Record<string, unknown>;
    const extra = Object.keys(o).filter((k) => !['name', 'category', 'keywords'].includes(k));
    if (extra.length) { out.push({ field: `types[${i}].${extra[0]}`, problem: 'this field is not part of the contract' }); return undefined; }
    return one(o.name, o.category, o.keywords, `types[${i}].`, out);
  }), out, 'types');
  return out.length ? out : defs;
}

export const isProblems = (x: TypeDefinition[] | Problem[]): x is Problem[] => x.length > 0 && 'field' in (x[0] as object);
