/**
 * @file    database.ts
 * @module  EPIC-IDN-01 Sign-in, users, roles, keys and security settings
 *
 * @description
 * The only code that touches PostgreSQL for the security settings. In plain words: reads and saves the one settings row of a tenant.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-IDN-01-identity-access-and-security-v0.1.md
 * @lld-file      docs/modules/IDN/lld/EPIC-IDN-01/LLD-EPIC-IDN-01-identity-access-and-security-v0.1.md
 * @pseudo-source docs/modules/IDN/lld/EPIC-IDN-01/pseudo-code/backend/libs/identity/src/repositories/security-settings/database.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-IDN01-008
 * @ac       AC-SEC-PADM-08-01 to AC-SEC-PADM-08-07, AC-SEC-TADM-08-01 to AC-SEC-TADM-08-07
 * @contract API-ACC-15, API-ACC-16, API-ACC-18
 * @subtask  ST-IDN01-008-BE-03
 */

import type { Prisma, PrismaClient } from '@pdf/db';
import { DEFAULT_SETTINGS } from '../../security-settings-rules';
import type { SecuritySettings } from '../../security-settings-rules';
import type { SecuritySettingsRepository, SettingsTx } from './contract';

interface Handle extends SettingsTx { client: Prisma.TransactionClient }

/**
 * PrismaSecuritySettingsRepository
 * In plain words: one row of settings for each tenant; a tenant without a row has the defaults.
 *
 * @story    US-IDN01-008
 * @subtask  ST-IDN01-008-BE-03
 */
export class PrismaSecuritySettingsRepository implements SecuritySettingsRepository {
  constructor(private readonly db: PrismaClient) {}

  async inTransaction<T>(work: (tx: SettingsTx) => Promise<T>): Promise<T> {
    return this.db.$transaction(async (client) => work({ kind: 'settings-tx', client } as Handle));
  }

  async read(tenantId: string, tx?: SettingsTx): Promise<SecuritySettings> {
    const r = await (tx ? (tx as Handle).client : this.db).securitySetting.findUnique({ where: { tenantId } });
    if (!r) return { ...DEFAULT_SETTINGS };
    return { ssoMethod: r.ssoMethod as 'none' | 'oidc', issuer: r.issuer ?? undefined, audience: r.audience ?? undefined, jwksUri: r.jwksUri ?? undefined, accessTokenMinutes: r.accessTokenMinutes, sessionMaxHours: r.sessionMaxHours, allowedNetworks: (r.allowedNetworks as unknown as string[]) ?? [] };
  }

  async save(tx: SettingsTx, tenantId: string, s: SecuritySettings, actorId: string): Promise<SecuritySettings> {
    const data = { ssoMethod: s.ssoMethod, issuer: s.issuer ?? null, audience: s.audience ?? null, jwksUri: s.jwksUri ?? null, accessTokenMinutes: s.accessTokenMinutes, sessionMaxHours: s.sessionMaxHours, allowedNetworks: s.allowedNetworks };
    await (tx as Handle).client.securitySetting.upsert({ where: { tenantId }, create: { tenantId, ...data, createdBy: actorId, updatedBy: actorId }, update: { ...data, updatedBy: actorId, updatedAt: new Date() } });
    return this.read(tenantId, tx);
  }
}
