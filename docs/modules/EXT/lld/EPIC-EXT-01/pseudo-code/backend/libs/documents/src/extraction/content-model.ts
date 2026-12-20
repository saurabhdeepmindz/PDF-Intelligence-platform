/**
 * @file    content-model.ts
 * @module  EPIC-EXT-01 Text and layout extraction from native PDFs
 *
 * @description
 * The shapes of extracted content. In plain words: a page has a size and a list of text blocks; each block has its text and its place on the page (a box in points, measured from the top left corner of the page); the engine that reads a file is a port, so another engine can replace the light reader without a change in the answer.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-EXT-01-content-and-layout-extraction-v0.1.md
 * @lld-file      docs/modules/EXT/lld/EPIC-EXT-01/LLD-EPIC-EXT-01-content-and-layout-extraction-v0.1.md
 * @pseudo-source docs/modules/EXT/lld/EPIC-EXT-01/pseudo-code/backend/libs/documents/src/extraction/content-model.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-EXT01-001
 * @ac       AC-EXT-01, AC-EXT-02, AC-EXT-03, AC-EXT-04, AC-EXT-05, AC-SEC-EXT-01, AC-SEC-EXT-02, AC-SEC-EXT-03, AC-SEC-EXT-04
 * @contract API-CNT-01
 * @subtask  ST-EXT01-001-BE-02
 */


export const ENGINE = 'native-light-9';
/** The unit and the origin of every position, so that any viewer can place a highlight exactly. */
export const POSITION_UNIT = 'pt';
export const POSITION_ORIGIN = 'top-left';

export interface BoundingBox { x: number; y: number; width: number; height: number }
/** What the file says about the look of a piece of text: the typeface name, weight, style and colour (as #rrggbb). The size is on the block. */
export interface FontSignals { typeface: string; bold: boolean; italic: boolean; color: string }
/** `angle` is the turn of the text in degrees, left out (0) for ordinary text. */
/** The script of a block (latin, devanagari, arabic, han and so on; unknown when it has no letters), the language when the script alone names it, and rtl for right-to-left text. */
export interface TextBlock { text: string; bbox: BoundingBox; size: number; font: FontSignals; angle?: number; script?: string; language?: string | null; direction?: 'ltr' | 'rtl' }
/** One page. `unreadable` is the plain reason when the page, or part of it, could not be read; the blocks that could be read are still given. */
export interface PageContent { page: number; width: number; height: number; blocks: TextBlock[]; unreadable?: string }
/** One bookmark: its title, its level (1 is the top) and the page it leads to (0 when the target is not a page of this file). */
export interface OutlineItem { title: string; level: number; page: number }
/** A heading of the tagged structure of the file. */
export interface TagHeading { role: string; level: number; page: number; title?: string }
/** What the file says about its own structure: the bookmarks, or failing that the tagged headings, or nothing. */
export interface OutlineInfo { source: 'bookmarks' | 'tags' | 'none'; items: OutlineItem[]; tagged: boolean; tagHeadings: TagHeading[] }
/**
 * A link or reference, with the page and the place of the text it is attached to. An external link names its address and scheme and is never opened; an internal link names the page it leads to;
 * a footnote anchor carries the text of its note.
 */
export interface LinkItem { kind: 'external' | 'internal' | 'footnote'; page: number; bbox: BoundingBox; text: string; target: string | null; targetPage?: number; scheme?: string }
/** What belongs to the whole document and not to a page. */
/**
 * What the file says about itself. A property the file does not carry is null (shown as not available) and is never guessed. Dates are written as ISO 8601 text.
 */
export interface DocumentProperties { title: string | null; author: string | null; subject: string | null; keywords: string | null; creator: string | null; producer: string | null;
  created: string | null; modified: string | null; language: string | null; pdfVersion: string | null; pageSize: { width: number; height: number; unit: 'pt' } | null }
/**
 * A formula found on a page, with its place. `text` is the characters as read; `latex` keeps the structure (powers, indices, fractions) and is null when the formula could not be read with
 * confidence: it is then marked for review and not guessed.
 */
export interface FormulaItem { page: number; bbox: BoundingBox; text: string; latex: string | null; structure: string[]; confidence: number; needsReview: boolean; reason: string | null }
export interface ContentExtras { outline?: OutlineInfo; links?: LinkItem[]; properties?: DocumentProperties; formulae?: FormulaItem[] }
export interface ExtractedPages { engine: string; pages: PageContent[]; extras?: ContentExtras }

/** The engine that reads the text and its places from the bytes of a PDF. Another engine can replace the light reader; only this shape is relied on. */
export interface ContentExtractorPort { readonly engine: string; extract(bytes: Buffer): Promise<ExtractedPages> }

/** The file cannot be read at all (for example it is protected by a password); `reason` is plain words for the caller. */
export class ContentUnreadable extends Error {
  constructor(readonly reason: string) { super('CONTENT_UNREADABLE'); }
}

export interface ExtractedContentRow { tenantId: string; documentId: string; version: number; engine: string; pageCount: number; pages: PageContent[]; extras: ContentExtras; extractedAt: Date }
