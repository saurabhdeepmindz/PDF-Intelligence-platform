/**
 * @file    database.ts
 * @module  EPIC-OCR-01 OCR processing and the engines and storage settings
 *
 * @description
 * The database side of the store of the text-recognition engines (the only code that touches the table; rule B5).
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-OCR-01-ocr-and-engines-v0.1.md
 * @lld-file      docs/modules/OCR/lld/EPIC-OCR-01/LLD-EPIC-OCR-01-ocr-and-engines-v0.1.md
 * @pseudo-source docs/modules/OCR/lld/EPIC-OCR-01/pseudo-code/backend/libs/documents/src/repositories/pluggable-ocr-engines/database.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-OCR01-008
 * @ac       AC-OCR-28, AC-OCR-29, AC-SEC-PADM-22-01, AC-SEC-PADM-22-02, AC-SEC-PADM-22-03, AC-SEC-PADM-22-04, AC-SEC-PADM-22-06
 * @contract API-ENG-01, API-ENG-02, API-ENG-03
 * @subtask  ST-OCR01-008-BE-03
 */


import { Prisma } from '@pdf/db';
import type { PrismaClient } from '@pdf/db';
import type { EngineKind } from '../../ocr/engine-rules';
import type { EnginePatch, EngineRow, PluggableOcrEnginesRepository } from './contract';

type Record_ = { id: string; code: string; kind: string; name: string; settings: unknown; secretSealed: string | null; enabled: boolean; isDefault: boolean; lastTestOk: boolean | null; lastTestMessage: string | null; lastTestAt: Date | null; createdAt: Date; updatedAt: Date };
const rowOf = (r: Record_): EngineRow => ({
  id: r.id, code: r.code, kind: r.kind as EngineKind, name: r.name, settings: (r.settings ?? {}) as Record<string, unknown>, ...(r.secretSealed ? { secretSealed: r.secretSealed } : {}), enabled: r.enabled, isDefault: r.isDefault,
  ...(r.lastTestOk !== null && r.lastTestAt ? { lastTest: { ok: r.lastTestOk, message: r.lastTestMessage ?? '', at: r.lastTestAt } } : {}), createdAt: r.createdAt, updatedAt: r.updatedAt,
});

export class PrismaPluggableOcrEnginesRepository implements PluggableOcrEnginesRepository {
  constructor(private readonly db: PrismaClient) {}

  async list(limit: number, after?: { name: string; id: string }) {
    const rows = await this.db.ocrEngine.findMany({
      where: after ? { OR: [{ name: { gt: after.name } }, { name: after.name, id: { gt: after.id } }] } : undefined,
      orderBy: [{ name: 'asc' }, { id: 'asc' }], take: limit + 1,
    });
    const items = rows.slice(0, limit).map(rowOf);
    const last = items[items.length - 1];
    return { items, nextCursor: rows.length > limit && last ? { name: last.name, id: last.id } : undefined };
  }

  async all(): Promise<EngineRow[]> { return (await this.db.ocrEngine.findMany({ orderBy: { name: 'asc' } })).map(rowOf); }

  async find(id: string): Promise<EngineRow | undefined> {
    const r = await this.db.ocrEngine.findUnique({ where: { id } });
    return r ? rowOf(r) : undefined;
  }

  async update(id: string, p: EnginePatch): Promise<EngineRow | undefined> {
    try {
      const r = await this.db.ocrEngine.update({
        where: { id },
        data: {
          ...(p.name !== undefined ? { name: p.name } : {}), ...(p.settings !== undefined ? { settings: p.settings as Prisma.InputJsonValue } : {}),
          ...(p.secretSealed !== undefined ? { secretSealed: p.secretSealed } : {}), ...(p.enabled !== undefined ? { enabled: p.enabled } : {}),
          ...(p.clearTest ? { lastTestOk: null, lastTestMessage: null, lastTestAt: null } : {}), updatedAt: new Date(),
        },
      });
      return rowOf(r);
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError) {
        if (e.code === 'P2025') return undefined;
        if (e.code === 'P2002') throw new Error('ENGINE_NAME_TAKEN');
      }
      throw e;
    }
  }

  async setTest(id: string, ok: boolean, message: string, at: Date): Promise<void> {
    await this.db.ocrEngine.updateMany({ where: { id }, data: { lastTestOk: ok, lastTestMessage: message.slice(0, 300), lastTestAt: at } });
  }

  async makeDefault(id: string): Promise<EngineRow | undefined> {
    return this.db.$transaction(async (tx) => {
      if (!(await tx.ocrEngine.findUnique({ where: { id }, select: { id: true } }))) return undefined;
      await tx.ocrEngine.updateMany({ where: { isDefault: true, NOT: { id } }, data: { isDefault: false, updatedAt: new Date() } });
      return rowOf(await tx.ocrEngine.update({ where: { id }, data: { isDefault: true, updatedAt: new Date() } }));
    });
  }
}
