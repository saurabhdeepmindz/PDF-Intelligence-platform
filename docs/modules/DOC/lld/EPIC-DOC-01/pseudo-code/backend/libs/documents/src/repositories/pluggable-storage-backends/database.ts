/**
 * @file    database.ts
 * @module  EPIC-DOC-01 Documents, versions and retention
 *
 * @description
 * The storage-backend store on the database. In plain words: choosing the backend in use is one transaction, and the database itself refuses a second one in use.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-DOC-01-documents-versions-and-retention-v0.1.md
 * @lld-file      docs/modules/DOC/lld/EPIC-DOC-01/LLD-EPIC-DOC-01-documents-versions-and-retention-v0.1.md
 * @pseudo-source docs/modules/DOC/lld/EPIC-DOC-01/pseudo-code/backend/libs/documents/src/repositories/pluggable-storage-backends/database.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-DOC01-010
 * @ac       AC-DOC-28, AC-DOC-29, AC-DOC-30, AC-DOC-31, AC-SEC-DOC-01, AC-SEC-DOC-02, AC-SEC-DOC-04
 * @contract API-ENG-04, API-ENG-05, API-ENG-06
 * @subtask  ST-DOC01-010-BE-03
 */


import { Prisma } from '@pdf/db';
import type { PrismaClient } from '@pdf/db';
import type { BackendKind } from '../../storage-backend-rules';
import type { BackendPatch, BackendRow, PluggableStorageBackendsRepository } from './contract';

type Record_ = { id: string; kind: string; name: string; settings: unknown; secretSealed: string | null; enabled: boolean; active: boolean; lastTestOk: boolean | null; lastTestMessage: string | null; lastTestAt: Date | null; createdAt: Date; updatedAt: Date };
const rowOf = (r: Record_): BackendRow => ({
  id: r.id, kind: r.kind as BackendKind, name: r.name, settings: (r.settings ?? {}) as Record<string, unknown>, ...(r.secretSealed ? { secretSealed: r.secretSealed } : {}), enabled: r.enabled, active: r.active,
  ...(r.lastTestOk !== null && r.lastTestAt ? { lastTest: { ok: r.lastTestOk, message: r.lastTestMessage ?? '', at: r.lastTestAt } } : {}), createdAt: r.createdAt, updatedAt: r.updatedAt,
});

export class PrismaPluggableStorageBackendsRepository implements PluggableStorageBackendsRepository {
  constructor(private readonly db: PrismaClient) {}

  async list(limit: number, after?: { name: string; id: string }) {
    const rows = await this.db.storageBackend.findMany({
      where: after ? { OR: [{ name: { gt: after.name } }, { name: after.name, id: { gt: after.id } }] } : undefined,
      orderBy: [{ name: 'asc' }, { id: 'asc' }], take: limit + 1,
    });
    const items = rows.slice(0, limit).map(rowOf);
    const last = items[items.length - 1];
    return { items, nextCursor: rows.length > limit && last ? { name: last.name, id: last.id } : undefined };
  }

  async find(id: string): Promise<BackendRow | undefined> {
    const r = await this.db.storageBackend.findUnique({ where: { id } });
    return r ? rowOf(r) : undefined;
  }

  async findActive(): Promise<BackendRow | undefined> {
    const r = await this.db.storageBackend.findFirst({ where: { active: true } });
    return r ? rowOf(r) : undefined;
  }

  async update(id: string, p: BackendPatch): Promise<BackendRow | undefined> {
    try {
      const r = await this.db.storageBackend.update({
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
        if (e.code === 'P2002') throw new Error('BACKEND_NAME_TAKEN');
      }
      throw e;
    }
  }

  async setTest(id: string, ok: boolean, message: string, at: Date): Promise<void> {
    await this.db.storageBackend.updateMany({ where: { id }, data: { lastTestOk: ok, lastTestMessage: message.slice(0, 300), lastTestAt: at } });
  }

  async activate(id: string): Promise<BackendRow | undefined> {
    return this.db.$transaction(async (tx) => {
      if (!(await tx.storageBackend.findUnique({ where: { id }, select: { id: true } }))) return undefined;
      await tx.storageBackend.updateMany({ where: { active: true, NOT: { id } }, data: { active: false, updatedAt: new Date() } });
      return rowOf(await tx.storageBackend.update({ where: { id }, data: { active: true, updatedAt: new Date() } }));
    });
  }
}
