/**
 * @file    in-memory-operations.ts
 * @module  EPIC-OPS-01 PDF core operations
 *
 * @description
 * A stand-in for the requests table in unit tests.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-OPS01-001
 * @ac       AC-OPS-01, AC-OPS-02, AC-OPS-03, AC-OPS-04, AC-SEC-OPS-01, AC-SEC-OPS-02, AC-SEC-OPS-04
 * @contract none
 * @subtask  ST-OPS01-001-BE-03
 */


import type { DocumentOperationsRepository, NewOperation, OperationRow } from '../repositories/document-operations';

export class InMemoryOperations implements DocumentOperationsRepository {
  rows: OperationRow[] = [];
  async save(o: NewOperation): Promise<OperationRow> {
    const row: OperationRow = { ...o, state: 'queued', resultIds: [], createdAt: new Date() };
    this.rows.push(row);
    return { ...row };
  }
  async find(tenantId: string, id: string): Promise<OperationRow | undefined> {
    const r = this.rows.find((x) => x.id === id && x.tenantId === tenantId);
    return r ? { ...r } : undefined;
  }
  async settle(tenantId: string, id: string, state: OperationRow['state'], resultIds: string[] = []): Promise<OperationRow | undefined> {
    const r = this.rows.find((x) => x.id === id && x.tenantId === tenantId);
    if (!r) return undefined;
    r.state = state; r.resultIds = resultIds;
    return { ...r };
  }
  async findRender(tenantId: string, sourceId: string, key: string): Promise<OperationRow | undefined> {
    const r = [...this.rows].reverse().find((x) => x.tenantId === tenantId && x.kind === 'render' && x.sourceIds.includes(sourceId) && !['failed', 'cancelled'].includes(x.state) && x.params.render_key === key);
    return r ? { ...r } : undefined;
  }
}
