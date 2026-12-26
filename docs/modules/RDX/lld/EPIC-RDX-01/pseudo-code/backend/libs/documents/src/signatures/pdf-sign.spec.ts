/**
 * @file    pdf-sign.spec.ts
 * @module  EPIC-RDX-01 Redaction, signatures and compliance
 *
 * @description
 * Tests of the signing of a PDF: a file signed here is read back by the check of the same library. In plain words: the signature is valid for the trusted authority, an earlier signature stays valid, a changed file is not, and files that cannot be signed are refused.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-26
 *
 * @lld           LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @lld-file      docs/modules/RDX/lld/EPIC-RDX-01/LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @pseudo-source docs/modules/RDX/lld/EPIC-RDX-01/pseudo-code/backend/libs/documents/src/signatures/pdf-sign.spec.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RDX01-004
 * @ac       AC-RDX-15, AC-RDX-18
 * @contract API-DOC-31
 * @subtask  ST-RDX01-004-BE-02
 */


import { X509Certificate } from 'crypto';
import { readFileSync } from 'fs';
import { join } from 'path';
import { makeIdentity } from '../testing/test-certificates';
import { SigningProblem } from './pdf-sign';
import { BuiltInSigningProvider, providerList } from './signing-provider';
import { verifySignatures } from './verify-signatures';

const plain = readFileSync(join(__dirname, '__fixtures__', 'plain.pdf'));
const at = new Date('2026-12-26T10:00:00Z');
const provider = new BuiltInSigningProvider();
const ca = makeIdentity({ cn: 'Spec Root CA', ca: true });
const signer = makeIdentity({ cn: 'Asha Kumar', org: 'KCHSL', issuer: ca });
const trusted = [new X509Certificate(ca.certificatePem)];
const sign = (pdf: Buffer, who = signer, opts: { reason?: string; location?: string } = {}): Buffer => provider.sign(pdf, { certificatePem: who.certificatePem, privateKeyPem: who.privateKeyPem }, { name: who.cn, at, ...opts });

describe('signing of a PDF', () => {
  it('makes a signature the check reads as valid for the trusted authority (AC-RDX-15)', () => {
    const signed = sign(plain, signer, { reason: 'Approved (final)', location: 'Mumbai' });
    const r = verifySignatures(signed, trusted, new Date());
    expect(r.signatures).toHaveLength(1);
    expect(r.signatures[0]).toMatchObject({ status: 'valid', reasons: [], documentChangedSince: false, digestAlgorithm: 'sha256', signedAtSource: 'signature' });
    expect(r.signatures[0].signer).toMatchObject({ name: 'Asha Kumar', organisation: 'KCHSL' });
    expect(r.signatures[0].signedAt?.toISOString()).toBe('2026-12-26T10:00:00.000Z');
    expect(signed.subarray(0, plain.length).equals(plain)).toBe(true);
    expect(signed.toString('latin1')).toContain('/Reason (Approved \\(final\\))');
  });
  it('signs with an elliptic curve key too', () => {
    const ec = makeIdentity({ cn: 'EC Signer', kind: 'ec', issuer: ca });
    expect(verifySignatures(sign(plain, ec), trusted, new Date()).signatures[0].status).toBe('valid');
  });
  it('keeps an earlier signature valid when a second one is added (AC-RDX-18)', () => {
    const second = makeIdentity({ cn: 'Ravi Rao', org: 'KCHSL', issuer: ca });
    const both = sign(sign(plain), second);
    const r = verifySignatures(both, trusted, new Date()).signatures;
    expect(r.map((s) => s.signer?.name)).toEqual(['Asha Kumar', 'Ravi Rao']);
    expect(r[1].status).toBe('valid');
    expect(r[0]).toMatchObject({ status: 'changed', documentChangedSince: true, reasons: ['changed_after_signing'] });
  });
  it('reports a changed file, and a signer that no authority stands behind', () => {
    const signed = sign(plain);
    const tampered = Buffer.from(signed);
    const at2 = tampered.indexOf('Hello');
    tampered.write('Jello', at2, 'latin1');
    expect(verifySignatures(tampered, trusted, new Date()).signatures[0].status).toBe('invalid');
    expect(verifySignatures(signed, [new X509Certificate(makeIdentity({ cn: 'Other CA', ca: true }).certificatePem)], new Date()).signatures[0].reasons).toEqual(['issuer_not_trusted']);
  });
  it('refuses a file with forms of its own, an index in compressed form and a file that is not a PDF', () => {
    const forms = Buffer.from(plain.toString('latin1').replace('/Type /Catalog', '/Type /Catalog /AcroForm << /Fields [] >>'), 'latin1');
    expect(() => sign(forms)).toThrow(SigningProblem);
    expect(() => sign(Buffer.from('%PDF-1.5\n1 0 obj\n<< /Type /XRef >>\nendobj\n', 'latin1'))).toThrow(SigningProblem);
    expect(() => sign(Buffer.from('not a pdf'))).toThrow(SigningProblem);
  });
  it('knows the built-in provider by name only', () => {
    expect([...providerList().keys()]).toEqual(['builtin']);
  });
});
