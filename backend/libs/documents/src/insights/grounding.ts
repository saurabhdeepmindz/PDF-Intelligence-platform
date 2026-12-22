/**
 * @file    grounding.ts
 * @module  EPIC-INS-01 AI document understanding and insights
 *
 * @description
 * The grounding of an AI statement. In plain words: checks that a statement of a model stands where the model says it stands in the document; a statement that cannot be tied to the text is left out and counted, never given.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 * @lld           LLD-EPIC-INS-01-ai-understanding-and-insights-v0.1.md
 * @lld-file      docs/modules/INS/lld/EPIC-INS-01/LLD-EPIC-INS-01-ai-understanding-and-insights-v0.1.md
 * @pseudo-source docs/modules/INS/lld/EPIC-INS-01/pseudo-code/backend/libs/documents/src/insights/grounding.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-INS01-010
 * @ac       AC-INS-41, AC-INS-42, AC-INS-43
 * @contract API-CNT-09, API-CNT-10, API-CNT-11, API-CNT-12
 * @subtask  ST-INS01-010-BE-01
 */


/** How many statements were checked and how many were left out because they could not be tied to the text. */
export interface Grounding { checked: number; dropped: number }
export const NOT_TIED = 'a statement of the model could not be tied to the text of the document and was left out';
const norm = (t: string): string => t.replace(/\s+/g, ' ').trim();

/** True when the quoted text stands in the block text at the place given (start and end of the characters), whatever the spacing. */
export const tied = (blockText: string, start: number, end: number, quoted: string): boolean =>
  Number.isInteger(start) && Number.isInteger(end) && start >= 0 && end > start && end <= blockText.length && quoted.trim().length > 0 && norm(blockText.slice(start, end)) === norm(quoted);

/** The place of the quoted text in the block text, or null when it does not stand there. */
export function locate(blockText: string, quoted: string): [number, number] | null {
  const i = blockText.indexOf(quoted);
  return quoted.trim().length > 0 && i >= 0 ? [i, i + quoted.length] : null;
}

/** The count of a check: `kept` of `checked` statements stand in the text. */
export const tally = (checked: number, kept: number): Grounding => ({ checked, dropped: checked - kept });
