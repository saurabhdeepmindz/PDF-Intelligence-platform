/**
 * @file    digital-signature-verification.service.spec.ts
 * @module  EPIC-RDX-01 Redaction, signatures and compliance
 *
 * @description
 * Tests of the service that checks the digital signatures of a stored document. In plain words: reads the own tenant's file, applies the list of trusted authorities of that tenant only, and writes a number-only audit entry.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-25
 *
 * @lld           LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @lld-file      docs/modules/RDX/lld/EPIC-RDX-01/LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @pseudo-source docs/modules/RDX/lld/EPIC-RDX-01/pseudo-code/backend/libs/documents/src/services/digital-signature-verification.service.spec.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RDX01-003
 * @ac       AC-RDX-11, AC-RDX-12, AC-RDX-13, AC-RDX-14, AC-SEC-RDX-01, AC-SEC-RDX-02, AC-SEC-RDX-04
 * @contract API-DOC-30, API-DOC-47, API-DOC-48, API-DOC-49
 * @subtask  ST-RDX01-003-BE-01
 */


import { readFileSync } from 'fs';
import { join } from 'path';
import type { Caller } from '@pdf/tenancy';
import { InMemoryTrustedAuthorities } from '../testing/in-memory-trusted-authorities';
import { DigitalSignatureVerificationService } from './digital-signature-verification.service';
import { TrustedAuthoritiesService } from './trusted-authorities.service';

const T1 = '22222222-2222-4222-8222-222222222222';
const T2 = '33333333-3333-4333-8333-333333333333';
const DOC = '44444444-4444-4444-8444-444444444444';
const A: Caller = { userId: 'user-a', tenantId: T1, role: 'A4' };
const dir = join(__dirname, '..', 'signatures', '__fixtures__');
const file = (n: string): Buffer => readFileSync(join(dir, n));
const outcome = async (p: Promise<unknown>): Promise<string> => { try { await p; return 'none'; } catch (e) { return (e as Error).message; } };

function setup(pdf = 'valid.pdf') {
  const written: Array<Record<string, unknown>> = [];
  const audit = { write: async (e: unknown) => { written.push(e as Record<string, unknown>); } } as never;
  const repo = new InMemoryTrustedAuthorities();
  const docs = { find: async (tenant: string, id: string) => (tenant === T1 && id === DOC ? ({ id: DOC, tenantId: T1, storageKey: 'k/doc', version: 3 } as never) : undefined) };
  const storage = { read: async (tenant: string) => { if (tenant !== T1) throw new Error('wrong tenant'); return file(pdf); } };
  return { svc: new DigitalSignatureVerificationService(docs, storage, repo, audit, () => new Date('2026-12-25T10:00:00Z')), authorities: new TrustedAuthoritiesService(repo, audit), written };
}

describe('DigitalSignatureVerificationService (US-RDX01-003)', () => {
  it('checks the signatures of a document against the trusted authorities of the tenant (AC-RDX-11, AC-RDX-13)', async () => {
    const { svc, authorities } = setup();
    expect((await svc.verify(A, { document_id: DOC })).signatures[0].status).toBe('untrusted');
    await authorities.create(A, { name: 'Root', certificate: file('ca.pem').toString() });
    const a = await svc.verify(A, { document_id: DOC });
    expect(a).toMatchObject({ documentId: DOC, version: 3, authorities: 1 });
    expect(a.signatures).toHaveLength(1);
    expect(a.signatures[0]).toMatchObject({ status: 'valid', reasons: [], documentChangedSince: false });
  });
  it('uses only the authorities of the own tenant (AC-SEC-RDX-01)', async () => {
    const { svc, authorities } = setup();
    await authorities.create({ ...A, tenantId: T2 }, { name: 'Root', certificate: file('ca.pem').toString() });
    const a = await svc.verify(A, { document_id: DOC });
    expect(a.authorities).toBe(0);
    expect(a.signatures[0].reasons).toEqual(['no_trusted_authorities']);
  });
  it('answers an empty list for a document without signatures', async () => {
    expect((await setup('plain.pdf').svc.verify(A, { document_id: DOC })).signatures).toEqual([]);
  });
  it('records numbers only in the audit trail (AC-SEC-RDX-04)', async () => {
    const { svc, written } = setup();
    await svc.verify(A, { document_id: DOC });
    expect(written).toEqual([expect.objectContaining({ action: 'signatures.verified', detail: { signatures: 1, valid: 0, invalid: 0 } })]);
    expect(JSON.stringify(written)).not.toContain('Asha');
  });
  it('refuses another tenant, an unknown or bad id and a role without the right (AC-SEC-RDX-01)', async () => {
    const { svc } = setup();
    expect(await outcome(svc.verify({ ...A, tenantId: T2 }, { document_id: DOC }))).toBe('NOT_FOUND');
    expect(await outcome(svc.verify(A, { document_id: '55555555-5555-4555-8555-555555555555' }))).toBe('NOT_FOUND');
    expect(await outcome(svc.verify(A, { document_id: 'nope' }))).toBe('NOT_FOUND');
    expect(await outcome(svc.verify({ ...A, role: 'A6' }, { document_id: DOC }))).toBe('FORBIDDEN');
  });
});
