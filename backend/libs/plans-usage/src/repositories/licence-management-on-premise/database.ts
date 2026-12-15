/**
 * @file    database.ts
 * @module  EPIC-USG-01 Usage metering, plans, quotas and billing export
 *
 * @description
 * Database implementation of the licence records. In plain words: the key is kept only as a digest; replacing a licence keeps its identifier and raises its version.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-USG-01-usage-quotas-and-billing-v0.1.md
 * @lld-file      docs/modules/USG/lld/EPIC-USG-01/LLD-EPIC-USG-01-usage-quotas-and-billing-v0.1.md
 * @pseudo-source docs/modules/USG/lld/EPIC-USG-01/pseudo-code/backend/libs/plans-usage/src/repositories/licence-management-on-premise/database.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-USG01-008
 * @ac       AC-USG-08, AC-USG-09, AC-USG-10, AC-SEC-USG-01, AC-SEC-USG-02, AC-SEC-USG-03, AC-SEC-USG-04
 * @contract API-USG-09, API-USG-10
 * @subtask  ST-USG01-008-BE-03
 */


import type { Prisma, PrismaClient } from '@pdf/db';
import type { Limits } from '../../plan-rules';
import type { LicencePage, LicenceManagementRepository, LicenceRecord, LicenceToSave, LicencesTx } from './contract';

interface Handle extends LicencesTx { client: Prisma.TransactionClient }
type Row = Awaited<ReturnType<PrismaClient['licence']['findUniqueOrThrow']>>;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/**
 * PrismaLicenceManagementRepository
 * In plain words: no key is ever stored; two records cannot hold the same key.
 *
 * @story    US-USG01-008
 * @subtask  ST-USG01-008-BE-03
 */
export class PrismaLicenceManagementRepository implements LicenceManagementRepository {
  constructor(private readonly db: PrismaClient) {}

  async inTransaction<T>(work: (tx: LicencesTx) => Promise<T>): Promise<T> {
    return this.db.$transaction(async (client) => work({ kind: 'licences-tx', client } as Handle));
  }
  private on(tx?: LicencesTx): Prisma.TransactionClient | PrismaClient { return tx ? (tx as Handle).client : this.db; }

  async find(id: string, tx?: LicencesTx): Promise<LicenceRecord | undefined> {
    const row = await this.on(tx).licence.findUnique({ where: { id } });
    return row ? this.toRecord(row) : undefined;
  }

  async digestUsedElsewhere(keyDigest: string, exceptId: string, tx?: LicencesTx): Promise<boolean> {
    return (await this.on(tx).licence.count({ where: { keyDigest, NOT: { id: exceptId } } })) > 0;
  }

  async save(tx: LicencesTx, l: LicenceToSave): Promise<LicenceRecord> {
    const data = { keyDigest: l.keyDigest, customer: l.customer, features: l.features, limits: l.limits as object, issuedAt: l.issuedAt, expiresAt: l.expiresAt, activatedBy: l.actorId, activatedAt: new Date() };
    return this.toRecord(await (tx as Handle).client.licence.upsert({ where: { id: l.id }, create: { id: l.id, ...data }, update: { ...data, version: { increment: 1 } } }));
  }

  async list(o: { limit: number; cursor?: string }): Promise<LicencePage> {
    let after: string | undefined;
    if (o.cursor) { after = Buffer.from(o.cursor, 'base64url').toString('utf8'); if (!UUID.test(after)) throw new Error('CURSOR_INVALID'); }
    const rows = await this.db.licence.findMany({ orderBy: [{ expiresAt: 'desc' }, { id: 'asc' }], take: o.limit + 1, ...(after ? { cursor: { id: after }, skip: 1 } : {}) });
    const items = rows.slice(0, o.limit).map((r) => this.toRecord(r));
    return { items, nextCursor: rows.length > o.limit ? Buffer.from(items[items.length - 1].id).toString('base64url') : undefined };
  }

  async all(): Promise<LicenceRecord[]> {
    return (await this.db.licence.findMany({ orderBy: { expiresAt: 'desc' } })).map((r) => this.toRecord(r));
  }

  private toRecord(r: Row): LicenceRecord {
    return { id: r.id, keyDigest: r.keyDigest, customer: r.customer, features: r.features as string[], limits: r.limits as Limits, issuedAt: r.issuedAt, expiresAt: r.expiresAt, activatedAt: r.activatedAt, version: r.version };
  }
}
