/**
 * @file    in-memory-versions.ts
 * @module  EPIC-DOC-01 Documents, versions and retention
 *
 * @description
 * The version store in memory, for tests. In plain words: it follows the same rules as the database store.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-DOC01-005
 * @ac       AC-DOC-11, AC-DOC-12, AC-DOC-13, AC-DOC-14, AC-SEC-DOC-01, AC-SEC-DOC-02, AC-SEC-DOC-03, AC-SEC-DOC-04
 * @contract API-DOC-12, API-DOC-13, API-DOC-14
 * @subtask  ST-DOC01-005-BE-03
 */


import { encodeVersionCursor } from '../version-rules';
import type { NewVersion, VersionManagementRepository, VersionPage, VersionRow } from '../repositories/version-management';
import type { InMemoryDocuments } from './in-memory-documents';

export class InMemoryVersions implements VersionManagementRepository {
  rows: VersionRow[] = [];
  constructor(private readonly docs: InMemoryDocuments) {}

  private all(tenantId: string, documentId: string): VersionRow[] | undefined {
    const d = this.docs.rows.find((x) => x.id === documentId && x.tenantId === tenantId && !this.docs.removed.has(x.id));
    if (!d) return undefined;
    const own = this.rows.filter((r) => r.documentId === documentId);
    const first: VersionRow[] = own.length ? [] : [{ documentId, tenantId, version: d.version, originalName: d.originalName, sizeBytes: d.sizeBytes, contentHash: d.contentHash, storageKey: d.storageKey, repairedStorageKey: d.repairedStorageKey, pageCount: d.pageCount, source: 'upload', createdBy: d.createdBy, createdAt: d.createdAt, current: true }];
    return [...own, ...first].map((r) => ({ ...r, current: r.version === d.version })).sort((a, b) => b.version - a.version);
  }

  async list(tenantId: string, documentId: string, limit: number, after?: number): Promise<VersionPage | undefined> {
    const rows = this.all(tenantId, documentId)?.filter((r) => !after || r.version < after);
    if (!rows) return undefined;
    const items = rows.slice(0, limit);
    const last = items[items.length - 1];
    return { items, nextCursor: rows.length > limit && last ? encodeVersionCursor(last.version) : undefined };
  }

  async find(tenantId: string, documentId: string, version: number): Promise<VersionRow | undefined> {
    return this.all(tenantId, documentId)?.find((r) => r.version === version);
  }

  async add(tenantId: string, documentId: string, v: NewVersion): Promise<VersionRow | undefined> {
    const before = this.all(tenantId, documentId);
    const d = this.docs.rows.find((x) => x.id === documentId && x.tenantId === tenantId);
    if (!before || !d) return undefined;
    if (!this.rows.some((r) => r.documentId === documentId)) this.rows.push({ ...before[0] });
    const next = Math.max(...this.rows.filter((r) => r.documentId === documentId).map((r) => r.version)) + 1;
    const row: VersionRow = { documentId, tenantId, version: next, originalName: v.originalName, sizeBytes: v.sizeBytes, contentHash: v.contentHash, storageKey: v.storageKey, repairedStorageKey: v.repairedStorageKey, pageCount: v.pageCount, source: 'upload', createdBy: v.createdBy, createdAt: new Date(), current: true };
    this.rows.push(row);
    Object.assign(d, { version: next, originalName: v.originalName, contentType: v.contentType, sizeBytes: v.sizeBytes, contentHash: v.contentHash, storageKey: v.storageKey, repairedStorageKey: v.repairedStorageKey, repairNote: v.repairNote, pageCount: v.pageCount, conformance: v.conformance, status: 'Uploaded', statusReason: undefined, jobId: undefined, updatedAt: new Date() });
    this.docs.events.push({ id: documentId, tenantId, event: { status: 'Uploaded', reason: `Version ${next} added`, at: new Date() } });
    return { ...row };
  }
}
