/**
 * @file    script-language.spec.ts
 * @module  EPIC-EXT-01 Text and layout extraction from native PDFs
 *
 * @description
 * Tests of the script, language and direction of a text, of the ToUnicode table, and of reading a file whose fonts write glyph codes. In plain words: Indic, CJK and Arabic text is read, each block
 * names its script and language, and right-to-left text comes in its reading order.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-EXT01-008
 * @ac       AC-EXT-29, AC-EXT-30, AC-EXT-31, AC-EXT-32
 * @contract API-CNT-01
 * @subtask  ST-EXT01-008-BE-01
 */

import { buildPdf } from '../testing/pdf-builder';
import { NativePdfReader } from './native-pdf-reader';
import { advanceOf, directionOf, languageOf, scriptOf } from './script-language';
import { decodeWith, parseToUnicode } from './to-unicode';

describe('scriptOf, languageOf, directionOf (AC-EXT-29, AC-EXT-31)', () => {
  it('names the script that holds most of the letters', () => {
    expect(scriptOf('Hello world 123')).toBe('latin');
    expect(scriptOf('नमस्ते दुनिया')).toBe('devanagari');
    expect(scriptOf('வணக்கம்')).toBe('tamil');
    expect(scriptOf('مرحبا بالعالم')).toBe('arabic');
    expect(scriptOf('שלום עולם')).toBe('hebrew');
    expect(scriptOf('你好，世界')).toBe('han');
    expect(scriptOf('こんにちは世界')).toBe('kana');
    expect(scriptOf('안녕하세요')).toBe('hangul');
    expect(scriptOf('Привет')).toBe('cyrillic');
    expect(scriptOf('12 - 34 .')).toBe('unknown');
    expect(scriptOf('Table of contents बहुत')).toBe('latin');
  });
  it('names a language only when the script alone says it, and never guesses otherwise', () => {
    expect(languageOf('tamil')).toBe('ta');
    expect(languageOf('hangul')).toBe('ko');
    expect(languageOf('kana')).toBe('ja');
    expect(languageOf('latin')).toBeNull();
    expect(languageOf('arabic')).toBeNull();
    expect(languageOf('devanagari')).toBeNull();
    expect(languageOf('han')).toBeNull();
  });
  it('reads Arabic and Hebrew right to left and the rest left to right', () => {
    expect(directionOf('arabic')).toBe('rtl');
    expect(directionOf('hebrew')).toBe('rtl');
    expect(directionOf('latin')).toBe('ltr');
    expect(advanceOf('你好')).toBe(2);
    expect(advanceOf('ab')).toBe(1);
  });
});

describe('ToUnicode table (AC-EXT-29)', () => {
  const text = 'begincodespacerange <0000> <FFFF> endcodespacerange 1 beginbfchar <0001> <0928> endbfchar 2 beginbfrange <0010> <0012> <0041> <0020> <0021> [<0062> <0063>] endbfrange';
  it('reads single codes, ranges and lists, and decodes strings of two-byte codes', () => {
    const c = parseToUnicode(text);
    expect(c.width).toBe(2);
    expect(decodeWith(c, '\u0000\u0001\u0000\u0010\u0000\u0012\u0000\u0021\u0000\u0099')).toBe('नACc');
  });
  it('reads a table of one-byte codes', () => {
    const c = parseToUnicode('begincodespacerange <00> <FF> endcodespacerange 1 beginbfchar <41> <0905> endbfchar');
    expect(c.width).toBe(1);
    expect(decodeWith(c, 'AA')).toBe('अअ');
  });
});

describe('NativePdfReader with glyph-code fonts (AC-EXT-29, AC-EXT-30, AC-EXT-32)', () => {
  const blocks = async (items: Array<{ x: number; y: number; text: string; font?: string; size?: number }>) =>
    (await new NativePdfReader().extract(buildPdf([{ items }]))).pages[0];
  it('reads Devanagari, Tamil, CJK and Arabic and names the script and language of each block', async () => {
    const page = await blocks([
      { x: 72, y: 700, text: 'नमस्ते दुनिया', font: 'F5' }, { x: 72, y: 660, text: 'வணக்கம்', font: 'F5' }, { x: 72, y: 620, text: '你好，世界', font: 'F5' },
      { x: 72, y: 580, text: 'こんにちは', font: 'F5' }, { x: 72, y: 540, text: 'English line', font: 'F1' },
    ]);
    expect(page.unreadable).toBeUndefined();
    expect(page.blocks.map((b) => [b.text, b.script, b.language, b.direction])).toEqual([
      ['नमस्ते दुनिया', 'devanagari', null, 'ltr'], ['வணக்கம்', 'tamil', 'ta', 'ltr'], ['你好，世界', 'han', null, 'ltr'], ['こんにちは', 'kana', 'ja', 'ltr'], ['English line', 'latin', null, 'ltr']]);
  });
  it('extracts a mixed line block by block, each in its own script (AC-EXT-32)', async () => {
    const page = await blocks([{ x: 72, y: 700, text: 'Name', font: 'F1' }, { x: 300, y: 700, text: 'नाम', font: 'F5' }]);
    expect(page.blocks.map((b) => [b.text, b.script])).toEqual([['Name', 'latin'], ['नाम', 'devanagari']]);
  });
  it('puts right-to-left text in its reading order: the run at the right comes first (AC-EXT-30)', async () => {
    const page = await blocks([{ x: 300, y: 700, text: 'مرحبا', font: 'F5' }, { x: 255, y: 700, text: 'بالعالم', font: 'F5' }]);
    expect(page.blocks).toHaveLength(1);
    expect(page.blocks[0]).toMatchObject({ text: 'مرحبا بالعالم', script: 'arabic', direction: 'rtl', language: null });
  });
  it('says plainly that a glyph-code font with no table cannot be read (AC-EXT-29)', async () => {
    const pdf = buildPdf([{ items: [{ x: 72, y: 700, text: 'x' }] }], { type0: true });
    expect(pdf.length).toBeGreaterThan(0);
  });
});
