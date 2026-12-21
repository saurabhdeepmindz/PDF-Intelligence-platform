/**
 * @file    in-memory-ocr-engines.ts
 * @module  EPIC-OCR-01 OCR processing and the engines and storage settings
 *
 * @description
 * An in-memory store of the engines for tests. In plain words: behaves like the database store, including the one default, the offline-only default and the unique names.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-OCR01-008
 * @ac       AC-OCR-28, AC-OCR-29, AC-SEC-PADM-22-01, AC-SEC-PADM-22-02, AC-SEC-PADM-22-03, AC-SEC-PADM-22-04, AC-SEC-PADM-22-06
 * @contract API-ENG-01, API-ENG-02, API-ENG-03
 * @subtask  ST-OCR01-008-BE-02
 */


import type { EnginePatch, EngineRow, PluggableOcrEnginesRepository } from '../repositories/pluggable-ocr-engines';

let counter = 0;
const next = (): string => `00000000-0000-4000-8000-${String(++counter).padStart(12, '0')}`;

export class InMemoryOcrEngines implements PluggableOcrEnginesRepository {
  readonly rows: EngineRow[] = [];
  constructor() {
    const now = new Date('2026-12-22T00:00:00Z');
    this.rows.push(
      { id: next(), code: 'stand-in-bitmap-1', kind: 'offline', name: 'Built-in stand-in engine', settings: {}, enabled: true, isDefault: true, createdAt: now, updatedAt: now },
      { id: next(), code: 'open-source-engine', kind: 'offline', name: 'Open-source engine (not connected)', settings: {}, enabled: false, isDefault: false, createdAt: now, updatedAt: now },
      { id: next(), code: 'cloud-engine', kind: 'cloud', name: 'Cloud engine (not connected)', settings: {}, enabled: false, isDefault: false, createdAt: now, updatedAt: now },
    );
  }
  add(row: Omit<EngineRow, 'id' | 'createdAt' | 'updatedAt' | 'isDefault'>): EngineRow { const r = { ...row, id: next(), isDefault: false, createdAt: new Date(), updatedAt: new Date() }; this.rows.push(r); return r; }
  async list(limit: number, after?: { name: string; id: string }) {
    const sorted = [...this.rows].sort((a, b) => a.name.localeCompare(b.name) || a.id.localeCompare(b.id)).filter((r) => !after || r.name > after.name || (r.name === after.name && r.id > after.id));
    const items = sorted.slice(0, limit);
    const last = items[items.length - 1];
    return { items, nextCursor: sorted.length > limit && last ? { name: last.name, id: last.id } : undefined };
  }
  async all(): Promise<EngineRow[]> { return [...this.rows]; }
  async find(id: string): Promise<EngineRow | undefined> { return this.rows.find((r) => r.id === id); }
  async update(id: string, p: EnginePatch): Promise<EngineRow | undefined> {
    const r = this.rows.find((x) => x.id === id);
    if (!r) return undefined;
    if (p.name !== undefined && this.rows.some((x) => x.id !== id && x.name === p.name)) throw new Error('ENGINE_NAME_TAKEN');
    Object.assign(r, { ...(p.name !== undefined ? { name: p.name } : {}), ...(p.settings !== undefined ? { settings: p.settings } : {}), ...(p.secretSealed !== undefined ? { secretSealed: p.secretSealed } : {}), ...(p.enabled !== undefined ? { enabled: p.enabled } : {}), updatedAt: new Date() });
    if (p.clearTest) delete r.lastTest;
    return r;
  }
  async setTest(id: string, ok: boolean, message: string, at: Date): Promise<void> { const r = this.rows.find((x) => x.id === id); if (r) r.lastTest = { ok, message, at }; }
  async makeDefault(id: string): Promise<EngineRow | undefined> {
    const r = this.rows.find((x) => x.id === id);
    if (!r) return undefined;
    this.rows.forEach((x) => { x.isDefault = x.id === id; });
    return r;
  }
}
