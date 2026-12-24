/**
 * @file    viewer-contrast.ts
 * @module  EPIC-PUB-01 Publishing and viewer
 *
 * @description
 * The reading-colour rule of the viewer theme. In plain words: the text colour and the background colour a tenant chooses must be easy to tell apart (a contrast of at least 4.5 to 1, the WCAG level AA for normal text), so a theme can never make a published document unreadable. {blue}The 4.5 to 1 limit is a suggestion; KCHSL to confirm.{/blue}
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @story   US-PUB01-005
 * @subtask ST-PUB01-005-BE-01
 */

export const MIN_CONTRAST = 4.5;

function channel(v: number): number {
  const c = v / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

/** Relative luminance of a `#RRGGBB` colour. */
function luminance(hex: string): number {
  const n = parseInt(hex.slice(1), 16);
  return 0.2126 * channel((n >> 16) & 255) + 0.7152 * channel((n >> 8) & 255) + 0.0722 * channel(n & 255);
}

/** The contrast ratio (1 to 21) of two `#RRGGBB` colours. */
export function contrastRatio(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

export function readable(text: string, background: string): boolean {
  return contrastRatio(text, background) >= MIN_CONTRAST;
}
