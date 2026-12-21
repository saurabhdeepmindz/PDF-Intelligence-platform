/**
 * @file    database.ts
 * @module  EPIC-OCR-01 OCR processing and the engines and storage settings
 *
 * @description
 * The database side of the store of text-recognition results (the only code that touches the table; rule B5).
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-OCR-01-ocr-and-engines-v0.1.md
 * @lld-file      docs/modules/OCR/lld/EPIC-OCR-01/LLD-EPIC-OCR-01-ocr-and-engines-v0.1.md
 * @pseudo-source docs/modules/OCR/lld/EPIC-OCR-01/pseudo-code/backend/libs/documents/src/repositories/ocr-results/database.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-OCR01-002
 * @ac       AC-OCR-01, AC-OCR-02, AC-OCR-03, AC-OCR-04, AC-OCR-05, AC-SEC-OCR-01, AC-SEC-OCR-02, AC-SEC-OCR-03, AC-SEC-OCR-04
 * @contract API-CNT-08
 * @subtask  ST-OCR01-002-BE-03
 */


import { Prisma } from '@pdf/db';
import type { PrismaClient } from '@pdf/db';
import type { OcrPage, OcrSettings } from '../../ocr/ocr-model';
import type { OcrResultRow, OcrResultsRepository } from './contract';

type Record = { tenantId: string; documentId: string; version: number; engine: string; settings: Prisma.JsonValue; pageCount: number; pages: Prisma.JsonValue; recognisedAt: Date };
const rowOf = (r: Record): OcrResultRow => ({ tenantId: r.tenantId, documentId: r.documentId, version: r.version, engine: r.engine, settings: (r.settings ?? {}) as OcrSettings, pageCount: r.pageCount, pages: r.pages as unknown as OcrPage[], recognisedAt: r.recognisedAt });

export class PrismaOcrResultsRepository implements OcrResultsRepository {
  constructor(private readonly db: PrismaClient) {}

  async find(tenantId: string, documentId: string, version: number): Promise<OcrResultRow | undefined> {
    const r = await this.db.ocrResult.findFirst({ where: { tenantId, documentId, version } });
    return r ? rowOf(r) : undefined;
  }

  async store(row: Omit<OcrResultRow, 'recognisedAt'>): Promise<OcrResultRow> {
    const data = { engine: row.engine, settings: row.settings as unknown as Prisma.InputJsonValue, pageCount: row.pageCount, pages: row.pages as unknown as Prisma.InputJsonValue };
    return rowOf(await this.db.ocrResult.upsert({ where: { documentId_version: { documentId: row.documentId, version: row.version } }, update: { ...data, recognisedAt: new Date() }, create: { tenantId: row.tenantId, documentId: row.documentId, version: row.version, ...data } }));
  }
}
