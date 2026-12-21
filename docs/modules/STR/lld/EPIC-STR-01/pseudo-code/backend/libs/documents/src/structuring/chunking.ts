/**
 * @file    chunking.ts
 * @module  EPIC-STR-01 AI document structuring
 *
 * @description
 * Large document handling. In plain words: a very large document is cut into chunks of pages that overlap a little, each chunk is worked on alone, and the results are joined into one consistent hierarchy. A heading in the overlap appears once. If one chunk fails it is retried and, when the tries are used up, the failure is reported while the other chunks are kept.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-STR-01-ai-document-structuring-v0.1.md
 * @lld-file      docs/modules/STR/lld/EPIC-STR-01/LLD-EPIC-STR-01-ai-document-structuring-v0.1.md
 * @pseudo-source docs/modules/STR/lld/EPIC-STR-01/pseudo-code/backend/libs/documents/src/structuring/chunking.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-STR01-005
 * @ac       AC-STR-17, AC-STR-18, AC-STR-19, AC-STR-20
 * @contract API-CNT-06
 * @subtask  ST-STR01-005-BE-02
 */


import type { LaidPage } from '../extraction/layout-analysis.policy';
import type { Heading, HeadingResult } from './heading-hierarchy';

export interface ChunkSettings { size: number; overlap: number; retries: number }
export const DEFAULT_CHUNKS: ChunkSettings = { size: 50, overlap: 2, retries: 2 };
export interface Chunk { index: number; from: number; to: number; /** the first page this chunk decides; the overlap before it belongs to the chunk before */ owns: number; pages: LaidPage[] }
export interface ChunkFailure { chunk: number; from: number; to: number; attempts: number; reason: string }
export interface ChunkReport { chunks: number; retried: number; failures: ChunkFailure[] }
export type ChunkProcessor = (chunk: Chunk, base: HeadingResult) => Promise<HeadingResult>;

/** Keeps the settings in a safe range: at least one page per chunk, an overlap smaller than the chunk, retries 0 to 5. */
export function safe(s: Partial<ChunkSettings> | undefined): ChunkSettings {
  const size = Math.max(1, Math.floor(s?.size ?? DEFAULT_CHUNKS.size));
  return { size, overlap: Math.min(size - 1, Math.max(0, Math.floor(s?.overlap ?? DEFAULT_CHUNKS.overlap))), retries: Math.min(5, Math.max(0, Math.floor(s?.retries ?? DEFAULT_CHUNKS.retries))) };
}

/** Cuts the pages into chunks of `size` pages; each chunk starts `overlap` pages before the end of the one before. */
export function chunkPages(pages: readonly LaidPage[], size: number, overlap: number): Chunk[] {
  const out: Chunk[] = [];
  const step = Math.max(1, size - overlap);
  for (let start = 0; start < pages.length; start += step) {
    const part = pages.slice(start, start + size);
    out.push({ index: out.length, from: part[0].page, to: part[part.length - 1].page, owns: out.length ? pages[start + overlap]?.page ?? part[0].page : part[0].page, pages: part });
    if (start + size >= pages.length) break;
  }
  return out;
}

const place = (h: Heading): [number, number] => [h.page, Number(/-b(\d+)$/.exec(h.id)?.[1] ?? 0)];

/**
 * Works through the chunks one by one and joins the results. A heading on an overlap page is decided once, by the chunk before.
 * A chunk that keeps failing is reported and its headings stay as the rules found them; the other chunks are not lost.
 */
export async function structureInChunks(pages: readonly LaidPage[], found: HeadingResult, settings: ChunkSettings, process: ChunkProcessor): Promise<{ found: HeadingResult; report: ChunkReport }> {
  const chunks = chunkPages(pages, settings.size, settings.overlap);
  const report: ChunkReport = { chunks: chunks.length, retried: 0, failures: [] };
  const kept: Heading[] = [];
  for (const c of chunks) {
    const base: HeadingResult = { ...found, headings: found.headings.filter((h) => h.page >= c.from && h.page <= c.to) };
    let result = base, failed: string | null = null, attempts = 0;
    for (; attempts <= settings.retries; attempts += 1) {
      try { result = await process(c, base); failed = null; break; } catch (e) { failed = (e as Error).message || 'chunk failed'; result = base; }
    }
    if (attempts > 0) report.retried += Math.min(attempts, settings.retries);
    if (failed !== null) report.failures.push({ chunk: c.index, from: c.from, to: c.to, attempts: settings.retries + 1, reason: failed });
    kept.push(...result.headings.filter((h) => h.page >= c.owns && h.page <= c.to));
  }
  const unique = [...new Map(kept.map((h) => [h.id, h])).values()].sort((a, b) => { const [pa, ba] = place(a), [pb, bb] = place(b); return pa - pb || ba - bb; });
  let previous = 0;
  const headings = unique.map((h) => { const level = Math.max(1, Math.min(h.level, previous + 1)); previous = level; return level === h.level ? h : { ...h, level }; });
  return { found: headings.length ? { ...found, headings, single: false, note: null } : { ...found, headings: [], single: true }, report };
}
