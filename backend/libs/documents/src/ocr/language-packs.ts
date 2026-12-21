/**
 * @file    language-packs.ts
 * @module  EPIC-OCR-01 OCR processing and the engines and storage settings
 *
 * @description
 * The language packs of text recognition. In plain words: the platform knows a list of languages (including the Indian languages) with the script of each; an engine says which packs it has active; the languages of a request come from the request, else from the tenant setting; a language with no active pack is refused with the list of the languages that are available; the language of a recognised word is the one requested language whose script the word is written in, and is left empty when that cannot be told.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-OCR-01-ocr-and-engines-v0.1.md
 * @lld-file      docs/modules/OCR/lld/EPIC-OCR-01/LLD-EPIC-OCR-01-ocr-and-engines-v0.1.md
 * @pseudo-source docs/modules/OCR/lld/EPIC-OCR-01/pseudo-code/backend/libs/documents/src/ocr/language-packs.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-OCR01-005
 * @ac       AC-OCR-15, AC-OCR-16, AC-OCR-17, AC-OCR-18, AC-SEC-OCR-01, AC-SEC-OCR-02, AC-SEC-OCR-03, AC-SEC-OCR-04
 * @contract API-CNT-08
 * @subtask  ST-OCR01-005-BE-01
 */


import type { FieldRule } from '@pdf/security';
import { scriptOf } from '../extraction/script-language';
import type { Script } from '../extraction/script-language';

/** The languages the platform knows, with the script each is written in. A language is usable only when the engine has an active pack for it. */
export const CATALOGUE: Readonly<Record<string, { name: string; script: Script }>> = {
  en: { name: 'English', script: 'latin' }, hi: { name: 'Hindi', script: 'devanagari' }, mr: { name: 'Marathi', script: 'devanagari' }, ne: { name: 'Nepali', script: 'devanagari' },
  bn: { name: 'Bengali', script: 'bengali' }, as: { name: 'Assamese', script: 'bengali' }, pa: { name: 'Punjabi', script: 'gurmukhi' }, gu: { name: 'Gujarati', script: 'gujarati' },
  ta: { name: 'Tamil', script: 'tamil' }, te: { name: 'Telugu', script: 'telugu' }, kn: { name: 'Kannada', script: 'kannada' }, ml: { name: 'Malayalam', script: 'malayalam' },
  ur: { name: 'Urdu', script: 'arabic' }, ar: { name: 'Arabic', script: 'arabic' },
};
const CODE = '[a-z]{2,3}';
/** The query of the recognition route for the languages: a list of language codes that replaces the tenant setting for this request. */
export const LANGUAGE_QUERY: Readonly<Record<string, FieldRule>> = { languages: { type: 'string', min: 2, max: 40, pattern: new RegExp(`^${CODE}(,${CODE}){0,9}$`), optional: true } };

/** The languages of a request: those it names, else the tenant's. Throws a message that lists the languages available when one has no active pack. */
export function languagesOf(query: unknown, tenant: readonly string[], active: readonly string[]): string[] {
  const asked = ((query ?? {}) as { languages?: string }).languages;
  const list = [...new Set(asked ? asked.split(',') : tenant)];
  const bad = list.find((c) => !CATALOGUE[c] || !active.includes(c));
  if (bad) throw new Error(`${CATALOGUE[bad] ? `the ${CATALOGUE[bad].name} pack (${bad}) is not active` : `${bad} is not a language the platform knows`} for this ${asked ? 'request' : 'tenant setting'}; available: ${active.join(', ')}`);
  return list;
}

/** The language of a word: the one requested language written in the script of the word; null when none or more than one is. */
export function languageOfWord(text: string, requested: readonly string[]): string | null {
  const script = scriptOf(text);
  if (script === 'unknown') return null;
  const same = requested.filter((c) => CATALOGUE[c]?.script === script);
  return same.length === 1 ? same[0] : null;
}
