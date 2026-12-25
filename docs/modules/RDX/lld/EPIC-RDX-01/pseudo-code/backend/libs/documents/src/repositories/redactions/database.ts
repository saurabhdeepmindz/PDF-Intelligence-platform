/**
 * @file    database.ts
 * @module  EPIC-RDX-01 Redaction, signatures and compliance
 *
 * @description
 * The database side of the store of redactions. In plain words: the only code that reads and writes the tables of redactions and their items; every query carries the tenant and uses parameters; a proposal and its items are written in one transaction.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-25
 *
 * @lld           LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @lld-file      docs/modules/RDX/lld/EPIC-RDX-01/LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @pseudo-source docs/modules/RDX/lld/EPIC-RDX-01/pseudo-code/backend/libs/documents/src/repositories/redactions/database.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RDX01-001
 * @ac       AC-RDX-01, AC-RDX-02, AC-RDX-03, AC-RDX-04, AC-RDX-05, AC-SEC-RDX-01, AC-SEC-RDX-02, AC-SEC-RDX-04
 * @contract API-DOC-29, API-DOC-41, API-DOC-42, API-DOC-43
 * @subtask  ST-RDX01-001-BE-03
 */


import type { PrismaClient } from '@pdf/db';
import type { Decision, ItemDecision, RedactionItem, RedactionRow, RedactionsRepository } from './contract';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
type StoredItem = { id: string; type: string; page: number; blockId: string; start: number; end: number; confidence: number; level: string; needsReview: boolean; preview: string; decision: string; source: string; decidedBy: string | null; decidedAt: Date | null };
type Stored = { id: string; tenantId: string; documentId: string; version: number; status: string; itemCount: number; flagged: number; truncated: boolean; createdBy: string; createdAt: Date; items: StoredItem[]; appliedVersion: number | null; appliedBy: string | null; appliedAt: Date | null };
const toItem = (i: StoredItem): RedactionItem => ({ id: i.id, type: i.type, page: i.page, blockId: i.blockId, start: i.start, end: i.end, confidence: i.confidence, level: i.level as RedactionItem['level'], needsReview: i.needsReview, preview: i.preview, decision: i.decision as ItemDecision, source: i.source as RedactionItem['source'], ...(i.decidedBy === null ? {} : { decidedBy: i.decidedBy }), ...(i.decidedAt === null ? {} : { decidedAt: i.decidedAt }) });
const toRow = (r: Stored): RedactionRow => ({ id: r.id, tenantId: r.tenantId, documentId: r.documentId, version: r.version, status: r.status as RedactionRow['status'], itemCount: r.itemCount, flagged: r.flagged, truncated: r.truncated, createdBy: r.createdBy, createdAt: r.createdAt, items: [...r.items].map(toItem), ...(r.appliedVersion === null ? {} : { appliedVersion: r.appliedVersion }), ...(r.appliedBy === null ? {} : { appliedBy: r.appliedBy }), ...(r.appliedAt === null ? {} : { appliedAt: r.appliedAt }) });
const ORDER = { items: { orderBy: [{ page: 'asc' as const }, { blockId: 'asc' as const }, { start: 'asc' as const }] } };

export class PrismaRedactionsRepository implements RedactionsRepository {
  constructor(private readonly db: PrismaClient) {}

  async save(row: RedactionRow): Promise<RedactionRow> {
    const { items, ...head } = row;
    const made = await this.db.redaction.create({ data: { ...head, items: { create: items.map((i) => ({ ...i, tenantId: row.tenantId })) } }, include: ORDER });
    return toRow(made);
  }

  async find(tenantId: string, documentId: string, id: string): Promise<RedactionRow | undefined> {
    if (!UUID.test(id) || !UUID.test(documentId)) return undefined;
    const r = await this.db.redaction.findFirst({ where: { id, tenantId, documentId }, include: ORDER });
    return r ? toRow(r) : undefined;
  }

  async addItems(tenantId: string, documentId: string, id: string, items: RedactionItem[]): Promise<RedactionRow | undefined> {
    return this.db.$transaction(async (tx) => {
      const open = await tx.redaction.updateMany({ where: { id, tenantId, documentId, status: 'proposed' }, data: { itemCount: { increment: items.length } } });
      if (open.count !== 1) return undefined;
      await tx.redactionItem.createMany({ data: items.map((i) => ({ ...i, tenantId, redactionId: id })) });
      return toRow(await tx.redaction.findFirstOrThrow({ where: { id, tenantId }, include: ORDER }));
    });
  }

  async decide(tenantId: string, documentId: string, id: string, changes: Decision[]): Promise<RedactionRow | undefined> {
    return this.db.$transaction(async (tx) => {
      const open = await tx.redaction.count({ where: { id, tenantId, documentId, status: 'proposed' } });
      if (open !== 1) return undefined;
      for (const c of changes) await tx.redactionItem.updateMany({ where: { id: c.id, redactionId: id, tenantId }, data: { decision: c.decision, decidedBy: c.by, decidedAt: c.at } });
      return toRow(await tx.redaction.findFirstOrThrow({ where: { id, tenantId }, include: ORDER }));
    });
  }

  async claim(tenantId: string, documentId: string, id: string): Promise<boolean> {
    return (await this.db.redaction.updateMany({ where: { id, tenantId, documentId, status: 'proposed' }, data: { status: 'applying' } })).count === 1;
  }

  async release(tenantId: string, documentId: string, id: string): Promise<void> {
    await this.db.redaction.updateMany({ where: { id, tenantId, documentId, status: 'applying' }, data: { status: 'proposed' } });
  }

  async finish(tenantId: string, documentId: string, id: string, applied: { version: number; by: string; at: Date }): Promise<RedactionRow | undefined> {
    const done = await this.db.redaction.updateMany({ where: { id, tenantId, documentId, status: 'applying' }, data: { status: 'applied', appliedVersion: applied.version, appliedBy: applied.by, appliedAt: applied.at } });
    return done.count === 1 ? this.find(tenantId, documentId, id) : undefined;
  }
}
