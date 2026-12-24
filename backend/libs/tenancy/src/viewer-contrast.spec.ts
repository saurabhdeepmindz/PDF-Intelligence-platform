/**
 * @file    viewer-contrast.spec.ts
 * @module  EPIC-PUB-01 Publishing and viewer
 *
 * @description
 * Tests of the reading-colour rule. In plain words: these tests prove that a text and a background colour are accepted only when they are easy to tell apart.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @story    US-PUB01-005
 * @subtask  ST-PUB01-005-BE-01
 * @ac       AC-PUB-19
 */

import { contrastRatio, readable } from './viewer-contrast';

describe('viewer contrast', () => {
  it('black on white is 21 to 1', () => { expect(contrastRatio('#000000', '#FFFFFF')).toBeCloseTo(21, 0); });
  it('is the same either way round', () => { expect(contrastRatio('#123456', '#FEDCBA')).toBeCloseTo(contrastRatio('#FEDCBA', '#123456'), 6); });
  it('accepts the default pair', () => { expect(readable('#1A1A1A', '#FFFFFF')).toBe(true); });
  it('refuses light grey on white', () => { expect(readable('#CCCCCC', '#FFFFFF')).toBe(false); });
  it('refuses the same colour twice', () => { expect(readable('#336699', '#336699')).toBe(false); });
  it('accepts the limit case #767676 on white (4.54)', () => { expect(readable('#767676', '#FFFFFF')).toBe(true); });
});
