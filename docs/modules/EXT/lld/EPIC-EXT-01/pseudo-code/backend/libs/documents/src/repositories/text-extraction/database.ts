/**
 * @file    database.ts
 * @module  EPIC-EXT-01 Text and layout extraction from native PDFs
 *
 * @description
 * The store of extracted content on PostgreSQL. In plain words: one row per version of a document, read and kept by tenant; this is the only code that touches the database for this story.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-EXT-01-content-and-layout-extraction-v0.1.md
 * @lld-file      docs/modules/EXT/lld/EPIC-EXT-01/LLD-EPIC-EXT-01-content-and-layout-extraction-v0.1.md
 * @pseudo-source docs/modules/EXT/lld/EPIC-EXT-01/pseudo-code/backend/libs/documents/src/repositories/text-extraction/database.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-EXT01-001
 * @ac       AC-EXT-01, AC-EXT-02, AC-EXT-03, AC-EXT-04, AC-EXT-05, AC-SEC-EXT-01, AC-SEC-EXT-02, AC-SEC-EXT-03, AC-SEC-EXT-04
 * @contract API-CNT-01
 * @subtask  ST-EXT01-001-BE-03
 */


import { Prisma } from '@pdf/db';
import type { PrismaClient } from '@pdf/db';
import type { ContentExtras, PageContent } from '../../extraction/content-model';
import type { ExtractedContentRow, TextExtractionRepository } from './contract';

type Record = { tenantId: string; documentId: string; version: number; engine: string; pageCount: number; pages: Prisma.JsonValue; extras: Prisma.JsonValue; extractedAt: Date };
const rowOf = (r: Record): ExtractedContentRow => ({ tenantId: r.tenantId, documentId: r.documentId, version: r.version, engine: r.engine, pageCount: r.pageCount, pages: r.pages as unknown as PageContent[], extras: (r.extras ?? {}) as ContentExtras, extractedAt: r.extractedAt });

export class PrismaTextExtractionRepository implements TextExtractionRepository {
  constructor(private readonly db: PrismaClient) {}

  async find(tenantId: string, documentId: string, version: number): Promise<ExtractedContentRow | undefined> {
    const r = await this.db.extractedContent.findFirst({ where: { tenantId, documentId, version } });
    return r ? rowOf(r) : undefined;
  }

  async replace(row: Omit<ExtractedContentRow, 'extractedAt'>): Promise<ExtractedContentRow> {
    const data = { engine: row.engine, pageCount: row.pageCount, pages: row.pages as unknown as Prisma.InputJsonValue, extras: row.extras as unknown as Prisma.InputJsonValue };
    return rowOf(await this.db.extractedContent.upsert({ where: { documentId_version: { documentId: row.documentId, version: row.version } }, update: { ...data, extractedAt: new Date() }, create: { tenantId: row.tenantId, documentId: row.documentId, version: row.version, ...data } }));
  }

  async save(row: Omit<ExtractedContentRow, 'extractedAt'>): Promise<ExtractedContentRow> {
    try {
      return rowOf(await this.db.extractedContent.create({ data: { tenantId: row.tenantId, documentId: row.documentId, version: row.version, engine: row.engine, pageCount: row.pageCount, pages: row.pages as unknown as Prisma.InputJsonValue, extras: row.extras as unknown as Prisma.InputJsonValue } }));
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') {
        const first = await this.find(row.tenantId, row.documentId, row.version);
        if (first) return first;
      }
      throw e;
    }
  }
}
