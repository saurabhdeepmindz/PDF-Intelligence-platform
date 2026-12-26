/**
 * @file    document-signing.service.spec.ts
 * @module  EPIC-RDX-01 Redaction, signatures and compliance
 *
 * @description
 * Tests of the signing of a stored document. In plain words: the file of the own tenant is signed with the chosen identity, stored as a new version that reads back as valid, and the key never appears in the audit trail.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-25
 *
 * @lld           LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @lld-file      docs/modules/RDX/lld/EPIC-RDX-01/LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @pseudo-source docs/modules/RDX/lld/EPIC-RDX-01/pseudo-code/backend/libs/documents/src/services/document-signing.service.spec.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RDX01-004
 * @ac       AC-RDX-15, AC-RDX-16, AC-RDX-17, AC-RDX-18, AC-RDX-19, AC-SEC-RDX-01, AC-SEC-RDX-02, AC-SEC-RDX-04
 * @contract API-DOC-31, API-DOC-50, API-DOC-51, API-DOC-52
 * @subtask  ST-RDX01-004-BE-01
 */


import { X509Certificate } from 'crypto';
import { readFileSync } from 'fs';
import { join } from 'path';
import type { Caller } from '@pdf/tenancy';
import { verifySignatures } from '../signatures/verify-signatures';
import { InMemorySigningIdentities } from '../testing/in-memory-signing-identities';
import { makeIdentity } from '../testing/test-certificates';
import { DocumentSigningService } from './document-signing.service';
import { AesSecretSealer } from './secret-sealer';
import { SigningIdentitiesService } from './signing-identities.service';

const T1 = '22222222-2222-4222-8222-222222222222';
const T2 = '33333333-3333-4333-8333-333333333333';
const DOC = '44444444-4444-4444-8444-444444444444';
const A: Caller = { userId: 'user-a', tenantId: T1, role: 'A4' };
const plain = readFileSync(join(__dirname, '..', 'signatures', '__fixtures__', 'plain.pdf'));
const ca = makeIdentity({ cn: 'Spec Root', ca: true });
const signer = makeIdentity({ cn: 'Asha Kumar', org: 'KCHSL', issuer: ca });
const outcome = async (p: Promise<unknown>): Promise<{ code: string; fields: string[] }> => { try { await p; return { code: 'none', fields: [] }; } catch (e) { return { code: (e as Error).message, fields: ((e as { fields?: Array<{ field: string }> }).fields ?? []).map((f) => f.field) }; } };

async function setup(status = 'Completed') {
  const written: Array<Record<string, unknown>> = [];
  const audit = { write: async (e: unknown) => { written.push(e as Record<string, unknown>); } } as never;
  const sealer = new AesSecretSealer('spec-only-sealing-key-123456');
  const repo = new InMemorySigningIdentities();
  const added: Array<{ name: string; bytes: Buffer; key: string }> = [];
  const docs = { find: async (tenant: string, id: string) => (tenant === T1 && id === DOC ? ({ id: DOC, tenantId: T1, storageKey: 'k/doc', originalName: 'agreement.pdf', status, version: 1 } as never) : undefined) };
  const storage = { read: async () => plain };
  const versions = { addVersion: async (_c: Caller, _id: string, file: { name: string; bytes: Buffer }, key: string) => { added.push({ name: file.name, bytes: file.bytes, key }); return { version: 1 + added.length }; } };
  const svc = new DocumentSigningService(docs, storage, repo, sealer, versions, audit, undefined, () => new Date('2026-12-26T10:00:00Z'));
  const identity = await new SigningIdentitiesService(repo, sealer, audit).create(A, { name: 'Asha', certificate: signer.certificatePem, private_key: signer.privateKeyPem });
  return { svc, identity, added, written, repo };
}

describe('DocumentSigningService (US-RDX01-004)', () => {
  it('signs the stored file and stores it as a new version that reads back as valid (AC-RDX-15, AC-RDX-18)', async () => {
    const { svc, identity, added } = await setup();
    const a = await svc.sign(A, { document_id: DOC }, { identity_id: identity.id, reason: 'Approved', location: 'Mumbai' });
    expect(a).toMatchObject({ documentId: DOC, fromVersion: 1, version: 2, identityId: identity.id, signer: 'Asha Kumar', signatures: 1, reason: 'Approved', location: 'Mumbai' });
    expect(a.signedAt.toISOString()).toBe('2026-12-26T10:00:00.000Z');
    expect(added).toHaveLength(1);
    expect(added[0].name).toBe('signed-agreement.pdf');
    expect(added[0].bytes.subarray(0, plain.length).equals(plain)).toBe(true);
    const r = verifySignatures(added[0].bytes, [new X509Certificate(ca.certificatePem)], new Date()).signatures;
    expect(r).toHaveLength(1);
    expect(r[0]).toMatchObject({ status: 'valid', signer: expect.objectContaining({ name: 'Asha Kumar', organisation: 'KCHSL' }) });
  });
  it('records the identity and the versions, never the key, in the audit trail (AC-RDX-19, AC-SEC-RDX-04)', async () => {
    const { svc, identity, written } = await setup();
    await svc.sign(A, { document_id: DOC }, { identity_id: identity.id });
    const entry = written.find((w) => w.action === 'document.signed');
    expect(entry).toMatchObject({ targetId: DOC, detail: { identity_id: identity.id, from_version: 1, to_version: 2, signatures: 1 } });
    expect(JSON.stringify(written)).not.toContain('PRIVATE');
  });
  it('refuses another tenant, an unknown document and a role without the right (AC-SEC-RDX-01)', async () => {
    const { svc, identity } = await setup();
    expect((await outcome(svc.sign({ ...A, tenantId: T2 }, { document_id: DOC }, { identity_id: identity.id }))).code).toBe('NOT_FOUND');
    expect((await outcome(svc.sign(A, { document_id: 'nope' }, { identity_id: identity.id }))).code).toBe('NOT_FOUND');
    expect((await outcome(svc.sign({ ...A, role: 'A6' }, { document_id: DOC }, { identity_id: identity.id }))).code).toBe('FORBIDDEN');
  });
  it('refuses an identity of another tenant, a bad body and a document that cannot be used (AC-SEC-RDX-02)', async () => {
    const { svc, identity, repo } = await setup();
    repo.rows.push({ ...repo.rows[0], id: '55555555-5555-4555-8555-555555555555', tenantId: T2, name: 'Theirs', fingerprint: 'X' });
    expect(await outcome(svc.sign(A, { document_id: DOC }, { identity_id: '55555555-5555-4555-8555-555555555555' }))).toEqual({ code: 'VALIDATION_FAILED', fields: ['identity_id'] });
    for (const bad of [{}, { identity_id: 'x' }, { identity_id: identity.id, reason: 5 }, { identity_id: identity.id, reason: 'é' }, { identity_id: identity.id, location: 'x'.repeat(201) }, { identity_id: identity.id, tenant_id: T2 }, null]) {
      expect((await outcome(svc.sign(A, { document_id: DOC }, bad))).code).toBe('VALIDATION_FAILED');
    }
    expect(await outcome((await setup('Failed')).svc.sign(A, { document_id: DOC }, { identity_id: identity.id }))).toMatchObject({ code: 'VALIDATION_FAILED' });
  });
  it('refuses a file that cannot be signed and an identity whose certificate has expired', async () => {
    const forms = Buffer.from(plain.toString('latin1').replace('/Type /Catalog', '/Type /Catalog /AcroForm << /Fields [] >>'), 'latin1');
    const { identity, repo, svc } = await setup();
    const withForms = new DocumentSigningService({ find: async () => ({ id: DOC, tenantId: T1, storageKey: 'k', originalName: 'f.pdf', status: 'Completed', version: 1 } as never) }, { read: async () => forms }, repo, new AesSecretSealer('spec-only-sealing-key-123456'), { addVersion: async () => ({ version: 2 }) }, { write: async () => undefined } as never);
    expect(await outcome(withForms.sign(A, { document_id: DOC }, { identity_id: identity.id }))).toEqual({ code: 'VALIDATION_FAILED', fields: ['document_id'] });
    repo.rows[0].notAfter = new Date('2026-01-01T00:00:00Z');
    expect(await outcome(svc.sign(A, { document_id: DOC }, { identity_id: identity.id }))).toEqual({ code: 'VALIDATION_FAILED', fields: ['identity_id'] });
  });
});
