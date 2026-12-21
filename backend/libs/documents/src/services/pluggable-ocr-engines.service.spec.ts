/**
 * @file    pluggable-ocr-engines.service.spec.ts
 * @module  EPIC-OCR-01 OCR processing and the engines and storage settings
 *
 * @description
 * Tests of the engine rules. In plain words: only the platform administrator uses the routes; a key is sealed and never shown; the default engine is protected and is always offline; a cloud engine is used only when the tenant allowed it; the engine of a request is chosen from the request, else the tenant, else the default; each page records the engine that read it.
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


import { RequestValidator } from '@pdf/security';
import { offlineAdapter } from '../ocr/engine-adapters';
import type { EngineAdapter } from '../ocr/engine-adapters';
import { StandInBitmapEngine } from '../ocr/bitmap-engine';
import type { OcrEnginePort } from '../ocr/ocr-model';
import { InMemoryOcrEngines } from '../testing/in-memory-ocr-engines';
import { PluggableOcrEnginesService } from './pluggable-ocr-engines.service';
import { AesSecretSealer } from './secret-sealer';

const ADMIN = { userId: 'admin-1', tenantId: 'platform', role: 'A3' };
const TENANT = { userId: 'u-1', tenantId: '00000000-0000-4000-8000-000000000001', role: 'A4' };
const code = (p: Promise<unknown>) => p.then(() => 'OK', (e: Error) => e.message);

/** A second offline engine and a cloud engine that read the way the stand-in does, so the rules can be shown without a real engine. */
const fake = (id: string, kind: 'offline' | 'cloud'): EngineAdapter => {
  const port: OcrEnginePort = { ...new StandInBitmapEngine(), id, settings: { fake: true }, languages: ['en'], recognise: (img, l) => new StandInBitmapEngine().recognise(img, l) };
  return { ...offlineAdapter(port), code: id, kind, port };
};

function build(prefs = { engine: 'default', allowCloud: false }) {
  const repo = new InMemoryOcrEngines();
  const written: Record<string, unknown>[] = [];
  const audit = { write: async (e: unknown) => { written.push(e as Record<string, unknown>); } };
  const idempotency = { intercept: async <T>(_t: string, _k: string, run: () => Promise<T>): Promise<T> => run() };
  const stand = new StandInBitmapEngine();
  const adapters = [offlineAdapter(stand), fake('open-source-engine', 'offline'), fake('cloud-engine', 'cloud')];
  const state = { prefs };
  const service = new PluggableOcrEnginesService(repo, adapters, new AesSecretSealer('a-test-only-sealing-key'), new RequestValidator(), audit, idempotency, { of: async () => state.prefs });
  const id = (c: string) => repo.rows.find((r) => r.code === c)?.id as string;
  return { service, repo, written, id, state };
}

describe('engines (US-OCR01-008)', () => {
  it('lists the engines to the platform administrator only, in pages, never with a key (AC-SEC-PADM-22-01)', async () => {
    const s = build();
    const first = await s.service.listEngines(ADMIN, { limit: 2 });
    const rest = await s.service.listEngines(ADMIN, { limit: 2, cursor: first.nextCursor });
    expect([...first.items, ...rest.items].map((e) => e.code).sort()).toEqual(['cloud-engine', 'open-source-engine', 'stand-in-bitmap-1']);
    expect(first.items.every((e) => e.connectorBuilt)).toBe(true);
    expect(await code(s.service.listEngines(TENANT, {}))).toBe('FORBIDDEN');
    expect(await code(s.service.listEngines(ADMIN, { cursor: 'garbage' }))).toBe('VALIDATION_FAILED');
    expect(s.written.filter((e) => e.action === 'ocr_engine.refused')).toHaveLength(2);
  });
  it('seals a key, shows only that one is held and writes an audit entry without the key (AC-SEC-PADM-22-03)', async () => {
    const s = build();
    const v = await s.service.updateEngine(ADMIN, { engine_id: s.id('cloud-engine') }, { secret: 'a-long-enough-key', settings: { endpoint: 'https://ocr.example.com' }, enabled: true });
    expect(v).toMatchObject({ hasSecret: true, enabled: true, settings: { endpoint: 'https://ocr.example.com' } });
    expect(JSON.stringify(v)).not.toContain('a-long-enough-key');
    expect(s.repo.rows.find((r) => r.code === 'cloud-engine')?.secretSealed).not.toContain('a-long-enough-key');
    const entry = s.written.find((e) => e.action === 'ocr_engine.changed');
    expect(JSON.stringify(entry)).not.toContain('a-long-enough-key');
    expect(entry).toMatchObject({ result: 'success', detail: { engine: 'cloud-engine' } });
  });
  it('refuses another tenant caller, an unknown engine and a repeat key gives the first result (AC-SEC-PADM-22-02, AC-SEC-PADM-22-04)', async () => {
    const s = build();
    expect(await code(s.service.updateEngine(TENANT, { engine_id: s.id('cloud-engine') }, { enabled: true }))).toBe('FORBIDDEN');
    expect(await code(s.service.updateEngine(ADMIN, { engine_id: '00000000-0000-4000-8000-0000000000ff' }, { enabled: true }))).toBe('NOT_FOUND');
    expect(await code(s.service.updateEngine(ADMIN, { engine_id: 'x' }, { enabled: true }))).toBe('VALIDATION_FAILED');
    let runs = 0;
    const once = new PluggableOcrEnginesService(s.repo, [], new AesSecretSealer('a-test-only-sealing-key'), new RequestValidator(), { write: async () => undefined }, { intercept: async (_t: string, _k: string, run: () => Promise<unknown>) => { runs += 1; return run(); } } as never, { of: async () => s.state.prefs });
    await once.updateEngine(ADMIN, { engine_id: s.id('cloud-engine') }, { enabled: true }, 'key-1');
    expect(runs).toBe(1);
  });
  it('protects the default engine and keeps an offline engine always available (AC-OCR-28)', async () => {
    const s = build();
    const stand = s.id('stand-in-bitmap-1');
    expect(await code(s.service.updateEngine(ADMIN, { engine_id: stand }, { enabled: false }))).toBe('ENGINE_DEFAULT');
    expect(await code(s.service.updateEngine(ADMIN, { engine_id: stand }, { default: false }))).toBe('VALIDATION_FAILED');
    expect(await code(s.service.updateEngine(ADMIN, { engine_id: s.id('cloud-engine') }, { default: true }))).toBe('ENGINE_NOT_READY');
    const open = s.id('open-source-engine');
    expect(await code(s.service.updateEngine(ADMIN, { engine_id: open }, { default: true }))).toBe('ENGINE_NOT_READY');
    await s.service.updateEngine(ADMIN, { engine_id: open }, { enabled: true });
    expect((await s.service.testEngine(ADMIN, { engine_id: open })).ok).toBe(true);
    expect((await s.service.updateEngine(ADMIN, { engine_id: open }, { default: true })).isDefault).toBe(true);
    expect(s.repo.rows.filter((r) => r.isDefault).map((r) => r.code)).toEqual(['open-source-engine']);
    expect(await code(s.service.updateEngine(ADMIN, { engine_id: stand }, { name: 'Open-source engine (not connected)' }))).toBe('ENGINE_NAME_TAKEN');
  });
  it('tests an engine by reading a sample page, and says plainly when the connector is not built', async () => {
    const s = build();
    const ok = await s.service.testEngine(ADMIN, { engine_id: s.id('stand-in-bitmap-1') });
    expect(ok).toMatchObject({ ok: true }); expect(ok.message).toMatch(/read the sample page correctly/);
    const bare = new PluggableOcrEnginesService(s.repo, [], new AesSecretSealer('a-test-only-sealing-key'), new RequestValidator(), { write: async () => undefined }, { intercept: async (_t: string, _k: string, run: () => Promise<unknown>) => run() } as never, { of: async () => s.state.prefs });
    expect((await bare.testEngine(ADMIN, { engine_id: s.id('cloud-engine') })).message).toBe('The connector of this engine is not built yet.');
    expect((await s.service.listEngines(ADMIN, {})).items.find((e) => e.code === 'stand-in-bitmap-1')?.lastTest?.ok).toBe(true);
  });
  it('uses a cloud engine only for a tenant that has allowed it; an offline engine stays available (AC-OCR-28)', async () => {
    const s = build();
    await s.service.updateEngine(ADMIN, { engine_id: s.id('cloud-engine') }, { enabled: true });
    s.state.prefs = { engine: 'cloud-engine', allowCloud: false };
    await expect(s.service.choose(TENANT.tenantId)).rejects.toThrow(/sends pages outside the platform and the tenant has not allowed that; available: stand-in-bitmap-1$/);
    expect((await s.service.choose(TENANT.tenantId, 'stand-in-bitmap-1')).id).toBe('stand-in-bitmap-1');
    s.state.prefs = { engine: 'cloud-engine', allowCloud: true };
    expect((await s.service.choose(TENANT.tenantId)).id).toBe('cloud-engine');
  });
  it('chooses from the request, else the tenant, else the default, and says why one cannot be used', async () => {
    const s = build();
    expect((await s.service.choose(TENANT.tenantId)).id).toBe('stand-in-bitmap-1');
    await expect(s.service.choose(TENANT.tenantId, 'open-source-engine')).rejects.toThrow(/switched off; available: stand-in-bitmap-1/);
    await expect(s.service.choose(TENANT.tenantId, 'nothing-here')).rejects.toThrow(/is not an engine of the platform/);
    const bare = new PluggableOcrEnginesService(s.repo, [], new AesSecretSealer('a-test-only-sealing-key'), new RequestValidator(), { write: async () => undefined }, { intercept: async (_t: string, _k: string, run: () => Promise<unknown>) => run() } as never, { of: async () => s.state.prefs });
    await expect(bare.choose(TENANT.tenantId)).rejects.toThrow(/not connected yet/);
  });
});
