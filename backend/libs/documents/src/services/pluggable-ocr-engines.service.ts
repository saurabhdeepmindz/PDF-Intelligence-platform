/**
 * @file    pluggable-ocr-engines.service.ts
 * @module  EPIC-OCR-01 OCR processing and the engines and storage settings
 *
 * @description
 * The business rules of the engine routes. In plain words: only the platform administrator lists, changes and tests engines; a key is sealed and never shown; one offline engine is the default and cannot be switched off or changed while it is the default; a cloud engine can never be the default and is used only for a tenant that has allowed it; this service also chooses the engine of a request from the request, else the tenant setting, else the default.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-OCR-01-ocr-and-engines-v0.1.md
 * @lld-file      docs/modules/OCR/lld/EPIC-OCR-01/LLD-EPIC-OCR-01-ocr-and-engines-v0.1.md
 * @pseudo-source docs/modules/OCR/lld/EPIC-OCR-01/pseudo-code/backend/libs/documents/src/services/pluggable-ocr-engines.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-OCR01-008
 * @ac       AC-OCR-28, AC-OCR-29, AC-SEC-PADM-22-01, AC-SEC-PADM-22-02, AC-SEC-PADM-22-03, AC-SEC-PADM-22-04, AC-SEC-PADM-22-06
 * @contract API-ENG-01, API-ENG-02, API-ENG-03
 * @subtask  ST-OCR01-008-BE-02
 */


import type { RequestValidator } from '@pdf/security';
import type { AuditPort, Caller, IdempotencyPort } from '@pdf/tenancy';
import type { EngineAdapter } from '../ocr/engine-adapters';
import { ENGINE_PAGE, ENGINE_RULES, MAX_ENGINE_PAGE, checkEngineChange, decodeEngineCursor, encodeEngineCursor } from '../ocr/engine-rules';
import type { OcrEngineChooser, OcrEnginePort } from '../ocr/ocr-model';
import type { EngineRow, PluggableOcrEnginesRepository } from '../repositories/pluggable-ocr-engines';
import type { SecretSealer } from './secret-sealer';

const PLATFORM_ADMIN = 'A3';
const PROBE_MS = 10_000;
export interface EngineView {
  id: string; code: string; kind: string; name: string; settings: Record<string, unknown>; hasSecret: boolean; enabled: boolean; isDefault: boolean; connectorBuilt: boolean;
  lastTest?: { ok: boolean; message: string; at: Date }; updatedAt: Date;
}
export interface EngineTested { engineId: string; ok: boolean; message: string; checkedAt: Date; tookMs: number }
/** What a tenant has chosen: the engine (a code, or `default`) and whether engines that send pages outside the platform may be used. */
export interface OcrEnginePrefsPort { of(tenantId: string): Promise<{ engine: string; allowCloud: boolean }> }

/**
 * PluggableOcrEnginesService
 * Holds the business rules of the story.
 * In plain words: the platform offers several text-recognition engines behind one shape; the administrator switches them on and tests them; a tenant or a request chooses one; a cloud engine is used only when the tenant has allowed it and an offline engine always remains.
 *
 * @rtm      epic EPIC-OCR-01; stories US-OCR01-008; contracts API-ENG-01, API-ENG-02, API-ENG-03
 * @story    US-OCR01-008
 * @contract API-ENG-01, API-ENG-02, API-ENG-03
 * @ac       AC-OCR-28, AC-OCR-29, AC-SEC-PADM-22-01, AC-SEC-PADM-22-02, AC-SEC-PADM-22-03, AC-SEC-PADM-22-04, AC-SEC-PADM-22-06
 * @owasp   A01 AC-SEC-PADM-22-01
 * @owasp   A03 AC-SEC-PADM-22-02
 * @owasp   A09 AC-SEC-PADM-22-03
 */
export class PluggableOcrEnginesService implements OcrEngineChooser {
  private readonly adapters: Map<string, EngineAdapter>;

  constructor(
    private readonly repo: PluggableOcrEnginesRepository,
    adapters: readonly EngineAdapter[],
    private readonly sealer: SecretSealer,
    private readonly validator: RequestValidator,
    private readonly audit: AuditPort,
    private readonly idempotency: IdempotencyPort,
    private readonly prefs: OcrEnginePrefsPort,
    private readonly clock: () => Date = () => new Date(),
  ) { this.adapters = new Map(adapters.map((a) => [a.code, a])); }

  /** @contract API-ENG-01 A page of the engines, never with a key. */
  async listEngines(caller: Caller, query: unknown): Promise<{ items: EngineView[]; nextCursor?: string }> {
    await this.onlyPlatformAdmin(caller, 'list');
    const q = await this.checked(caller, 'list', () => {
      const v = this.validator.validate(ENGINE_RULES.list, query ?? {}) as { limit?: number; cursor?: string };
      try { return { limit: Math.min(v.limit ?? ENGINE_PAGE, MAX_ENGINE_PAGE), after: v.cursor ? decodeEngineCursor(v.cursor) : undefined }; } catch { throw Object.assign(new Error('VALIDATION_FAILED'), { fields: [{ field: 'cursor', problem: 'is not valid' }] }); }
    });
    const page = await this.repo.list(q.limit, q.after);
    return { items: page.items.map((r) => this.view(r)), nextCursor: page.nextCursor ? encodeEngineCursor(page.nextCursor.name, page.nextCursor.id) : undefined };
  }

  /** @contract API-ENG-02 @ac AC-OCR-28 Switches an engine on or off, configures it, or makes it the default. */
  async updateEngine(caller: Caller, params: unknown, input: unknown, key?: string): Promise<EngineView> {
    await this.onlyPlatformAdmin(caller, 'change');
    const id = await this.idOf(caller, 'change', params);
    const cur = await this.repo.find(id);
    if (!cur) throw await this.refused(caller, 'NOT_FOUND', 'change', id);
    const req = await this.checked(caller, 'change', () => checkEngineChange(this.validator, cur.kind, input));
    const touches = req.settings !== undefined || req.secret !== undefined;
    if (req.default === false) throw await this.refused(caller, 'VALIDATION_FAILED', 'change', id, [{ field: 'default', problem: 'can only be set to true; make another engine the default to switch' }]);
    if (cur.isDefault && (touches || req.enabled === false)) throw await this.refused(caller, 'ENGINE_DEFAULT', 'change', id);
    if (req.default && (cur.kind !== 'offline' || touches || !(req.enabled ?? cur.enabled) || !this.adapters.get(cur.code) || !cur.lastTest?.ok)) throw await this.refused(caller, 'ENGINE_NOT_READY', 'change', id);
    return this.once(caller, `change:${id}`, key, async () => {
      let saved = await this.repo.update(id, { name: req.name, settings: req.settings, secretSealed: req.secret !== undefined ? this.sealer.seal(req.secret) : undefined, enabled: req.enabled, clearTest: touches }).catch(async (e: Error) => {
        if (e.message === 'ENGINE_NAME_TAKEN') throw await this.refused(caller, 'ENGINE_NAME_TAKEN', 'change', id);
        throw e;
      });
      if (saved && req.default) saved = await this.repo.makeDefault(id);
      if (!saved) throw await this.refused(caller, 'NOT_FOUND', 'change', id);
      await this.audit.write({ actorId: caller.userId, action: req.default ? 'ocr_engine.made_default' : 'ocr_engine.changed', tenantId: caller.tenantId, result: 'success', targetId: id, detail: { engine: cur.code, fields: Object.keys(req).filter((k) => k !== 'secret') .concat(req.secret !== undefined ? ['secret'] : []) } });
      return this.view(saved);
    });
  }

  /** @contract API-ENG-03 @ac AC-OCR-28 Tests the engine: reads a small sample page where the engine can be called; the answer is a plain message. */
  async testEngine(caller: Caller, params: unknown, key?: string): Promise<EngineTested> {
    await this.onlyPlatformAdmin(caller, 'test');
    const id = await this.idOf(caller, 'test', params);
    const cur = await this.repo.find(id);
    if (!cur) throw await this.refused(caller, 'NOT_FOUND', 'test', id);
    return this.once(caller, `test:${id}`, key, async () => {
      const done = await this.run(cur);
      await this.repo.setTest(id, done.ok, done.message, done.at);
      await this.audit.write({ actorId: caller.userId, action: 'ocr_engine.tested', tenantId: caller.tenantId, result: done.ok ? 'success' : 'refused', targetId: id, detail: { engine: cur.code, ok: done.ok } });
      return { engineId: id, ok: done.ok, message: done.message, checkedAt: done.at, tookMs: done.tookMs };
    });
  }

  /**
   * @ac AC-OCR-28 The engine for a request: the one the request names, else the tenant's choice, else the platform default.
   * It must be switched on and have a built connector; a cloud engine only for a tenant that has allowed it. Throws an error naming the problem in plain words.
   */
  async choose(tenantId: string, requested?: string): Promise<OcrEnginePort> {
    const prefs = await this.prefs.of(tenantId);
    const all = await this.repo.all();
    const want = requested ?? prefs.engine;
    const row = want === 'default' ? all.find((r) => r.isDefault) : all.find((r) => r.code === want);
    const usable = all.filter((r) => r.enabled && this.adapters.has(r.code) && (r.kind === 'offline' || prefs.allowCloud)).map((r) => r.code);
    const refuse = (why: string): Error => new Error(`${why}; available: ${usable.join(', ') || 'none'}`);
    if (!row) throw refuse(`the engine ${want} is not an engine of the platform`);
    const adapter = this.adapters.get(row.code);
    if (!row.enabled) throw refuse(`the engine ${row.code} is switched off`);
    if (row.kind === 'cloud' && !prefs.allowCloud) throw refuse(`the engine ${row.code} sends pages outside the platform and the tenant has not allowed that`);
    if (!adapter) throw refuse(`the engine ${row.code} is not connected yet`);
    return adapter.port;
  }

  private async run(row: EngineRow): Promise<{ ok: boolean; message: string; at: Date; tookMs: number }> {
    const adapter = this.adapters.get(row.code);
    const started = Date.now();
    const secret = row.secretSealed ? this.sealer.open(row.secretSealed) : undefined;
    const result = adapter
      ? await Promise.race([adapter.check(row.settings, secret), new Promise<{ ok: boolean; message: string }>((resolve) => setTimeout(() => resolve({ ok: false, message: 'The engine did not answer in time.' }), PROBE_MS).unref())]).catch(() => ({ ok: false, message: 'The engine could not be reached.' }))
      : { ok: false, message: 'The connector of this engine is not built yet.' };
    return { ...result, at: this.clock(), tookMs: Date.now() - started };
  }

  private view(r: EngineRow): EngineView {
    return { id: r.id, code: r.code, kind: r.kind, name: r.name, settings: r.settings, hasSecret: !!r.secretSealed, enabled: r.enabled, isDefault: r.isDefault, connectorBuilt: this.adapters.has(r.code), ...(r.lastTest ? { lastTest: r.lastTest } : {}), updatedAt: r.updatedAt };
  }

  private async once<T>(caller: Caller, scope: string, key: string | undefined, run: () => Promise<T>): Promise<T> {
    return key ? this.idempotency.intercept(caller.tenantId, `${caller.userId}:ocr-engine:${scope}:${key}`, run) : run();
  }

  private async idOf(caller: Caller, op: string, params: unknown): Promise<string> {
    return (await this.checked(caller, op, () => this.validator.validate(ENGINE_RULES.path, params) as { engine_id: string })).engine_id;
  }

  private async onlyPlatformAdmin(caller: Caller, op: string): Promise<void> {
    if (caller.role !== PLATFORM_ADMIN) throw await this.refused(caller, 'FORBIDDEN', op);
  }

  private async checked<T>(caller: Caller, op: string, check: () => T): Promise<T> {
    try { return check(); } catch (e) {
      if ((e as Error).message === 'VALIDATION_FAILED') throw await this.refused(caller, 'VALIDATION_FAILED', op, undefined, (e as { fields?: { field: string; problem: string }[] }).fields);
      throw e;
    }
  }

  private async refused(caller: Caller, code: string, operation: string, target?: string, fields?: { field: string; problem: string }[]): Promise<Error> {
    await this.audit.write({ actorId: caller.userId, action: 'ocr_engine.refused', tenantId: caller.tenantId, result: 'refused', ...(target ? { targetId: target } : {}), detail: { code, operation } });
    return fields ? Object.assign(new Error(code), { fields }) : new Error(code);
  }
}
