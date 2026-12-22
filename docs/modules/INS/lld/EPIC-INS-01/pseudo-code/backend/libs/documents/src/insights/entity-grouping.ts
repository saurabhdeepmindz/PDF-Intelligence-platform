/**
 * @file    entity-grouping.ts
 * @module  EPIC-INS-01 AI document understanding and insights
 *
 * @description
 * Grouping of entities. In plain words: the same entity written in different ways (two spellings of a name, a date written two ways, a company with and without Limited) is grouped, but only when it is certain they are one.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-22
 *
 * @lld           LLD-EPIC-INS-01-ai-understanding-and-insights-v0.1.md
 * @lld-file      docs/modules/INS/lld/EPIC-INS-01/LLD-EPIC-INS-01-ai-understanding-and-insights-v0.1.md
 * @pseudo-source docs/modules/INS/lld/EPIC-INS-01/pseudo-code/backend/libs/documents/src/insights/entity-grouping.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-INS01-003
 * @ac       AC-INS-13
 * @contract API-CNT-09, API-CNT-10
 * @subtask  ST-INS01-003-BE-03
 */


import type { EntityKind } from './entity-model';

export interface Groupable { id: string; kind: EntityKind; text: string; normalized: string }
export interface EntityGroup { id: string; kind: EntityKind; canonical: string; entityIds: string[]; variants: string[] }
const SUFFIX = new Set(['ltd', 'limited', 'pvt', 'private', 'inc', 'llp', 'llc', 'corp', 'corporation', 'company', 'co']);
const words = (s: string): string[] => s.toLowerCase().replace(/[^\p{L}\p{N} ]+/gu, ' ').split(/\s+/).filter(Boolean);

/** The key of an organisation: its words without the legal ending. */
const orgKey = (s: string): string => words(s).filter((w) => !SUFFIX.has(w)).join(' ');
/** Two names are one only when the last word is the same and the first words are the same or one is the initial of the other, and no other name with that last word could be meant. */
function sameName(a: string[], b: string[]): boolean {
  if (a.length > 0 && a.join(' ') === b.join(' ')) return true;
  if (a.length < 2 || b.length < 2 || a[a.length - 1] !== b[b.length - 1]) return false;
  const [x, y] = [a[0], b[0]];
  return x === y || (x.length === 1 && y.startsWith(x)) || (y.length === 1 && x.startsWith(y));
}

/** Groups the entities of the same kind that are certainly one; every entity ends up in exactly one group. */
export function groupEntities(list: readonly Groupable[]): EntityGroup[] {
  const groups: EntityGroup[] = [];
  const keyed = new Map<string, EntityGroup>();
  const names: Array<{ words: string[]; group: EntityGroup }> = [];
  for (const e of list) {
    const key = e.kind === 'person' ? '' : `${e.kind}|${e.kind === 'organisation' ? orgKey(e.normalized) : e.normalized.toLowerCase()}`;
    let g = key ? keyed.get(key) : undefined;
    if (!g && e.kind === 'person') {
      const w = words(e.normalized);
      const near = [...new Set(names.filter((n) => sameName(n.words, w)).map((n) => n.group))];
      const fits = near.filter((grp) => names.filter((n) => n.group === grp).every((n) => sameName(n.words, w)));
      if (near.length === 1 && fits.length === 1) g = fits[0];   // only when there is exactly one name it could be, and every name already in the group agrees
      if (!g) { g = { id: `g${groups.length + 1}`, kind: e.kind, canonical: e.normalized, entityIds: [], variants: [] }; groups.push(g); }
      names.push({ words: w, group: g });
    } else if (!g) {
      g = { id: `g${groups.length + 1}`, kind: e.kind, canonical: e.normalized, entityIds: [], variants: [] };
      groups.push(g); keyed.set(key, g);
    }
    g.entityIds.push(e.id);
    if (!g.variants.includes(e.text)) g.variants.push(e.text);
    if (e.normalized.length > g.canonical.length) g.canonical = e.normalized;
  }
  return groups;
}
