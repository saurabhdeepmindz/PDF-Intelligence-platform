/**
 * @file    pluggable-storage-backends.service.ts
 * @module  EPIC-DOC-01 Documents, versions and retention
 *
 * @description
 * The business rules of the storage backends. In plain words: only a platform administrator sees or changes them; the secret of a storage is sealed and never shown; a storage can be chosen for the deployment only when it is switched on, its connector is built and its last test passed; the one in use cannot be changed; the chosen storage is checked when the platform starts.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-DOC-01-documents-versions-and-retention-v0.1.md
 * @lld-file      docs/modules/DOC/lld/EPIC-DOC-01/LLD-EPIC-DOC-01-documents-versions-and-retention-v0.1.md
 * @pseudo-source docs/modules/DOC/lld/EPIC-DOC-01/pseudo-code/backend/libs/documents/src/services/pluggable-storage-backends.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-DOC01-010
 * @ac       AC-DOC-28, AC-DOC-29, AC-DOC-30, AC-DOC-31, AC-SEC-DOC-01, AC-SEC-DOC-02, AC-SEC-DOC-04
 * @contract API-ENG-04, API-ENG-05, API-ENG-06
 * @subtask  ST-DOC01-010-BE-02
 */


import type { RequestValidator } from '@pdf/security';
import type { AuditPort, Caller, IdempotencyPort } from '@pdf/tenancy';
import type { BackendRow, PluggableStorageBackendsRepository } from '../repositories/pluggable-storage-backends';
import type { SecretSealer } from './secret-sealer';
import type { StorageProbe } from '../storage/backend-probes';
import { BACKEND_PAGE, BACKEND_RULES, MAX_BACKEND_PAGE, checkBackendChange, decodeBackendCursor, encodeBackendCursor } from '../storage-backend-rules';

const PLATFORM_ADMIN = 'A3';
const PROBE_MS = 10_000;
export interface BackendView {
  id: string; kind: string; name: string; settings: Record<string, unknown>; hasSecret: boolean; enabled: boolean; active: boolean; connectorBuilt: boolean;
  lastTest?: { ok: boolean; message: string; at: Date }; updatedAt: Date;
}
export interface BackendTested { backendId: string; ok: boolean; message: string; checkedAt: Date; tookMs: number }

/**
 * PluggableStorageBackendsService
 * Holds the business rules of the story.
 * In plain words: the platform offers the same storage over several kinds of storage; one is chosen for the deployment; a new kind is one more entry in the probe list.
 *
 * @rtm      epic EPIC-DOC-01; stories US-DOC01-010; contracts API-ENG-04, API-ENG-05, API-ENG-06
 * @story    US-DOC01-010
 * @contract API-ENG-04, API-ENG-05, API-ENG-06
 * @ac       AC-DOC-28, AC-DOC-29, AC-DOC-30, AC-DOC-31, AC-SEC-DOC-01, AC-SEC-DOC-02, AC-SEC-DOC-04
 * @owasp   A01 AC-SEC-DOC-01
 * @owasp   A03 AC-SEC-DOC-02
 * @owasp   A09 AC-SEC-DOC-04
 */
export class PluggableStorageBackendsService {
  private readonly probes: Map<string, StorageProbe>;

  constructor(
    private readonly repo: PluggableStorageBackendsRepository,
    probes: readonly StorageProbe[],
    private readonly sealer: SecretSealer,
    private readonly validator: RequestValidator,
    private readonly audit: AuditPort,
    private readonly idempotency: IdempotencyPort,
    private readonly clock: () => Date = () => new Date(),
  ) { this.probes = new Map(probes.map((p) => [p.kind, p])); }

  /** @contract API-ENG-04 @ac AC-DOC-28 A page of the storage backends, never with a secret. */
  async listStorageBackends(caller: Caller, query: unknown): Promise<{ items: BackendView[]; nextCursor?: string }> {
    await this.onlyPlatformAdmin(caller, 'list');
    const q = await this.checked(caller, 'list', () => {
      const v = this.validator.validate(BACKEND_RULES.list, query ?? {}) as { limit?: number; cursor?: string };
      try { return { limit: Math.min(v.limit ?? BACKEND_PAGE, MAX_BACKEND_PAGE), after: v.cursor ? decodeBackendCursor(v.cursor) : undefined }; } catch { throw Object.assign(new Error('VALIDATION_FAILED'), { fields: [{ field: 'cursor', problem: 'is not valid for this list' }] }); }
    });
    const page = await this.repo.list(q.limit, q.after);
    return { items: page.items.map((r) => this.view(r)), nextCursor: page.nextCursor ? encodeBackendCursor(page.nextCursor.name, page.nextCursor.id) : undefined };
  }

  /** @contract API-ENG-05 @ac AC-DOC-29, AC-DOC-30 Changes a storage backend, or chooses it for the deployment. */
  async updateStorageBackend(caller: Caller, params: unknown, input: unknown, key?: string): Promise<BackendView> {
    await this.onlyPlatformAdmin(caller, 'change');
    const id = await this.idOf(caller, 'change', params);
    const cur = await this.repo.find(id);
    if (!cur) throw await this.refused(caller, 'NOT_FOUND', 'change', id);
    const req = await this.checked(caller, 'change', () => checkBackendChange(this.validator, cur.kind, input));
    const touches = req.settings !== undefined || req.secret !== undefined;
    if (req.active === false) throw await this.refused(caller, 'VALIDATION_FAILED', 'change', id, [{ field: 'active', problem: 'can only be set to true; choose another storage to switch' }]);
    if (cur.active && (touches || req.enabled === false)) throw await this.refused(caller, 'BACKEND_ACTIVE', 'change', id);
    if (req.active && (touches || !(req.enabled ?? cur.enabled) || !this.probes.get(cur.kind)?.available || !cur.lastTest?.ok)) throw await this.refused(caller, 'BACKEND_NOT_READY', 'change', id);
    return this.once(caller, `change:${id}`, key, async () => {
      let saved = await this.repo.update(id, { name: req.name, settings: req.settings, secretSealed: req.secret !== undefined ? this.sealer.seal(req.secret) : undefined, enabled: req.enabled, clearTest: touches }).catch(async (e: Error) => { throw e.message === 'BACKEND_NAME_TAKEN' ? await this.refused(caller, e.message, 'change', id) : e; });
      if (saved && req.active) saved = await this.repo.activate(id);
      if (!saved) throw await this.refused(caller, 'NOT_FOUND', 'change', id);
      await this.audit.write({ actorId: caller.userId, action: req.active ? 'storage_backend.activated' : 'storage_backend.changed', tenantId: caller.tenantId, result: 'success', targetId: id, detail: { kind: cur.kind, fields: Object.keys(req).map((f) => (f === 'secret' ? 'secret (replaced)' : f)) } });
      return this.view(saved);
    });
  }

  /** @contract API-ENG-06 @ac AC-DOC-31 Tests the connection: writes, reads and removes a small file where the kind allows it; the answer is a plain message. */
  async testStorageBackend(caller: Caller, params: unknown, key?: string): Promise<BackendTested> {
    await this.onlyPlatformAdmin(caller, 'test');
    const id = await this.idOf(caller, 'test', params);
    const cur = await this.repo.find(id);
    if (!cur) throw await this.refused(caller, 'NOT_FOUND', 'test', id);
    return this.once(caller, `test:${id}`, key, async () => {
      const done = await this.run(cur);
      await this.repo.setTest(id, done.ok, done.message, done.at);
      await this.audit.write({ actorId: caller.userId, action: 'storage_backend.tested', tenantId: caller.tenantId, result: done.ok ? 'success' : 'refused', targetId: id, detail: { kind: cur.kind, ok: done.ok } });
      return { backendId: id, ok: done.ok, message: done.message, checkedAt: done.at, tookMs: done.tookMs };
    });
  }

  /** @ac AC-DOC-31 The check at start-up: the storage in use is tested and a clear message comes back; the platform logs it. */
  async startupCheck(): Promise<{ ok: boolean; message: string }> {
    const active = await this.repo.findActive();
    if (!active) return { ok: false, message: 'No storage is chosen for this deployment.' };
    const done = await this.run(active);
    await this.repo.setTest(active.id, done.ok, done.message, done.at);
    return { ok: done.ok, message: `Storage "${active.name}": ${done.message}` };
  }

  private async run(row: BackendRow): Promise<{ ok: boolean; message: string; at: Date; tookMs: number }> {
    const probe = this.probes.get(row.kind);
    const started = Date.now();
    const secret = row.secretSealed ? this.sealer.open(row.secretSealed) : undefined;
    const result = probe
      ? await Promise.race([probe.check(row.settings, secret), new Promise<{ ok: boolean; message: string }>((resolve) => setTimeout(() => resolve({ ok: false, message: 'The storage did not answer in time.' }), PROBE_MS).unref())]).catch(() => ({ ok: false, message: 'The storage could not be reached.' }))
      : { ok: false, message: 'This kind of storage is not known to the platform.' };
    return { ...result, at: this.clock(), tookMs: Date.now() - started };
  }

  private view(r: BackendRow): BackendView {
    return { id: r.id, kind: r.kind, name: r.name, settings: r.settings, hasSecret: !!r.secretSealed, enabled: r.enabled, active: r.active, connectorBuilt: this.probes.get(r.kind)?.available ?? false, ...(r.lastTest ? { lastTest: r.lastTest } : {}), updatedAt: r.updatedAt };
  }

  private async once<T>(caller: Caller, scope: string, key: string | undefined, run: () => Promise<T>): Promise<T> {
    return key ? this.idempotency.intercept(caller.tenantId, `${caller.userId}:storage:${scope}:${key}`, run) : run();
  }

  private async idOf(caller: Caller, op: string, params: unknown): Promise<string> {
    return (await this.checked(caller, op, () => this.validator.validate(BACKEND_RULES.path, params) as { backend_id: string })).backend_id;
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
    await this.audit.write({ actorId: caller.userId, action: 'storage_backend.refused', tenantId: caller.tenantId, result: 'refused', ...(target ? { targetId: target } : {}), detail: { code, operation } });
    return fields ? Object.assign(new Error(code), { fields }) : new Error(code);
  }
}
