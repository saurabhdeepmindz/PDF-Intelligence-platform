/**
 * @file    native-pdf-reader.ts
 * @module  EPIC-EXT-01 Text and layout extraction from native PDFs
 *
 * @description
 * The light reader of native PDFs. In plain words: finds the pages of a file, reads the text instructions of each page, and gives back the text in reading order with its place on the page; a page it cannot read is reported with the reason and the other pages carry on. It is the engine that stands in until a fuller engine is chosen.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-EXT-01-content-and-layout-extraction-v0.1.md
 * @lld-file      docs/modules/EXT/lld/EPIC-EXT-01/LLD-EPIC-EXT-01-content-and-layout-extraction-v0.1.md
 * @pseudo-source docs/modules/EXT/lld/EPIC-EXT-01/pseudo-code/backend/libs/documents/src/extraction/native-pdf-reader.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-EXT01-001
 * @ac       AC-EXT-01, AC-EXT-02, AC-EXT-03, AC-EXT-04, AC-EXT-05, AC-SEC-EXT-01, AC-SEC-EXT-02, AC-SEC-EXT-03, AC-SEC-EXT-04
 * @contract API-CNT-01
 * @subtask  ST-EXT01-001-BE-02
 */


import { interpret } from './content-stream';
import { destinationResolver } from './destinations';
import { footnoteLinks } from './footnote-links';
import { readLinks } from './link-reader';
import { readOutline } from './outline-reader';
import { readFormulae } from './formula-reader';
import { readProperties } from './properties-reader';
import { decodeWith, parseToUnicode } from './to-unicode';
import type { CharacterMap } from './to-unicode';
import { directionOf, languageOf, scriptOf } from './script-language';
import type { Run } from './content-stream';
import { ENGINE, ContentUnreadable } from './content-model';
import type { ContentExtractorPort, ExtractedPages, FontSignals, FormulaItem, LinkItem, PageContent, TextBlock } from './content-model';
import { catalogOf, decoded, readObjects, refs, value } from './pdf-objects';
import type { PdfObject } from './pdf-objects';

const MAX_PAGES = 3000;
const WIN_ANSI: Record<number, string> = { 0x80: '€', 0x82: '‚', 0x83: 'ƒ', 0x84: '„', 0x85: '…', 0x86: '†', 0x87: '‡', 0x88: 'ˆ', 0x89: '‰', 0x8a: 'Š', 0x8b: '‹', 0x8c: 'Œ', 0x8e: 'Ž', 0x91: '‘', 0x92: '’', 0x93: '“', 0x94: '”', 0x95: '•', 0x96: '–', 0x97: '—', 0x98: '˜', 0x99: '™', 0x9a: 'š', 0x9b: '›', 0x9c: 'œ', 0x9e: 'ž', 0x9f: 'Ÿ' };
const SIMPLE = /\/(Type1|TrueType|MMType1|Type3)\b/;
const round = (n: number): number => Math.round(n * 100) / 100;

/** What a font resource says about the look of its text; the colour comes from the page instructions. */
export type FontInfo = Omit<FontSignals, 'color'>;
const UNKNOWN_FONT: FontInfo = { typeface: 'unknown', bold: false, italic: false };
interface Inherited { resources?: string; box?: string }
interface PageRef { obj: PdfObject; inherited: Inherited }

/** The look that most of the characters of the group have. */
function dominant(group: Run[], info: (font: string) => FontInfo): FontSignals {
  const weight = new Map<string, { s: FontSignals; n: number }>();
  for (const r of group) {
    const s: FontSignals = { ...info(r.font), color: r.color };
    const key = `${s.typeface}|${s.bold}|${s.italic}|${s.color}`;
    weight.set(key, { s, n: (weight.get(key)?.n ?? 0) + r.text.length });
  }
  return [...weight.values()].sort((a, b) => b.n - a.n)[0].s;
}

/** The reading order of a page: lines from the top down, and the pieces of a line from left to right; a wide gap starts a new block. */
/** The script, the language (when the script names it) and the direction of a text. */
function tongue(text: string): Pick<TextBlock, 'script' | 'language' | 'direction'> {
  const script = scriptOf(text);
  return { script, language: languageOf(script), direction: directionOf(script) };
}

export function blocksOf(runs: Run[], height: number, left: number, bottom: number, info: (font: string) => FontInfo = () => UNKNOWN_FONT): TextBlock[] {
  const turned = runs.filter((r) => r.angle % 90 !== 0);
  const sorted = runs.filter((r) => r.angle % 90 === 0).sort((a, b) => b.y - a.y || a.x - b.x);
  const lines: Run[][] = [];
  for (const r of sorted) {
    const line = lines[lines.length - 1];
    if (line && Math.abs(line[0].y - r.y) <= 0.5 * Math.max(line[0].size, r.size, 1)) line.push(r); else lines.push([r]);
  }
  const blocks: TextBlock[] = [];
  for (const line of lines) {
    line.sort((a, b) => a.x - b.x);
    let group: Run[] = [];
    const flush = (): void => {
      if (!group.length) return;
      let text = '', end = group[0].x;
      const rtl = directionOf(scriptOf(group.map((r) => r.text).join(''))) === 'rtl';
      if (rtl) { let at = group[group.length - 1].x + group[group.length - 1].width; for (const r of [...group].reverse()) { text += (text && at - (r.x + r.width) > 0.2 * r.size ? ' ' : '') + r.text; at = r.x; } end = group[group.length - 1].x + group[group.length - 1].width; }
      else for (const r of group) { text += (text && r.x - end > 0.2 * r.size ? ' ' : '') + r.text; end = r.x + r.width; }
      const size = Math.max(...group.map((r) => r.size));
      const x = group[0].x - left, base = group[0].y - bottom;
      blocks.push({ text: text.replace(/\s+/g, ' ').trim(), bbox: { x: round(x), y: round(height - base - 0.8 * size), width: round(end - group[0].x), height: round(size) }, size: round(size), font: dominant(group, info), ...tongue(text.replace(/\s+/g, ' ').trim()) });
      group = [];
    };
    for (const r of line) {
      const last = group[group.length - 1];
      if (last && r.x - (last.x + last.width) > 2 * Math.max(last.size, r.size)) flush();
      group.push(r);
    }
    flush();
  }
  for (const r of turned) blocks.push({ text: r.text.replace(/\s+/g, ' ').trim(), bbox: { x: round(r.x - left), y: round(height - (r.y - bottom) - 0.8 * r.size), width: round(r.width), height: round(r.size) }, size: round(r.size), font: dominant([r], info), angle: r.angle, ...tongue(r.text.replace(/\s+/g, ' ').trim()) });
  return blocks.filter((b) => b.text);
}

export class NativePdfReader implements ContentExtractorPort {
  readonly engine = ENGINE;

  async extract(bytes: Buffer): Promise<ExtractedPages> {
    if (bytes.subarray(0, 1024).indexOf('%PDF-') < 0) throw new ContentUnreadable('is not a PDF file');
    const text = bytes.toString('latin1');
    if (/\/Encrypt\s*(\d+\s+\d+\s+R|<<)/.test(text)) throw new ContentUnreadable('is protected with a password; open it first');
    const objects = readObjects(bytes);
    const refsOfPages = this.pageList(objects, text).slice(0, MAX_PAGES);
    const nums = refsOfPages.map((p) => p.obj.num);
    const resolve = destinationResolver(objects, catalogOf(objects, text)?.dict ?? '', nums);
    const links: LinkItem[] = [], formulae: FormulaItem[] = [];
    const pages = refsOfPages.map((p, i) => this.page(objects, p, i + 1, resolve, links, formulae));
    return { engine: ENGINE, pages, extras: { outline: readOutline(objects, text, nums), links, properties: readProperties(objects, text, pages[0]), formulae } };
  }

  private pageList(objects: Map<number, PdfObject>, text: string): PageRef[] {
    const out: PageRef[] = [];
    const seen = new Set<number>();
    const walk = (num: number, inherited: Inherited, depth: number): void => {
      const o = objects.get(num);
      if (!o || seen.has(num) || depth > 32) return;
      seen.add(num);
      const here: Inherited = { resources: value(o.dict, 'Resources') ?? inherited.resources, box: value(o.dict, 'MediaBox') ?? inherited.box };
      const kids = value(o.dict, 'Kids');
      if (kids !== undefined && !/\/Type\s*\/Page(?![A-Za-z])/.test(o.dict)) { for (const k of refs(kids)) walk(k, here, depth + 1); return; }
      out.push({ obj: o, inherited: here });
    };
    const rootNum = [...text.matchAll(/\/Root\s+(\d+)\s+\d+\s+R/g)].pop()?.[1];
    const pagesNum = /\/Pages\s+(\d+)\s+\d+\s+R/.exec(objects.get(Number(rootNum))?.dict ?? '')?.[1];
    if (pagesNum) walk(Number(pagesNum), {}, 0);
    if (!out.length) {
      for (const o of [...objects.values()].sort((a, b) => a.num - b.num)) if (/\/Type\s*\/Page(?![A-Za-z])/.test(o.dict)) out.push({ obj: o, inherited: { resources: value(o.dict, 'Resources'), box: value(o.dict, 'MediaBox') } });
    }
    return out;
  }

  /** The typeface, weight and style a font resource names: from its name, its descriptor flags and its weight. */
  private info(objects: Map<number, PdfObject>, dict: string | undefined): FontInfo {
    if (!dict) return UNKNOWN_FONT;
    const name = (value(dict, 'BaseFont') ?? '').replace(/^\//, '').replace(/#([0-9a-f]{2})/gi, (_m, h: string) => String.fromCharCode(parseInt(h, 16))).replace(/^[A-Z]{6}\+/, '');
    const d = this.resolve(objects, value(dict, 'FontDescriptor'));
    const flags = Number(value(d, 'Flags') ?? 0) || 0, weight = Number(value(d, 'FontWeight') ?? 0) || 0, angle = Number(value(d, 'ItalicAngle') ?? 0) || 0;
    return { typeface: name || 'unknown', bold: /bold|black|heavy|semibold|demi/i.test(name) || (flags & 0x40000) !== 0 || weight >= 600, italic: /italic|oblique/i.test(name) || (flags & 0x40) !== 0 || angle !== 0 };
  }

  private resolve(objects: Map<number, PdfObject>, v: string | undefined): string {
    const r = v && /^(\d+)\s+\d+\s+R$/.exec(v.trim());
    return r ? objects.get(Number(r[1]))?.dict ?? '' : v ?? '';
  }

  private page(objects: Map<number, PdfObject>, p: PageRef, number: number, resolve: (dest: string | undefined) => number, links: LinkItem[], formulae: FormulaItem[]): PageContent {
    const box = (/\[([^\]]*)\]/.exec(this.resolve(objects, p.inherited.box))?.[1] ?? '0 0 612 792').trim().split(/\s+/).map(Number);
    const ok = box.length === 4 && box.every(Number.isFinite);
    const [x0, y0, x1, y1] = ok ? box : [0, 0, 612, 792];
    const width = round(Math.abs(x1 - x0)), height = round(Math.abs(y1 - y0));
    const resources = this.resolve(objects, p.inherited.resources);
    const fonts = new Map<string, string>();
    const fontDict = this.resolve(objects, value(resources, 'Font'));
    for (const m of fontDict.matchAll(/\/([^\s/<>[\]()]+)\s+(\d+)\s+\d+\s+R/g)) fonts.set(m[1], objects.get(Number(m[2]))?.dict ?? '');
    const reasons: string[] = [];
    let content = '';
    for (const n of refs(value(p.obj.dict, 'Contents'))) {
      const s = objects.get(n);
      const d = s ? decoded(s) : undefined;
      if (d) content += `${d.toString('latin1')}\n`; else if (s) reasons.push('its content uses a compression that the light reader does not open');
    }
    const maps = new Map<string, CharacterMap | undefined>();
    const mapOf = (font: string): CharacterMap | undefined => {
      if (!maps.has(font)) {
        const s = objects.get(refs(value(fonts.get(font) ?? '', 'ToUnicode'))[0] ?? -1);
        const d = s ? decoded(s) : undefined;
        maps.set(font, d ? parseToUnicode(d.toString('latin1')) : undefined);
      }
      return maps.get(font);
    };
    const decode = (font: string, raw: string): string | undefined => {
      const dict = fonts.get(font);
      const cmap = mapOf(font);
      if (cmap) return decodeWith(cmap, raw);
      if (dict !== undefined && !SIMPLE.test(dict)) return undefined;
      if (dict !== undefined && /\/Differences/.test(dict)) return undefined;
      let out = '';
      for (const ch of raw) { const c = ch.charCodeAt(0); out += c < 32 && c !== 9 ? '' : (WIN_ANSI[c] ?? ch); }
      return out;
    };
    const { runs, unread, rules } = interpret(content, decode);
    if (unread.size) reasons.push(`part of the text uses a font encoding that the light reader cannot decode (${[...unread].slice(0, 3).join(', ')})`);
    const [left, bottom] = [Math.min(x0, x1), Math.min(y0, y1)];
    const page: PageContent = { page: number, width, height, blocks: blocksOf(runs, height, left, bottom, (f) => this.info(objects, fonts.get(f))) };
    links.push(...readLinks(objects, p.obj.dict, number, { height, left, bottom }, runs, resolve), ...footnoteLinks(number, runs, page.blocks, height, left, bottom));
    if (reasons.length) page.unreadable = reasons.join('; ');
    formulae.push(...readFormulae(number, runs, rules, height, left, bottom, reasons.length > 0));
    return page;
  }
}
