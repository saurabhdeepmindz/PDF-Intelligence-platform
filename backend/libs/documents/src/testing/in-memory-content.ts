/**
 * @file    in-memory-content.ts
 * @module  EPIC-EXT-01 Text and layout extraction from native PDFs
 *
 * @description
 * A stand-in store of extracted content for tests. In plain words: keeps the rows in a list; the first copy kept wins.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-EXT01-001
 * @ac       AC-EXT-01, AC-EXT-02, AC-EXT-03, AC-EXT-04, AC-EXT-05, AC-SEC-EXT-01, AC-SEC-EXT-02, AC-SEC-EXT-03, AC-SEC-EXT-04
 * @contract API-CNT-01
 * @subtask  ST-EXT01-001-BE-03
 */


import type { ExtractedContentRow, TextExtractionRepository } from '../repositories/text-extraction';

export class InMemoryContent implements TextExtractionRepository {
  rows: ExtractedContentRow[] = [];
  async find(tenantId: string, documentId: string, version: number): Promise<ExtractedContentRow | undefined> {
    return this.rows.find((r) => r.tenantId === tenantId && r.documentId === documentId && r.version === version);
  }

  async replace(row: Omit<ExtractedContentRow, 'extractedAt'>): Promise<ExtractedContentRow> {
    this.rows = this.rows.filter((r) => !(r.tenantId === row.tenantId && r.documentId === row.documentId && r.version === row.version));
    const made = { ...row, extractedAt: new Date() };
    this.rows.push(made);
    return made;
  }

  async save(row: Omit<ExtractedContentRow, 'extractedAt'>): Promise<ExtractedContentRow> {
    const first = await this.find(row.tenantId, row.documentId, row.version);
    if (first) return first;
    const made = { ...row, extractedAt: new Date() };
    this.rows.push(made);
    return made;
  }
}
