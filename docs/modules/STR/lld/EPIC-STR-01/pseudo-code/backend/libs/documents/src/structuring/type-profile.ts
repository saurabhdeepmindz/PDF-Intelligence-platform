/**
 * @file    type-profile.ts
 * @module  EPIC-STR-01 AI document structuring
 *
 * @description
 * Document templates and type profiles. In plain words: a tenant describes a kind of document (policy, contract, tender, bye-law) by the words its headings start with (Article, Clause, Whereas, Schedule) and the level each gets. The platform uses the profile to find the headings the general rules cannot, and records which profile version was used. Only plain words are accepted, never patterns, so a profile cannot slow the platform down.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-STR-01-ai-document-structuring-v0.1.md
 * @lld-file      docs/modules/STR/lld/EPIC-STR-01/LLD-EPIC-STR-01-ai-document-structuring-v0.1.md
 * @pseudo-source docs/modules/STR/lld/EPIC-STR-01/pseudo-code/backend/libs/documents/src/structuring/type-profile.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-STR01-010
 * @ac       AC-STR-37, AC-STR-38, AC-STR-39, AC-STR-40
 * @contract none
 * @subtask  ST-STR01-010-BE-02
 */


import type { LaidPage } from '../extraction/layout-analysis.policy';
import type { Heading, HeadingResult } from './heading-hierarchy';

export interface ProfileWord { word: string; level: number }
export interface ProfileDefinition { words: ProfileWord[]; flagBelowPercent: number | null }
export interface TypeProfile { code: string; version: number; name: string; docType: string; definition: ProfileDefinition }

export const MAX_WORDS = 50;
export const DOC_TYPES = ['policy', 'contract', 'tender', 'bye-law', 'regulation', 'report', 'manual', 'other'] as const;
const CODE = /^[a-z][a-z0-9-]{1,38}[a-z0-9]$/;
const WORD = /^[A-Za-z0-9][A-Za-z0-9 .-]{0,29}$/;
const MAX_HEADING = 150;

/** The problems of a profile in plain words; an empty list means the profile may be kept. */
export function checkProfile(p: { code: unknown; name: unknown; docType: unknown; definition: unknown }): Array<{ field: string; problem: string }> {
  const out: Array<{ field: string; problem: string }> = [];
  if (typeof p.code !== 'string' || !CODE.test(p.code)) out.push({ field: 'code', problem: 'use 3 to 40 lower-case letters, digits and hyphens, starting with a letter' });
  if (typeof p.name !== 'string' || !p.name.trim() || p.name.length > 80) out.push({ field: 'name', problem: 'give a name of 1 to 80 characters' });
  if (typeof p.docType !== 'string' || !(DOC_TYPES as readonly string[]).includes(p.docType)) out.push({ field: 'doc_type', problem: `use one of ${DOC_TYPES.join(', ')}` });
  const d = p.definition as Partial<ProfileDefinition> | null;
  if (!d || typeof d !== 'object' || !Array.isArray(d.words)) { out.push({ field: 'words', problem: 'give a list of words' }); return out; }
  if (!d.words.length || d.words.length > MAX_WORDS) out.push({ field: 'words', problem: `give 1 to ${MAX_WORDS} words` });
  const seen = new Set<string>();
  d.words.forEach((w, i) => {
    if (!w || typeof w.word !== 'string' || !WORD.test(w.word)) out.push({ field: `words[${i}].word`, problem: 'use 1 to 30 letters, digits, spaces, dots or hyphens; patterns are not accepted' });
    else if (seen.has(w.word.toLowerCase())) out.push({ field: `words[${i}].word`, problem: 'the word is given twice' });
    else seen.add(w.word.toLowerCase());
    if (!w || !Number.isInteger(w.level) || w.level < 1 || w.level > 6) out.push({ field: `words[${i}].level`, problem: 'use a level from 1 to 6' });
  });
  if (d.flagBelowPercent !== null && d.flagBelowPercent !== undefined && (!Number.isInteger(d.flagBelowPercent) || d.flagBelowPercent < 0 || d.flagBelowPercent > 100)) out.push({ field: 'flag_below', problem: 'use a whole number from 0 to 100' });
  return out;
}

/** The level a text gets from the profile: it starts with one of the words, followed by the end of the text, a digit, a space or a sign (so `Article 5` matches `Article` but `Articles` does not). */
export function levelOf(text: string, words: readonly ProfileWord[]): number | null {
  const t = text.trim();
  if (t.length > MAX_HEADING) return null;
  const lower = t.toLowerCase();
  let best: ProfileWord | null = null;
  for (const w of words) {
    const x = w.word.toLowerCase();
    if (!lower.startsWith(x)) continue;
    const next = lower[x.length];
    if (next !== undefined && /\p{L}/u.test(next)) continue;
    if (!best || w.word.length > best.word.length) best = w;
  }
  return best ? best.level : null;
}

/**
 * Applies the profile to the headings the general rules found: a block that starts with a word of the profile is a heading of the level the profile gives,
 * whether the rules took it for one or not. Levels never skip a step afterwards.
 */
export function applyProfile(pages: readonly LaidPage[], found: HeadingResult, profile: TypeProfile): HeadingResult {
  const old = new Map(found.headings.map((h) => [h.id, h]));
  const headings: Heading[] = [];
  for (const p of pages) for (const b of p.blocks) {
    if (b.type === 'header' || b.type === 'footer' || b.type === 'title') continue;
    const level = levelOf(b.text, profile.definition.words), h = old.get(b.id);
    if (level !== null && (h || b.type === 'paragraph' || b.type === 'list')) headings.push(h ? { ...h, level, source: 'profile', confidence: Math.max(h.confidence, 0.9) } : { id: b.id, text: b.text, level, page: p.page, bbox: b.bbox, source: 'profile', number: null, confidence: 0.9, origin: 'rules' });
    else if (h) headings.push(h);
  }
  let before = 0;
  for (const h of headings) { h.level = Math.max(1, Math.min(h.level, before + 1)); before = h.level; }
  return headings.length ? { ...found, headings, single: false, note: null } : found;
}
