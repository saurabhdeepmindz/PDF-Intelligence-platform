/**
 * @file    database.ts
 * @module  EPIC-IDN-01 Sign-in, users, roles, keys and security settings
 *
 * @description
 * The PostgreSQL class of the application key records. In plain words: the only code that reads and writes the application key table; it holds a salted hash, never the secret.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-IDN-01-identity-access-and-security-v0.1.md
 * @lld-file      docs/modules/IDN/lld/EPIC-IDN-01/LLD-EPIC-IDN-01-identity-access-and-security-v0.1.md
 * @pseudo-source docs/modules/IDN/lld/EPIC-IDN-01/pseudo-code/backend/libs/identity/src/repositories/application-authentication/database.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-IDN01-007
 * @ac       AC-IDN-01, AC-IDN-02, AC-SEC-LGN-01-01, AC-SEC-LGN-01-02
 * @contract API-ACC-17
 * @subtask  ST-IDN01-007-BE-03
 */

import type { PrismaClient } from '@pdf/db';
import type { ApplicationKeyRecord, ApplicationKeysRepository, ApplicationKeyToSave } from './contract';

type Row = Awaited<ReturnType<PrismaClient['applicationKey']['findUniqueOrThrow']>>;

/**
 * PrismaApplicationKeysRepository
 * The only code that touches PostgreSQL for application keys.
 * In plain words: finds a key by its public identifier, notes its use and makes a key.
 *
 * @story    US-IDN01-007
 * @subtask  ST-IDN01-007-BE-03
 * @ac       AC-IDN-02, AC-SEC-LGN-01-02
 */
export class PrismaApplicationKeysRepository implements ApplicationKeysRepository {
  constructor(private readonly db: PrismaClient) {}

  async findByKeyId(keyId: string): Promise<ApplicationKeyRecord | undefined> {
    const row = await this.db.applicationKey.findUnique({ where: { keyId } });
    return row ? this.toRecord(row) : undefined;
  }

  async touch(keyId: string, at: Date): Promise<void> {
    await this.db.applicationKey.updateMany({ where: { keyId }, data: { lastUsedAt: at } });
  }

  async save(input: ApplicationKeyToSave): Promise<ApplicationKeyRecord> {
    const row = await this.db.applicationKey.create({
      data: { tenantId: input.tenantId, keyId: input.keyId, name: input.name, secretHash: input.secretHash, allowedOperations: input.allowedOperations ?? [], expiresAt: input.expiresAt ?? null, createdBy: input.actorId, updatedBy: input.actorId },
    });
    return this.toRecord(row);
  }

  private toRecord(r: Row): ApplicationKeyRecord {
    return {
      id: r.id, tenantId: r.tenantId, keyId: r.keyId, name: r.name, secretHash: r.secretHash, allowedOperations: r.allowedOperations,
      expiresAt: r.expiresAt ?? undefined, revokedAt: r.revokedAt ?? undefined, lastUsedAt: r.lastUsedAt ?? undefined,
    };
  }
}
