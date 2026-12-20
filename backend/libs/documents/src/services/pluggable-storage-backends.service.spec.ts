/**
 * @file    pluggable-storage-backends.service.spec.ts
 * @module  EPIC-DOC-01 Documents, versions and retention
 *
 * @description
 * Tests of the storage backends. In plain words: only a platform administrator reaches them, a secret is sealed and never shown, a change is checked per kind, a connection test says plainly what it found, a storage is chosen only when it is ready, the one in use is protected, and the start-up check reports a clear message.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-DOC01-010
 * @ac       AC-DOC-28, AC-DOC-29, AC-DOC-30, AC-DOC-31, AC-SEC-DOC-01, AC-SEC-DOC-02, AC-SEC-DOC-04
 * @contract API-ENG-04, API-ENG-05, API-ENG-06
 * @subtask  ST-DOC01-010-BE-02
 */


import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { RequestValidator } from '@pdf/security';
import { defaultProbes } from '../storage/backend-probes';
import { decodeBackendCursor, encodeBackendCursor } from '../storage-backend-rules';
import { InMemoryBackends } from '../testing/in-memory-backends';
import { AesSecretSealer } from './secret-sealer';
import { PluggableStorageBackendsService } from './pluggable-storage-backends.service';

const ADMIN = { userId: 'admin-1', tenantId: 'platform', role: 'A3' };
const TENANT = { userId: '00000000-0000-4000-8000-0000000000a1', tenantId: '00000000-0000-4000-8000-000000000001', role: 'A4' };
const [LOCAL, NFS, S3] = InMemoryBackends.ids;
const code = (p: Promise<unknown>) => p.then(() => 'OK', (e: Error) => e.message);
const fieldsOf = (p: Promise<unknown>) => p.then(() => [], (e: { fields?: { field: string }[] }) => (e.fields ?? []).map((f) => f.field));

function build() {
  const repo = new InMemoryBackends();
  const folder = mkdtempSync(join(tmpdir(), 'pdfi-be-'));
  const nfsFolder = mkdtempSync(join(tmpdir(), 'pdfi-nfs-'));
  const written: Record<string, unknown>[] = [];
  const audit = { write: async (e: unknown) => { written.push(e as Record<string, unknown>); } };
  const seen = new Map<string, unknown>();
  const idempotency = { intercept: async <T>(_t: string, k: string, run: () => Promise<T>): Promise<T> => { if (!seen.has(k)) seen.set(k, await run()); return seen.get(k) as T; } };
  const service = new PluggableStorageBackendsService(repo, defaultProbes(folder), new AesSecretSealer('test-only-sealing-key-not-secret'), new RequestValidator(), audit, idempotency as never, () => new Date('2026-12-20T10:00:00Z'));
  return { repo, service, written, nfsFolder, folder };
}

describe('list (API-ENG-04)', () => {
  it('lists the five kinds with the local disk in use, never with a secret', async () => {
    const s = build();
    await s.service.updateStorageBackend(ADMIN, { backend_id: S3 }, { secret: 'super-secret-value', settings: { region: 'ap-south-1', bucket: 'docs-bucket' } });
    const page = await s.service.listStorageBackends(ADMIN, {});
    expect(page.items.map((b) => b.kind).sort()).toEqual(['azure', 'gcs', 'local', 'nfs', 's3']);
    expect(page.items.find((b) => b.active)).toMatchObject({ kind: 'local', enabled: true, connectorBuilt: true });
    expect(page.items.find((b) => b.kind === 's3')).toMatchObject({ hasSecret: true, connectorBuilt: false });
    expect(JSON.stringify(page)).not.toContain('super-secret-value');
    expect(JSON.stringify(page)).not.toContain('secretSealed');
  });
  it('reads in pages with a checked cursor and refuses a bad limit, cursor or field', async () => {
    const s = build();
    const first = await s.service.listStorageBackends(ADMIN, { limit: 2 });
    const second = await s.service.listStorageBackends(ADMIN, { limit: 2, cursor: first.nextCursor });
    const third = await s.service.listStorageBackends(ADMIN, { limit: 2, cursor: second.nextCursor });
    expect([...first.items, ...second.items, ...third.items]).toHaveLength(5);
    expect(third.nextCursor).toBeUndefined();
    expect(decodeBackendCursor(encodeBackendCursor('A', LOCAL))).toEqual({ name: 'A', id: LOCAL });
    expect(await fieldsOf(s.service.listStorageBackends(ADMIN, { limit: 101 }))).toEqual(['limit']);
    expect(await fieldsOf(s.service.listStorageBackends(ADMIN, { cursor: 'garbage' }))).toEqual(['cursor']);
    expect(await fieldsOf(s.service.listStorageBackends(ADMIN, { extra: 1 }))).toEqual(['extra']);
  });
  it('is only for the platform administrator', async () => {
    const s = build();
    expect(await code(s.service.listStorageBackends(TENANT, {}))).toBe('FORBIDDEN');
    expect(await code(s.service.updateStorageBackend(TENANT, { backend_id: NFS }, { enabled: true }))).toBe('FORBIDDEN');
    expect(await code(s.service.testStorageBackend(TENANT, { backend_id: NFS }))).toBe('FORBIDDEN');
    expect(s.written.filter((w) => w.action === 'storage_backend.refused')).toHaveLength(3);
  });
});

describe('change (API-ENG-05)', () => {
  it('seals the secret, keeps the settings and clears the earlier test', async () => {
    const s = build();
    await s.service.testStorageBackend(ADMIN, { backend_id: NFS });
    const v = await s.service.updateStorageBackend(ADMIN, { backend_id: NFS }, { name: 'Main NFS', settings: { path: s.nfsFolder }, secret: 'plain-secret-1', enabled: true });
    expect(v).toMatchObject({ name: 'Main NFS', hasSecret: true, enabled: true, settings: { path: s.nfsFolder } });
    expect(v.lastTest).toBeUndefined();
    const stored = s.repo.rows.find((r) => r.id === NFS)!;
    expect(stored.secretSealed).toBeDefined();
    expect(stored.secretSealed).not.toContain('plain-secret-1');
    expect(s.written.at(-1)).toMatchObject({ action: 'storage_backend.changed', detail: { kind: 'nfs', fields: expect.arrayContaining(['secret (replaced)', 'settings', 'name', 'enabled']) } });
  });
  it('checks the settings of each kind and names the field', async () => {
    const s = build();
    expect(await fieldsOf(s.service.updateStorageBackend(ADMIN, { backend_id: NFS }, { settings: { path: '/mnt/../etc' } }))).toEqual(['path']);
    expect(await fieldsOf(s.service.updateStorageBackend(ADMIN, { backend_id: NFS }, { settings: {} }))).toEqual(['path']);
    expect(await fieldsOf(s.service.updateStorageBackend(ADMIN, { backend_id: S3 }, { settings: { region: 'ap-south-1' } }))).toEqual(['bucket']);
    expect(await fieldsOf(s.service.updateStorageBackend(ADMIN, { backend_id: S3 }, { settings: { region: 'ap-south-1', bucket: 'docs-bucket', endpoint: 'http://insecure.example.com' } }))).toEqual(['endpoint']);
    expect(await fieldsOf(s.service.updateStorageBackend(ADMIN, { backend_id: LOCAL }, { settings: { path: '/x' } }))).toEqual(['path']);
    expect(await fieldsOf(s.service.updateStorageBackend(ADMIN, { backend_id: NFS }, { extra: 1 }))).toEqual(['extra']);
    expect(await fieldsOf(s.service.updateStorageBackend(ADMIN, { backend_id: NFS }, {}))).toEqual(['(body)']);
    expect(await fieldsOf(s.service.updateStorageBackend(ADMIN, { backend_id: NFS }, { secret: 'short' }))).toEqual(['secret']);
    expect(await fieldsOf(s.service.updateStorageBackend(ADMIN, { backend_id: 'x' }, { enabled: true }))).toEqual(['backend_id']);
  });
  it('refuses an unknown backend, a name already used, and repeats with the same key once', async () => {
    const s = build();
    expect(await code(s.service.updateStorageBackend(ADMIN, { backend_id: '00000000-0000-4000-8000-0000000005ff' }, { enabled: true }))).toBe('NOT_FOUND');
    expect(await code(s.service.updateStorageBackend(ADMIN, { backend_id: NFS }, { name: 'Local disk' }))).toBe('BACKEND_NAME_TAKEN');
    await s.service.updateStorageBackend(ADMIN, { backend_id: NFS }, { enabled: true }, 'k1');
    await s.service.updateStorageBackend(ADMIN, { backend_id: NFS }, { enabled: true }, 'k1');
    expect(s.written.filter((w) => w.action === 'storage_backend.changed')).toHaveLength(1);
  });
});

describe('test (API-ENG-06) and choosing the storage', () => {
  it('says plainly what the test found, and keeps the result', async () => {
    const s = build();
    expect(await s.service.testStorageBackend(ADMIN, { backend_id: LOCAL })).toMatchObject({ ok: true, backendId: LOCAL });
    await s.service.updateStorageBackend(ADMIN, { backend_id: NFS }, { settings: { path: join(s.nfsFolder, 'missing') } });
    expect(await s.service.testStorageBackend(ADMIN, { backend_id: NFS })).toMatchObject({ ok: false, message: 'The folder does not exist or is not mounted.' });
    expect(await s.service.testStorageBackend(ADMIN, { backend_id: S3 })).toMatchObject({ ok: false, message: expect.stringContaining('not built') });
    expect(s.repo.rows.find((r) => r.id === NFS)?.lastTest).toMatchObject({ ok: false });
    expect(await code(s.service.testStorageBackend(ADMIN, { backend_id: '00000000-0000-4000-8000-0000000005ff' }))).toBe('NOT_FOUND');
  });
  it('chooses a storage only when it is switched on, built and tested ok, and then only one is in use', async () => {
    const s = build();
    expect(await code(s.service.updateStorageBackend(ADMIN, { backend_id: NFS }, { active: true }))).toBe('BACKEND_NOT_READY');
    await s.service.updateStorageBackend(ADMIN, { backend_id: NFS }, { settings: { path: s.nfsFolder }, enabled: true });
    expect(await code(s.service.updateStorageBackend(ADMIN, { backend_id: NFS }, { active: true }))).toBe('BACKEND_NOT_READY');
    await s.service.testStorageBackend(ADMIN, { backend_id: NFS });
    expect(await code(s.service.updateStorageBackend(ADMIN, { backend_id: NFS }, { settings: { path: s.nfsFolder }, active: true }))).toBe('BACKEND_NOT_READY');
    const v = await s.service.updateStorageBackend(ADMIN, { backend_id: NFS }, { active: true });
    expect(v.active).toBe(true);
    expect(s.repo.rows.filter((r) => r.active).map((r) => r.id)).toEqual([NFS]);
    expect(s.written.at(-1)).toMatchObject({ action: 'storage_backend.activated' });
    await s.service.updateStorageBackend(ADMIN, { backend_id: S3 }, { enabled: true });
    await s.service.testStorageBackend(ADMIN, { backend_id: S3 });
    expect(await code(s.service.updateStorageBackend(ADMIN, { backend_id: S3 }, { active: true }))).toBe('BACKEND_NOT_READY');
  });
  it('protects the storage in use from changes and from being unchosen', async () => {
    const s = build();
    expect(await code(s.service.updateStorageBackend(ADMIN, { backend_id: LOCAL }, { enabled: false }))).toBe('BACKEND_ACTIVE');
    expect(await code(s.service.updateStorageBackend(ADMIN, { backend_id: LOCAL }, { secret: 'another-secret' }))).toBe('BACKEND_ACTIVE');
    expect(await fieldsOf(s.service.updateStorageBackend(ADMIN, { backend_id: LOCAL }, { active: false }))).toEqual(['active']);
    expect(await code(s.service.updateStorageBackend(ADMIN, { backend_id: LOCAL }, { name: 'Local disk (main)' }))).toBe('OK');
  });
});

describe('start-up check (AC-DOC-31)', () => {
  it('reports the storage in use as working', async () => {
    const s = build();
    expect(await s.service.startupCheck()).toEqual({ ok: true, message: 'Storage "Local disk": The folder was written, read and cleaned up.' });
  });
  it('reports a clear message when the storage in use fails or none is chosen', async () => {
    const s = build();
    s.repo.rows.forEach((r) => { r.active = r.id === NFS; });
    s.repo.rows.find((r) => r.id === NFS)!.settings = { path: join(s.nfsFolder, 'gone') };
    expect(await s.service.startupCheck()).toEqual({ ok: false, message: 'Storage "NFS share": The folder does not exist or is not mounted.' });
    s.repo.rows.forEach((r) => { r.active = false; });
    expect(await s.service.startupCheck()).toEqual({ ok: false, message: 'No storage is chosen for this deployment.' });
  });
});
