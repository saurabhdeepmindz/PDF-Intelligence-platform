/**
 * @file    password-protection.service.spec.ts
 * @module  EPIC-OPS-01 PDF core operations
 *
 * @description
 * Tests of password protection and its rules. In plain words: each action is checked, a password is never kept in the clear, never written to the audit entry and never repeated in an error, and a document that cannot be used or belongs to another tenant is refused.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-OPS01-005
 * @ac       AC-OPS-17, AC-OPS-18, AC-OPS-19, AC-OPS-20, AC-SEC-OPS-01, AC-SEC-OPS-02, AC-SEC-OPS-04
 * @contract API-DOC-23
 * @subtask  ST-OPS01-005-BE-02
 */


import { InMemoryDocuments } from '../testing/in-memory-documents';
import { InMemoryOperations } from '../testing/in-memory-operations';
import { checkProtect } from '../operations/protect-rules';
import { PasswordProtectionService } from './password-protection.service';
import { AesSecretSealer } from './secret-sealer';

const T1 = '00000000-0000-4000-8000-000000000001';
const T2 = '00000000-0000-4000-8000-000000000002';
const TA = { userId: 'ta-1', tenantId: T1, role: 'A4' };
const OTHER = { userId: 'tb-1', tenantId: T2, role: 'A4' };
const ADMIN = { userId: 'admin-1', tenantId: 'platform', role: 'A3' };
const ID = (n: number) => `00000000-0000-4000-8000-0000000001${String(n).padStart(2, '0')}`;
const SECRET = 'Tr0ub4dor&3-secret';
const OWNER = 'Own3r-pass-word';
const code = (p: Promise<unknown>) => p.then(() => 'OK', (e: Error) => e.message);
const problems = (p: Promise<unknown>) => p.then(() => [], (e: { fields?: { field: string; problem: string }[] }) => e.fields ?? []);
const names = (run: () => unknown): string[] => { try { run(); return []; } catch (e) { return ((e as { fields?: { field: string }[] }).fields ?? []).map((f) => f.field); } };

async function build(status = 'active') {
  const docs = new InMemoryDocuments();
  const ops = new InMemoryOperations();
  const written: Record<string, unknown>[] = [];
  const cache = new Map<string, unknown>();
  const idempotency = { intercept: async <T>(t: string, k: string, run: () => Promise<T>): Promise<T> => { const id = `${t}:${k}`; if (!cache.has(id)) cache.set(id, await run()); return cache.get(id) as T; } };
  const sealer = new AesSecretSealer('a-test-only-platform-key');
  const service = new PasswordProtectionService(ops, docs, { statusOf: async () => status }, { write: async (e) => { written.push(e as unknown as Record<string, unknown>); } }, idempotency as never, sealer);
  const make = async (tenantId: string, n: number, over: Record<string, unknown> = {}) => {
    const d = await docs.save({ id: ID(n), tenantId, title: `Doc ${n}`, tags: [], metadata: {}, profile: 'extract_and_structure', originalName: `d${n}.pdf`, contentType: 'application/pdf', sizeBytes: 1000, contentHash: String(n).repeat(64).slice(0, 64), storageKey: `k${n}`, createdBy: 'u', pageCount: 9, ...over } as never);
    const row = docs.rows.find((x) => x.id === d.id); if (row) row.status = (over.status as typeof row.status) ?? 'Queued';
    return d;
  };
  return { docs, ops, written, service, make, sealer };
}

describe('AesSecretSealer', () => {
  it('opens what it sealed, never seals the same text twice the same way and refuses a changed text', () => {
    const s = new AesSecretSealer('a-test-only-platform-key');
    const a = s.seal(SECRET);
    expect(a).not.toContain(SECRET);
    expect(s.open(a)).toBe(SECRET);
    expect(s.seal(SECRET)).not.toBe(a);
    expect(() => s.open(a.slice(0, -2) + 'AA')).toThrow();
    expect(() => new AesSecretSealer('other-platform-key-x').open(a)).toThrow();
    expect(() => s.open('nonsense')).toThrow('SEALED_SECRET_INVALID');
    expect(() => new AesSecretSealer('short')).toThrow('SECRET_CIPHER_KEY_TOO_SHORT');
  });
});

describe('checkProtect', () => {
  it('reads each action and fills the rights', () => {
    expect(checkProtect({ action: 'encrypt', user_password: SECRET })).toMatchObject({ action: 'encrypt', userPassword: SECRET, permissions: { print: true, copy: true, edit: true } });
    expect(checkProtect({ action: 'encrypt', user_password: SECRET, owner_password: OWNER, permissions: { copy: false } })).toMatchObject({ ownerPassword: OWNER, permissions: { print: true, copy: false, edit: true } });
    expect(checkProtect({ action: 'decrypt', password: SECRET })).toMatchObject({ password: SECRET });
    expect(checkProtect({ action: 'permissions', owner_password: OWNER, permissions: { print: false, edit: false } }).permissions).toEqual({ print: false, copy: true, edit: false });
  });
  it('names every wrong field and never repeats a password', () => {
    expect(names(() => checkProtect({}))).toEqual(['action']);
    expect(names(() => checkProtect({ action: 'lock' }))).toEqual(['action']);
    expect(names(() => checkProtect({ action: 'encrypt' }))).toEqual(['user_password']);
    expect(names(() => checkProtect({ action: 'encrypt', user_password: 'abc' }))).toEqual(['user_password']);
    expect(names(() => checkProtect({ action: 'encrypt', user_password: SECRET, owner_password: SECRET }))).toEqual(['owner_password']);
    expect(names(() => checkProtect({ action: 'encrypt', user_password: SECRET, password: 'x' }))).toEqual(['password']);
    expect(names(() => checkProtect({ action: 'decrypt' }))).toEqual(['password']);
    expect(names(() => checkProtect({ action: 'decrypt', password: SECRET, permissions: { print: true } }))).toEqual(['permissions']);
    expect(names(() => checkProtect({ action: 'permissions', permissions: { print: false } }))).toEqual(['owner_password']);
    expect(names(() => checkProtect({ action: 'permissions', owner_password: OWNER }))).toEqual(['permissions']);
    expect(names(() => checkProtect({ action: 'permissions', owner_password: OWNER, permissions: {} }))).toEqual(['permissions']);
    expect(names(() => checkProtect({ action: 'encrypt', user_password: SECRET, permissions: { run: true, print: 'no' } }))).toEqual(['permissions.run', 'permissions.print']);
    expect(names(() => checkProtect({ action: 'decrypt', password: 'bad\u0000' }))).toEqual(['password']);
    expect(names(() => checkProtect({ action: 'encrypt', user_password: 'x'.repeat(129) }))).toEqual(['user_password']);
    let text = '';
    try { checkProtect({ action: 'encrypt', user_password: SECRET, owner_password: SECRET }); } catch (e) { text = JSON.stringify((e as { fields: unknown }).fields); }
    expect(text).not.toContain(SECRET);
  });
});

describe('protectDocument (API-DOC-23)', () => {
  it('queues the request with the passwords sealed, leaves the original unchanged and keeps the passwords out of the audit entry', async () => {
    const s = await build();
    await s.make(T1, 1);
    const before = JSON.stringify(s.docs.rows);
    const r = await s.service.protectDocument(TA, ID(1), { action: 'encrypt', user_password: SECRET, owner_password: OWNER, permissions: { copy: false } });
    expect(r.action).toBe('encrypt');
    const row = s.ops.rows[0];
    expect(row).toMatchObject({ id: r.jobId, kind: 'protect', state: 'queued', params: { action: 'encrypt', permissions: { print: true, copy: false, edit: true } } });
    const sealed = (row.params as { sealed: Record<string, string> }).sealed;
    expect(s.sealer.open(sealed.user_password)).toBe(SECRET);
    expect(s.sealer.open(sealed.owner_password)).toBe(OWNER);
    expect(JSON.stringify(row)).not.toContain(SECRET);
    expect(JSON.stringify(row)).not.toContain(OWNER);
    expect(JSON.stringify(s.written)).not.toContain(SECRET);
    expect(JSON.stringify(s.written)).not.toContain(OWNER);
    expect(s.written.at(-1)).toMatchObject({ action: 'document.protect_requested', result: 'success', detail: { action: 'encrypt', has_owner_key: true } });
    expect(JSON.stringify(s.docs.rows)).toBe(before);
  });
  it('seals the password of a decrypt request and keeps no rights with it', async () => {
    const s = await build();
    await s.make(T1, 1);
    await s.service.protectDocument(TA, ID(1), { action: 'decrypt', password: SECRET });
    const p = s.ops.rows[0].params as Record<string, unknown>;
    expect(p.permissions).toBeUndefined();
    expect(s.sealer.open((p.sealed as Record<string, string>).password)).toBe(SECRET);
    expect(JSON.stringify(s.written)).not.toContain(SECRET);
  });
  it('refuses a wrong body and a source that cannot be used without echoing a password', async () => {
    const s = await build();
    await s.make(T1, 1); await s.make(T1, 2, { status: 'Quarantined' });
    const bad = await problems(s.service.protectDocument(TA, ID(1), { action: 'encrypt', user_password: SECRET, owner_password: SECRET }));
    expect(bad.map((f) => f.field)).toEqual(['owner_password']);
    expect(JSON.stringify(bad)).not.toContain(SECRET);
    expect((await problems(s.service.protectDocument(TA, ID(2), { action: 'decrypt', password: SECRET }))).map((f) => f.field)).toEqual(['document_id']);
    expect(s.ops.rows).toHaveLength(0);
    expect(JSON.stringify(s.written)).not.toContain(SECRET);
    expect(s.written.at(-1)).toMatchObject({ action: 'document.refused', detail: { code: 'VALIDATION_FAILED', operation: 'protect' } });
  });
  it('treats another tenant, a missing document and a hostile identifier as not found; the administrator is refused', async () => {
    const s = await build();
    await s.make(T1, 1);
    for (const id of [ID(1), ID(9), "x'; DROP TABLE documents;--", '']) expect(await code(s.service.protectDocument(OTHER, id, { action: 'decrypt', password: SECRET }))).toBe('NOT_FOUND');
    expect(await code(s.service.protectDocument(ADMIN, ID(1), { action: 'decrypt', password: SECRET }))).toBe('FORBIDDEN');
    expect(s.ops.rows).toHaveLength(0);
  });
  it('gives the first answer for a repeated key and refuses a closed tenant', async () => {
    const s = await build();
    await s.make(T1, 1);
    const body = { action: 'decrypt', password: SECRET };
    const a = await s.service.protectDocument(TA, ID(1), body, 'k');
    expect(await s.service.protectDocument(TA, ID(1), body, 'k')).toEqual(a);
    expect(s.ops.rows).toHaveLength(1);
    const closed = await build('removed');
    expect(await code(closed.service.protectDocument(TA, ID(1), body))).toBe('TRANSITION_REFUSED');
  });
});
