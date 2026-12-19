/**
 * @file    database.ts
 * @module  EPIC-DOC-01 Documents, versions and retention
 *
 * @description
 * The version store on the database. In plain words: every read names the tenant; a document that was never versioned shows one version made from its own row; a new version is written together with the change of the document, or not at all.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-DOC-01-documents-versions-and-retention-v0.1.md
 * @lld-file      docs/modules/DOC/lld/EPIC-DOC-01/LLD-EPIC-DOC-01-documents-versions-and-retention-v0.1.md
 * @pseudo-source docs/modules/DOC/lld/EPIC-DOC-01/pseudo-code/backend/libs/documents/src/repositories/version-management/database.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-DOC01-005
 * @ac       AC-DOC-11, AC-DOC-12, AC-DOC-13, AC-DOC-14, AC-SEC-DOC-01, AC-SEC-DOC-02, AC-SEC-DOC-03, AC-SEC-DOC-04
 * @contract API-DOC-12, API-DOC-13, API-DOC-14
 * @subtask  ST-DOC01-005-BE-03
 */


import { Prisma } from '@pdf/db';
import type { PrismaClient } from '@pdf/db';
import { encodeVersionCursor } from '../../version-rules';
import type { NewVersion, VersionManagementRepository, VersionPage, VersionRow } from './contract';

type VersionRecord = { tenantId: string; documentId: string; version: number; originalName: string; sizeBytes: number; contentHash: string; storageKey: string; repairedStorageKey: string | null; pageCount: number | null; source: string; createdBy: string; createdAt: Date };
type DocumentRecord = Omit<VersionRecord, 'documentId' | 'source'> & { id: string };

const rowOf = (r: VersionRecord, current: number): VersionRow => ({
  documentId: r.documentId, tenantId: r.tenantId, version: r.version, originalName: r.originalName, sizeBytes: r.sizeBytes, contentHash: r.contentHash,
  storageKey: r.storageKey, ...(r.repairedStorageKey ? { repairedStorageKey: r.repairedStorageKey } : {}), ...(r.pageCount !== null ? { pageCount: r.pageCount } : {}),
  source: r.source, createdBy: r.createdBy, createdAt: r.createdAt, current: r.version === current,
});
/** The first version of a document that was never versioned is the document row itself. */
const fromDocument = (d: DocumentRecord): VersionRecord => ({ ...d, documentId: d.id, source: 'upload' });

export class PrismaVersionManagementRepository implements VersionManagementRepository {
  constructor(private readonly db: PrismaClient) {}

  private document(tenantId: string, id: string) {
    return this.db.document.findFirst({ where: { id, tenantId, deletedAt: null } });
  }

  async list(tenantId: string, documentId: string, limit: number, after?: number): Promise<VersionPage | undefined> {
    const doc = await this.document(tenantId, documentId);
    if (!doc) return undefined;
    const stored = await this.db.documentVersion.findMany({ where: { tenantId, documentId, ...(after ? { version: { lt: after } } : {}) }, orderBy: { version: 'desc' }, take: limit + 1 });
    const never = stored.length === 0 && !after && (await this.db.documentVersion.count({ where: { tenantId, documentId } })) === 0;
    const records: VersionRecord[] = never ? [fromDocument(doc)] : stored;
    const items = records.slice(0, limit).map((r) => rowOf(r, doc.version));
    const last = items[items.length - 1];
    return { items, nextCursor: records.length > limit && last ? encodeVersionCursor(last.version) : undefined };
  }

  async find(tenantId: string, documentId: string, version: number): Promise<VersionRow | undefined> {
    const doc = await this.document(tenantId, documentId);
    if (!doc) return undefined;
    const r = await this.db.documentVersion.findFirst({ where: { tenantId, documentId, version } });
    if (r) return rowOf(r, doc.version);
    const any = await this.db.documentVersion.count({ where: { tenantId, documentId } });
    return !any && version === doc.version ? rowOf(fromDocument(doc), doc.version) : undefined;
  }

  async add(tenantId: string, documentId: string, v: NewVersion): Promise<VersionRow | undefined> {
    const doc = await this.document(tenantId, documentId);
    if (!doc) return undefined;
    try {
      return await this.db.$transaction(async (tx) => {
        const has = await tx.documentVersion.count({ where: { tenantId, documentId } });
        if (!has) await tx.documentVersion.create({ data: { tenantId, documentId, version: doc.version, storageKey: doc.storageKey, repairedStorageKey: doc.repairedStorageKey, contentHash: doc.contentHash, sizeBytes: doc.sizeBytes, originalName: doc.originalName, pageCount: doc.pageCount, createdBy: doc.createdBy, createdAt: doc.createdAt } });
        const next = Math.max(doc.version, (await tx.documentVersion.aggregate({ where: { tenantId, documentId }, _max: { version: true } }))._max.version ?? 0) + 1;
        const made = await tx.documentVersion.create({ data: { tenantId, documentId, version: next, storageKey: v.storageKey, repairedStorageKey: v.repairedStorageKey ?? null, contentHash: v.contentHash, sizeBytes: v.sizeBytes, originalName: v.originalName, pageCount: v.pageCount ?? null, createdBy: v.createdBy } });
        const moved = await tx.document.updateMany({
          where: { id: documentId, tenantId, deletedAt: null, version: doc.version },
          data: { version: next, originalName: v.originalName, contentType: v.contentType, sizeBytes: v.sizeBytes, contentHash: v.contentHash, storageKey: v.storageKey, repairedStorageKey: v.repairedStorageKey ?? null, repairNote: v.repairNote ?? null, pageCount: v.pageCount ?? null, conformance: v.conformance as unknown as Prisma.InputJsonValue, classification: null, classificationSource: null, pageClasses: Prisma.DbNull, status: 'Uploaded', statusReason: null, jobId: null, updatedAt: new Date() },
        });
        if (moved.count === 0) throw new Error('CONFLICT');
        await tx.documentStatusEvent.create({ data: { documentId, tenantId, status: 'Uploaded', reason: `Version ${next} added` } });
        return rowOf(made, next);
      });
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') throw new Error('CONFLICT');
      throw e;
    }
  }
}
