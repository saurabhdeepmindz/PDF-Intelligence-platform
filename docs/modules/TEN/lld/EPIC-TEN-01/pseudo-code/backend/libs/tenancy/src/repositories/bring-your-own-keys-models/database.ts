/**
 * @file    database.ts
 * @module  EPIC-TEN-01 Tenant management, isolation and regions
 *
 * @description
 * The PostgreSQL class of the tenant key records. In plain words: the only code that reads and writes the key-reference table; it holds references, never key material.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-TEN-01-tenant-management-v0.1.md
 * @lld-file      docs/modules/TEN/lld/EPIC-TEN-01/LLD-EPIC-TEN-01-tenant-management-v0.1.md
 * @pseudo-source docs/modules/TEN/lld/EPIC-TEN-01/pseudo-code/backend/libs/tenancy/src/repositories/bring-your-own-keys-models/database.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story   US-TEN01-009
 * @subtask ST-TEN01-009-BE-03
 */

import { Prisma } from '@pdf/db';
import type { PrismaClient } from '@pdf/db';
import type { KeyPurpose } from '../../key-rules';
import type { TenantTx } from '../tenant-onboarding';
import type { TenantKeyRecord, TenantKeyToSave, TenantKeysRepository } from './contract';

interface Handle extends TenantTx { client: Prisma.TransactionClient }
type Row = Awaited<ReturnType<PrismaClient['tenantKey']['findUniqueOrThrow']>>;

/**
 * PrismaTenantKeysRepository
 * The only code that touches PostgreSQL for key references.
 * In plain words: reads and saves one reference row per tenant, purpose and provider; the key itself is never here.
 *
 * @story    US-TEN01-009
 * @subtask  ST-TEN01-009-BE-03
 * @ac       AC-TEN-15, AC-SEC-TEN-02
 */
export class PrismaTenantKeysRepository implements TenantKeysRepository {
  constructor(private readonly db: PrismaClient) {}

  async find(tenantId: string, purpose: KeyPurpose, provider: string | undefined, tx?: TenantTx): Promise<TenantKeyRecord | undefined> {
    const client = tx ? (tx as Handle).client : this.db;
    const row = await client.tenantKey.findFirst({ where: { tenantId, purpose, provider: provider ?? null, origin: 'customer' } });
    return row ? this.toRecord(row) : undefined;
  }

  async save(tx: TenantTx, input: TenantKeyToSave): Promise<TenantKeyRecord> {
    const client = (tx as Handle).client;
    const where = { tenantId: input.tenantId, purpose: input.purpose, provider: input.provider ?? null };
    const data = { keyRef: input.keyRef, origin: 'customer', rotatedAt: input.rotated ? new Date() : null, updatedBy: input.actorId, updatedAt: new Date() };
    const hit = await client.tenantKey.updateMany({ where, data });
    if (hit.count === 0) await client.tenantKey.create({ data: { ...where, ...data, createdBy: input.actorId } });
    return this.toRecord(await client.tenantKey.findFirstOrThrow({ where }));
  }

  async remove(tx: TenantTx, tenantId: string, purpose: KeyPurpose, provider: string | undefined): Promise<void> {
    await (tx as Handle).client.tenantKey.deleteMany({ where: { tenantId, purpose, provider: provider ?? null } });
  }

  private toRecord(r: Row): TenantKeyRecord {
    return { tenantId: r.tenantId, purpose: r.purpose as KeyPurpose, provider: r.provider ?? undefined, keyRef: r.keyRef, origin: 'customer', rotatedAt: r.rotatedAt ?? undefined, updatedAt: r.updatedAt, updatedBy: r.updatedBy };
  }
}
