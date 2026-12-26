/**
 * @file    signing-identities.service.spec.ts
 * @module  EPIC-RDX-01 Redaction, signatures and compliance
 *
 * @description
 * Tests of the signing identities of a tenant. In plain words: the key is checked, kept sealed and never returned or audited; a name and a certificate are used once per tenant.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-25
 *
 * @lld           LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @lld-file      docs/modules/RDX/lld/EPIC-RDX-01/LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @pseudo-source docs/modules/RDX/lld/EPIC-RDX-01/pseudo-code/backend/libs/documents/src/services/signing-identities.service.spec.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RDX01-004
 * @ac       AC-RDX-15, AC-RDX-16, AC-RDX-17, AC-RDX-18, AC-RDX-19, AC-SEC-RDX-01, AC-SEC-RDX-02, AC-SEC-RDX-04
 * @contract API-DOC-31, API-DOC-50, API-DOC-51, API-DOC-52
 * @subtask  ST-RDX01-004-BE-03
 */


import { generateKeyPairSync } from 'crypto';
import type { Caller } from '@pdf/tenancy';
import { InMemorySigningIdentities } from '../testing/in-memory-signing-identities';
import { makeIdentity } from '../testing/test-certificates';
import { AesSecretSealer } from './secret-sealer';
import { MAX_IDENTITIES, SigningIdentitiesService } from './signing-identities.service';

const T1 = '22222222-2222-4222-8222-222222222222';
const T2 = '33333333-3333-4333-8333-333333333333';
const A: Caller = { userId: 'user-a', tenantId: T1, role: 'A4' };
const sealer = new AesSecretSealer('spec-only-sealing-key-123456');
const mine = makeIdentity({ cn: 'Asha Kumar', org: 'KCHSL' });
const other = makeIdentity({ cn: 'Ravi Rao', org: 'KCHSL' });
const body = (who = mine, name = 'Asha') => ({ name, certificate: who.certificatePem, private_key: who.privateKeyPem });
const outcome = async (p: Promise<unknown>): Promise<{ code: string; fields: string[] }> => { try { await p; return { code: 'none', fields: [] }; } catch (e) { return { code: (e as Error).message, fields: ((e as { fields?: Array<{ field: string }> }).fields ?? []).map((f) => f.field) }; } };

function setup() {
  const written: Array<Record<string, unknown>> = [];
  const repo = new InMemorySigningIdentities();
  return { svc: new SigningIdentitiesService(repo, sealer, { write: async (e: unknown) => { written.push(e as Record<string, unknown>); } } as never, () => new Date()), repo, written };
}

describe('SigningIdentitiesService (US-RDX01-004)', () => {
  it('keeps the certificate open and the key sealed, and writes the fingerprint, never the key, to the audit trail (AC-RDX-19, AC-SEC-RDX-04)', async () => {
    const { svc, repo, written } = setup();
    const r = await svc.create(A, body());
    expect(r).toMatchObject({ tenantId: T1, name: 'Asha', provider: 'builtin', createdBy: 'user-a' });
    expect(r.subject).toContain('Asha Kumar');
    expect(r.sealedKey).not.toContain('PRIVATE');
    expect(sealer.open(r.sealedKey)).toBe(mine.privateKeyPem);
    expect(repo.rows).toHaveLength(1);
    expect(written).toEqual([expect.objectContaining({ action: 'signing_identity.created', detail: { fingerprint: r.fingerprint, provider: 'builtin' } })]);
    const log = JSON.stringify(written);
    expect(log).not.toContain('PRIVATE');
    expect(log).not.toContain(mine.privateKeyPem.split('\n')[1]);
  });
  it('lists and removes only the identities of the own tenant (AC-SEC-RDX-01)', async () => {
    const { svc } = setup();
    const a = await svc.create(A, body(mine, 'Zed'));
    await svc.create(A, body(other, 'Alpha'));
    const b = await svc.create({ ...A, tenantId: T2 }, body(mine, 'Zed'));
    expect((await svc.list(A)).map((t) => t.name)).toEqual(['Alpha', 'Zed']);
    expect((await outcome(svc.remove(A, { identity_id: b.id }))).code).toBe('NOT_FOUND');
    await svc.remove(A, { identity_id: a.id });
    expect((await svc.list(A)).map((t) => t.name)).toEqual(['Alpha']);
    expect((await outcome(svc.remove(A, { identity_id: 'nope' }))).code).toBe('NOT_FOUND');
  });
  it('refuses a key that is not the certificate\'s, a key without a kind it can sign with, and what is not one certificate and one key (AC-SEC-RDX-02)', async () => {
    const { svc } = setup();
    expect(await outcome(svc.create(A, { ...body(), private_key: other.privateKeyPem }))).toEqual({ code: 'VALIDATION_FAILED', fields: ['private_key'] });
    const ed = generateKeyPairSync('ed25519').privateKey.export({ type: 'pkcs8', format: 'pem' }) as string;
    expect(await outcome(svc.create(A, { ...body(), private_key: ed }))).toEqual({ code: 'VALIDATION_FAILED', fields: ['private_key'] });
    const weak = generateKeyPairSync('rsa', { modulusLength: 1024 }).privateKey.export({ type: 'pkcs8', format: 'pem' }) as string;
    expect(await outcome(svc.create(A, { ...body(), private_key: weak }))).toEqual({ code: 'VALIDATION_FAILED', fields: ['private_key'] });
    const locked = generateKeyPairSync('rsa', { modulusLength: 2048 }).privateKey.export({ type: 'pkcs8', format: 'pem', cipher: 'aes-256-cbc', passphrase: 'x' }) as string;
    expect(await outcome(svc.create(A, { ...body(), private_key: locked }))).toEqual({ code: 'VALIDATION_FAILED', fields: ['private_key'] });
    expect(await outcome(svc.create(A, { ...body(), certificate: mine.certificatePem + other.certificatePem }))).toEqual({ code: 'VALIDATION_FAILED', fields: ['certificate'] });
    expect(await outcome(svc.create(A, { ...body(), certificate: 'x'.repeat(20000) }))).toEqual({ code: 'VALIDATION_FAILED', fields: ['certificate'] });
    expect(await outcome(svc.create(A, { name: 'No key', certificate: mine.certificatePem }))).toEqual({ code: 'VALIDATION_FAILED', fields: ['private_key'] });
    expect(await outcome(svc.create(A, { ...body(), provider: 'outside' }))).toEqual({ code: 'VALIDATION_FAILED', fields: ['provider'] });
    expect(await outcome(svc.create(A, { ...body(), tenant_id: T2 }))).toEqual({ code: 'VALIDATION_FAILED', fields: ['tenant_id'] });
    expect(await outcome(svc.create(A, { ...body(), name: '' }))).toEqual({ code: 'VALIDATION_FAILED', fields: ['name'] });
    expect(await outcome(svc.create(A, null))).toEqual({ code: 'VALIDATION_FAILED', fields: ['name'] });
  });
  it('refuses an expired certificate, a repeat, the limit and a role without the right (AC-SEC-RDX-01)', async () => {
    const { svc, repo, written } = setup();
    expect(await outcome(svc.create(A, body(makeIdentity({ cn: 'Old', fromDays: -300, toDays: -100 }))))).toEqual({ code: 'VALIDATION_FAILED', fields: ['certificate'] });
    await svc.create(A, body());
    expect(await outcome(svc.create(A, body(mine, 'Again')))).toEqual({ code: 'VALIDATION_FAILED', fields: ['name'] });
    expect((await outcome(svc.create({ ...A, role: 'A6' }, body(other, 'Ok')))).code).toBe('FORBIDDEN');
    expect((await outcome(svc.list({ ...A, role: 'A6' }))).code).toBe('FORBIDDEN');
    const row = repo.rows[0];
    for (let i = 1; i < MAX_IDENTITIES; i += 1) repo.rows.push({ ...row, id: `00000000-0000-4000-8000-${String(i).padStart(12, '0')}`, name: `Filler ${i}`, fingerprint: `FP${i}` });
    expect(await outcome(svc.create(A, body(other, 'One more')))).toEqual({ code: 'VALIDATION_FAILED', fields: ['name'] });
    expect(written.filter((w) => w.action === 'signing_identity.refused').length).toBeGreaterThanOrEqual(3);
  });
});
