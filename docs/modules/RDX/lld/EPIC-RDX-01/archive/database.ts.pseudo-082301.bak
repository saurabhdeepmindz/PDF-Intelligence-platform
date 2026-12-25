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
import type { ItemDecision, RedactionItem, RedactionRow, RedactionsRepository } from './contract';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
type StoredItem = { id: string; type: string; page: number; blockId: string; start: number; end: number; confidence: number; level: string; needsReview: boolean; preview: string; decision: string };
type Stored = { id: string; tenantId: string; documentId: string; version: number; status: string; itemCount: number; flagged: number; truncated: boolean; createdBy: string; createdAt: Date; items: StoredItem[] };
const toItem = (i: StoredItem): RedactionItem => ({ id: i.id, type: i.type, page: i.page, blockId: i.blockId, start: i.start, end: i.end, confidence: i.confidence, level: i.level as RedactionItem['level'], needsReview: i.needsReview, preview: i.preview, decision: i.decision as ItemDecision });
const toRow = (r: Stored): RedactionRow => ({ id: r.id, tenantId: r.tenantId, documentId: r.documentId, version: r.version, status: 'proposed', itemCount: r.itemCount, flagged: r.flagged, truncated: r.truncated, createdBy: r.createdBy, createdAt: r.createdAt, items: [...r.items].map(toItem) });

export class PrismaRedactionsRepository implements RedactionsRepository {
  constructor(private readonly db: PrismaClient) {}

  async save(row: RedactionRow): Promise<RedactionRow> {
    const { items, ...head } = row;
    const made = await this.db.redaction.create({ data: { ...head, items: { create: items.map((i) => ({ ...i, tenantId: row.tenantId })) } }, include: { items: { orderBy: [{ page: 'asc' }, { blockId: 'asc' }, { start: 'asc' }] } } });
    return toRow(made);
  }

  async find(tenantId: string, documentId: string, id: string): Promise<RedactionRow | undefined> {
    if (!UUID.test(id) || !UUID.test(documentId)) return undefined;
    const r = await this.db.redaction.findFirst({ where: { id, tenantId, documentId }, include: { items: { orderBy: [{ page: 'asc' }, { blockId: 'asc' }, { start: 'asc' }] } } });
    return r ? toRow(r) : undefined;
  }
}
