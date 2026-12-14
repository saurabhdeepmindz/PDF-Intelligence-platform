/**
 * @file    database.ts
 * @module  EPIC-IDN-01 Sign-in, users, roles, keys and security settings
 *
 * @description
 * The only code that touches PostgreSQL for secure links. In plain words: reads and saves link records for one tenant at a time.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-IDN-01-identity-access-and-security-v0.1.md
 * @lld-file      docs/modules/IDN/lld/EPIC-IDN-01/LLD-EPIC-IDN-01-identity-access-and-security-v0.1.md
 * @pseudo-source docs/modules/IDN/lld/EPIC-IDN-01/pseudo-code/backend/libs/identity/src/repositories/secure-links/database.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-IDN01-013
 * @ac       AC-IDN-18, AC-IDN-19, AC-IDN-20
 * @contract API-DOC-34, API-DOC-35
 * @subtask  ST-IDN01-013-BE-03
 */

import type { Prisma, PrismaClient } from '@pdf/db';
import type { LinkPurpose } from '../../secure-link-rules';
import type { LinkTx, SecureLinkRecord, SecureLinkToSave, SecureLinksRepository } from './contract';

interface Handle extends LinkTx { client: Prisma.TransactionClient }
type Row = Awaited<ReturnType<PrismaClient['secureLink']['findUniqueOrThrow']>>;

/**
 * PrismaSecureLinksRepository
 * In plain words: link records, always read and changed with the tenant in the condition.
 *
 * @story    US-IDN01-013
 * @subtask  ST-IDN01-013-BE-03
 */
export class PrismaSecureLinksRepository implements SecureLinksRepository {
  constructor(private readonly db: PrismaClient) {}

  async inTransaction<T>(work: (tx: LinkTx) => Promise<T>): Promise<T> {
    return this.db.$transaction(async (client) => work({ kind: 'link-tx', client } as Handle));
  }

  async save(tx: LinkTx, i: SecureLinkToSave): Promise<SecureLinkRecord> {
    return this.toRecord(await (tx as Handle).client.secureLink.create({ data: { tenantId: i.tenantId, documentId: i.documentId, purpose: i.purpose, expiresAt: i.expiresAt, createdBy: i.createdBy } }));
  }

  async find(tenantId: string, id: string, tx?: LinkTx): Promise<SecureLinkRecord | undefined> {
    const r = await (tx ? (tx as Handle).client : this.db).secureLink.findFirst({ where: { id, tenantId } });
    return r ? this.toRecord(r) : undefined;
  }

  async noteUse(tx: LinkTx, tenantId: string, id: string, at: Date): Promise<void> {
    await (tx as Handle).client.secureLink.updateMany({ where: { id, tenantId }, data: { useCount: { increment: 1 }, lastUsedAt: at } });
  }

  async cancel(tx: LinkTx, tenantId: string, id: string, at: Date): Promise<boolean> {
    return (await (tx as Handle).client.secureLink.updateMany({ where: { id, tenantId, cancelledAt: null }, data: { cancelledAt: at } })).count > 0;
  }

  private toRecord(r: Row): SecureLinkRecord {
    return { id: r.id, tenantId: r.tenantId, documentId: r.documentId, purpose: r.purpose as LinkPurpose, expiresAt: r.expiresAt, cancelledAt: r.cancelledAt ?? undefined, useCount: r.useCount, createdBy: r.createdBy, createdAt: r.createdAt };
  }
}
