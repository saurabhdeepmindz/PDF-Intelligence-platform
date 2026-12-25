/**
 * @file    trusted-authorities.service.spec.ts
 * @module  EPIC-RDX-01 Redaction, signatures and compliance
 *
 * @description
 * Tests of the list of trusted certificate authorities. In plain words: one real authority certificate per entry, per tenant, with the refusals the contract names.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-25
 *
 * @lld           LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @lld-file      docs/modules/RDX/lld/EPIC-RDX-01/LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @pseudo-source docs/modules/RDX/lld/EPIC-RDX-01/pseudo-code/backend/libs/documents/src/services/trusted-authorities.service.spec.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RDX01-003
 * @ac       AC-RDX-11, AC-RDX-12, AC-RDX-13, AC-RDX-14, AC-SEC-RDX-01, AC-SEC-RDX-02, AC-SEC-RDX-04
 * @contract API-DOC-30, API-DOC-47, API-DOC-48, API-DOC-49
 * @subtask  ST-RDX01-003-BE-03
 */


import { readFileSync } from 'fs';
import { join } from 'path';
import type { Caller } from '@pdf/tenancy';
import { InMemoryTrustedAuthorities } from '../testing/in-memory-trusted-authorities';
import { MAX_AUTHORITIES, TrustedAuthoritiesService } from './trusted-authorities.service';

const T1 = '22222222-2222-4222-8222-222222222222';
const T2 = '33333333-3333-4333-8333-333333333333';
const A: Caller = { userId: 'user-a', tenantId: T1, role: 'A4' };
const pem = (n: string): string => readFileSync(join(__dirname, '..', 'signatures', '__fixtures__', n), 'utf8');
const outcome = async (p: Promise<unknown>): Promise<{ code: string; fields: string[] }> => { try { await p; return { code: 'none', fields: [] }; } catch (e) { return { code: (e as Error).message, fields: ((e as { fields?: Array<{ field: string }> }).fields ?? []).map((f) => f.field) }; } };

function setup() {
  const written: Array<Record<string, unknown>> = [];
  const repo = new InMemoryTrustedAuthorities();
  return { svc: new TrustedAuthoritiesService(repo, { write: async (e: unknown) => { written.push(e as Record<string, unknown>); } } as never, () => new Date()), repo, written };
}

describe('TrustedAuthoritiesService (US-RDX01-003)', () => {
  it('keeps the certificate of an authority of the own tenant and records its fingerprint, never the certificate (AC-RDX-13, AC-SEC-RDX-04)', async () => {
    const { svc, repo, written } = setup();
    const r = await svc.create(A, { name: 'Test Root', certificate: pem('ca.pem') });
    expect(r).toMatchObject({ tenantId: T1, name: 'Test Root', createdBy: 'user-a' });
    expect(r.fingerprint).toMatch(/^[0-9A-F:]{95}$/);
    expect(r.subject).toContain('Fixture Root CA');
    expect(repo.rows).toHaveLength(1);
    expect(written).toEqual([expect.objectContaining({ action: 'trusted_authority.created', detail: { fingerprint: r.fingerprint } })]);
    expect(JSON.stringify(written)).not.toContain('BEGIN CERTIFICATE');
  });
  it('lists only the authorities of the own tenant and removes only its own (AC-RDX-13)', async () => {
    const { svc } = setup();
    const mine = await svc.create(A, { name: 'Zed', certificate: pem('ca.pem') });
    await svc.create(A, { name: 'Alpha', certificate: pem('ca2.pem') });
    const other = await svc.create({ ...A, tenantId: T2 }, { name: 'Zed', certificate: pem('ca.pem') });
    expect((await svc.list(A)).map((t) => t.name)).toEqual(['Alpha', 'Zed']);
    expect((await outcome(svc.remove(A, { authority_id: other.id }))).code).toBe('NOT_FOUND');
    await svc.remove(A, { authority_id: mine.id });
    expect((await svc.list(A)).map((t) => t.name)).toEqual(['Alpha']);
    expect((await svc.list({ ...A, tenantId: T2 })).map((t) => t.name)).toEqual(['Zed']);
    expect((await outcome(svc.remove(A, { authority_id: 'nope' }))).code).toBe('NOT_FOUND');
  });
  it('refuses what is not one real certificate, a repeat and a role without the right (AC-SEC-RDX-01, AC-SEC-RDX-02)', async () => {
    const { svc, written } = setup();
    await svc.create(A, { name: 'Root', certificate: pem('ca.pem') });
    expect(await outcome(svc.create(A, { name: 'Root', certificate: pem('ca2.pem') }))).toEqual({ code: 'VALIDATION_FAILED', fields: ['name'] });
    expect(await outcome(svc.create(A, { name: 'Again', certificate: pem('ca.pem') }))).toEqual({ code: 'VALIDATION_FAILED', fields: ['name'] });
    expect(await outcome(svc.create(A, { name: '', certificate: pem('ca.pem') }))).toEqual({ code: 'VALIDATION_FAILED', fields: ['name'] });
    expect(await outcome(svc.create(A, { name: 'Two', certificate: pem('ca.pem') + pem('ca2.pem') }))).toEqual({ code: 'VALIDATION_FAILED', fields: ['certificate'] });
    expect(await outcome(svc.create(A, { name: 'Junk', certificate: '-----BEGIN CERTIFICATE-----\nAAAA\n-----END CERTIFICATE-----' }))).toEqual({ code: 'VALIDATION_FAILED', fields: ['certificate'] });
    expect(await outcome(svc.create(A, { name: 'Key', certificate: `-----BEGIN ${'PRIVATE'} KEY-----\nAAAA\n-----END ${'PRIVATE'} KEY-----` }))).toEqual({ code: 'VALIDATION_FAILED', fields: ['certificate'] });
    expect(await outcome(svc.create(A, { name: 'Big', certificate: 'x'.repeat(20000) }))).toEqual({ code: 'VALIDATION_FAILED', fields: ['certificate'] });
    expect(await outcome(svc.create(A, null))).toEqual({ code: 'VALIDATION_FAILED', fields: ['name'] });
    expect(await outcome(svc.create(A, { name: 'Extra', certificate: pem('ca2.pem'), tenant_id: T2 }))).toEqual({ code: 'VALIDATION_FAILED', fields: ['tenant_id'] });
    expect((await outcome(svc.create({ ...A, role: 'A6' }, { name: 'Ok', certificate: pem('ca2.pem') }))).code).toBe('FORBIDDEN');
    expect((await outcome(svc.list({ ...A, role: 'A6' }))).code).toBe('FORBIDDEN');
    expect(written.filter((w) => w.action === 'trusted_authority.refused')).toHaveLength(9);
  });
  it('refuses a certificate that is not an authority and one that has expired (AC-SEC-RDX-02)', async () => {
    const { svc, repo } = setup();
    expect(await outcome(svc.create(A, { name: 'Signer', certificate: pem('leaf.pem') }))).toEqual({ code: 'VALIDATION_FAILED', fields: ['certificate'] });
    expect(await outcome(svc.create(A, { name: 'Old', certificate: pem('expired-ca.pem') }))).toEqual({ code: 'VALIDATION_FAILED', fields: ['certificate'] });
    expect(repo.rows).toHaveLength(0);
  });
  it('refuses the authority after the limit of a tenant', async () => {
    const { svc, repo } = setup();
    const row = await svc.create(A, { name: 'First', certificate: pem('ca.pem') });
    for (let i = 1; i < MAX_AUTHORITIES; i += 1) repo.rows.push({ ...row, id: `00000000-0000-4000-8000-${String(i).padStart(12, '0')}`, name: `Filler ${i}`, fingerprint: `FP${i}` });
    expect(await outcome(svc.create(A, { name: 'One more', certificate: pem('ca2.pem') }))).toEqual({ code: 'VALIDATION_FAILED', fields: ['name'] });
  });
});
