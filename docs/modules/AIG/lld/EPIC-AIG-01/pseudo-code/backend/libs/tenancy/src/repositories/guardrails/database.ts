/**
 * @file    database.ts
 * @module  EPIC-AIG-01 AI providers, routing, prompts, cost and quality
 *
 * @description
 * The database side of the guardrail settings. In plain words: the only code that touches PostgreSQL for guardrails.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-AIG-01-ai-gateway-and-prompts-v0.1.md
 * @lld-file      docs/modules/AIG/lld/EPIC-AIG-01/LLD-EPIC-AIG-01-ai-gateway-and-prompts-v0.1.md
 * @pseudo-source docs/modules/AIG/lld/EPIC-AIG-01/pseudo-code/backend/libs/tenancy/src/repositories/guardrails/database.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-AIG01-012
 * @ac       AC-AIG-20, AC-AIG-21, AC-AIG-22, AC-SEC-AIG-01, AC-SEC-AIG-02, AC-SEC-AIG-03, AC-SEC-AIG-04
 * @contract API-AIG-15, API-AIG-16
 * @subtask  ST-AIG01-012-BE-03
 */


import type { Prisma, PrismaClient } from '@pdf/db';
import type { FilterAction, FilterRule, MaskField } from '../../guardrail-rules';
import type { GuardrailRecord, GuardrailToSave, GuardrailTx, GuardrailsRepository } from './contract';

interface Handle extends GuardrailTx { client: Prisma.TransactionClient }
type Row = Awaited<ReturnType<PrismaClient['guardrailSetting']['findUniqueOrThrow']>>;

/**
 * PrismaGuardrailsRepository
 * In plain words: one row for the platform and one per tenant; a save replaces the settings of the row.
 *
 * @story    US-AIG01-012
 * @subtask  ST-AIG01-012-BE-03
 */
export class PrismaGuardrailsRepository implements GuardrailsRepository {
  constructor(private readonly db: PrismaClient) {}

  async inTransaction<T>(work: (tx: GuardrailTx) => Promise<T>): Promise<T> {
    return this.db.$transaction(async (client) => work({ kind: 'guardrail-tx', client } as Handle));
  }

  async find(scopeKey: string, tx?: GuardrailTx): Promise<GuardrailRecord | undefined> {
    const row = await (tx ? (tx as Handle).client : this.db).guardrailSetting.findUnique({ where: { scopeKey } });
    return row ? this.toRecord(row) : undefined;
  }

  async save(tx: GuardrailTx, i: GuardrailToSave): Promise<GuardrailRecord> {
    const data = {
      filterRules: i.settings.filterRules as unknown as Prisma.InputJsonValue, maskingOn: i.settings.maskingOn,
      maskedFields: i.settings.maskedFields as unknown as Prisma.InputJsonValue, hiddenInstructionsAction: i.settings.hiddenInstructionsAction,
      updatedBy: i.actorId, updatedAt: new Date(),
    };
    const row = await (tx as Handle).client.guardrailSetting.upsert({ where: { scopeKey: i.scopeKey }, update: data, create: { scopeKey: i.scopeKey, tenantId: i.tenantId ?? null, ...data } });
    return this.toRecord(row);
  }

  private toRecord(r: Row): GuardrailRecord {
    return { scopeKey: r.scopeKey, filterRules: r.filterRules as unknown as FilterRule[], maskingOn: r.maskingOn, maskedFields: r.maskedFields as unknown as MaskField[], hiddenInstructionsAction: r.hiddenInstructionsAction as FilterAction, updatedAt: r.updatedAt, updatedBy: r.updatedBy };
  }
}
