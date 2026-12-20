/**
 * @file    in-memory-backends.ts
 * @module  EPIC-DOC-01 Documents, versions and retention
 *
 * @description
 * A stand-in for the storage-backend store in tests. In plain words: five rows like the ones the database starts with, behaving like the database version.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-DOC01-010
 * @ac       AC-DOC-28, AC-DOC-29, AC-DOC-30, AC-DOC-31, AC-SEC-DOC-01, AC-SEC-DOC-02, AC-SEC-DOC-04
 * @contract API-ENG-04, API-ENG-05, API-ENG-06
 * @subtask  ST-DOC01-010-BE-03
 */


import type { BackendPatch, BackendRow, PluggableStorageBackendsRepository } from '../repositories/pluggable-storage-backends';

const id = (n: number) => `00000000-0000-4000-8000-0000000005b${n}`;
const seed = (n: number, kind: BackendRow['kind'], name: string, active = false): BackendRow => ({ id: id(n), kind, name, settings: {}, enabled: active, active, createdAt: new Date('2026-12-01T00:00:00Z'), updatedAt: new Date('2026-12-01T00:00:00Z') });

export class InMemoryBackends implements PluggableStorageBackendsRepository {
  rows: BackendRow[] = [seed(1, 'local', 'Local disk', true), seed(2, 'nfs', 'NFS share'), seed(3, 's3', 'S3-compatible object storage'), seed(4, 'azure', 'Azure Blob Storage'), seed(5, 'gcs', 'Google Cloud Storage')];
  static readonly ids = [1, 2, 3, 4, 5].map(id);

  async list(limit: number, after?: { name: string; id: string }) {
    const sorted = [...this.rows].sort((a, b) => a.name.localeCompare(b.name) || a.id.localeCompare(b.id)).filter((r) => !after || r.name > after.name || (r.name === after.name && r.id > after.id));
    const items = sorted.slice(0, limit).map((r) => ({ ...r }));
    const last = items[items.length - 1];
    return { items, nextCursor: sorted.length > limit && last ? { name: last.name, id: last.id } : undefined };
  }
  async find(i: string) { const r = this.rows.find((x) => x.id === i); return r ? { ...r } : undefined; }
  async findActive() { const r = this.rows.find((x) => x.active); return r ? { ...r } : undefined; }
  async update(i: string, p: BackendPatch) {
    const r = this.rows.find((x) => x.id === i);
    if (!r) return undefined;
    if (p.name && this.rows.some((x) => x.id !== i && x.name === p.name)) throw new Error('BACKEND_NAME_TAKEN');
    Object.assign(r, { ...(p.name !== undefined ? { name: p.name } : {}), ...(p.settings !== undefined ? { settings: p.settings } : {}), ...(p.secretSealed !== undefined ? { secretSealed: p.secretSealed } : {}), ...(p.enabled !== undefined ? { enabled: p.enabled } : {}), updatedAt: new Date() });
    if (p.clearTest) delete r.lastTest;
    return { ...r };
  }
  async setTest(i: string, ok: boolean, message: string, at: Date) { const r = this.rows.find((x) => x.id === i); if (r) r.lastTest = { ok, message, at }; }
  async activate(i: string) {
    const r = this.rows.find((x) => x.id === i);
    if (!r) return undefined;
    for (const x of this.rows) x.active = x.id === i;
    return { ...r };
  }
}
