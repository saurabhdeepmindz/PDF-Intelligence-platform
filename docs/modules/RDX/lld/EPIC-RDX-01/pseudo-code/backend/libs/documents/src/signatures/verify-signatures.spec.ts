/**
 * @file    verify-signatures.spec.ts
 * @module  EPIC-RDX-01 Redaction, signatures and compliance
 *
 * @description
 * Tests of the check of digital signatures against signed PDFs made by the test builder (tests/contract/signed_pdf.py). In plain words: a signature is valid only when the file is as signed, the key made it and a trusted authority stands behind the signer.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-25
 *
 * @lld           LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @lld-file      docs/modules/RDX/lld/EPIC-RDX-01/LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @pseudo-source docs/modules/RDX/lld/EPIC-RDX-01/pseudo-code/backend/libs/documents/src/signatures/verify-signatures.spec.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RDX01-003
 * @ac       AC-RDX-11, AC-RDX-12, AC-RDX-13, AC-RDX-14
 * @contract API-DOC-30
 * @subtask  ST-RDX01-003-BE-02
 */


import { X509Certificate } from 'crypto';
import { readFileSync } from 'fs';
import { join } from 'path';
import { findSignatures } from './pdf-signatures';
import { verifySignatures } from './verify-signatures';
import { read } from './der';

const file = (n: string): Buffer => readFileSync(join(__dirname, '__fixtures__', n));
const ca = (n: string): X509Certificate => new X509Certificate(file(n));
const now = new Date();
const check = (pdf: string, trusted: string[] = ['ca.pem']) => verifySignatures(file(pdf), trusted.map(ca), now).signatures[0];

describe('verifySignatures', () => {
  it('calls a signature valid when the file is as signed and a trusted authority stands behind the signer', () => {
    const s = check('valid.pdf');
    expect(s.status).toBe('valid');
    expect(s.reasons).toEqual([]);
    expect(s.signer?.name).toBe('Asha Kumar');
    expect(s.signer?.organisation).toBe('KCHSL');
    expect(s.signedAtSource).toBe('signature');
    expect(s.documentChangedSince).toBe(false);
    expect(s.digestAlgorithm).toBe('sha256');
  });
  it('calls a file whose signed text was changed invalid, with the digest as the reason', () => {
    const s = check('tampered.pdf');
    expect(s.status).toBe('invalid');
    expect(s.reasons).toContain('digest_mismatch');
    expect(s.documentChangedSince).toBe(true);
  });
  it('calls a file with an addition after signing changed, though the signature itself holds', () => {
    const s = check('appended.pdf');
    expect(s.status).toBe('changed');
    expect(s.documentChangedSince).toBe(true);
    expect(s.reasons).toEqual(['changed_after_signing']);
  });
  it('calls a signature of an expired certificate expired', () => {
    const s = check('expired.pdf');
    expect(s.status).toBe('expired');
    expect(s.reasons).toContain('certificate_expired');
  });
  it('calls a signer of an authority the tenant does not trust untrusted', () => {
    const s = check('untrusted.pdf');
    expect(s.status).toBe('untrusted');
    expect(s.reasons).toEqual(['issuer_not_trusted']);
  });
  it('calls every signature untrusted when the tenant trusts no authority', () => {
    const s = check('valid.pdf', []);
    expect(s.status).toBe('untrusted');
    expect(s.reasons).toEqual(['no_trusted_authorities']);
  });
  it('checks an elliptic curve key with sha384', () => {
    const s = check('ec.pdf');
    expect(s.status).toBe('valid');
    expect(s.digestAlgorithm).toBe('sha384');
  });
  it('follows a chain of carried certificates to the authority', () => {
    expect(check('chain.pdf', ['ca2.pem']).status).toBe('valid');
    expect(check('chain.pdf', ['ca.pem']).status).toBe('untrusted');
  });
  it('answers nothing for a file without signatures', () => {
    expect(verifySignatures(file('plain.pdf'), [], now).signatures).toEqual([]);
  });
  it('reads a damaged signature as invalid and never throws', () => {
    const pdf = Buffer.from(file('valid.pdf'));
    const at = pdf.indexOf('/Contents <') + '/Contents <'.length;
    pdf.write('FFFFFFFF', at, 'latin1');
    const s = verifySignatures(pdf, [ca('ca.pem')], now).signatures[0];
    expect(s.status).toBe('invalid');
    expect(s.reasons).toContain('signature_unreadable');
  });
  it('refuses byte ranges that do not fit the file', () => {
    const text = file('valid.pdf').toString('latin1').replace(/\/ByteRange \[0 (\d+) (\d+) (\d+)\]/, '/ByteRange [0 10 20 99999999]');
    const s = verifySignatures(Buffer.from(text, 'latin1'), [], now).signatures[0];
    expect(s.status).toBe('invalid');
    expect(s.reasons).toEqual(['byte_range_invalid']);
  });
  it('reads at most 50 signatures', () => {
    const one = '/ByteRange [0 1 2 3]\n';
    const found = findSignatures(Buffer.from(one.repeat(60), 'latin1'));
    expect(found.items).toHaveLength(50);
    expect(found.truncated).toBe(true);
  });
});

describe('der reader', () => {
  it('refuses pieces longer than their data and unsupported forms', () => {
    expect(() => read(Buffer.from([0x30, 0x05, 0x01]), 0)).toThrow(RangeError);
    expect(() => read(Buffer.from([0x1f, 0x01, 0x00]), 0)).toThrow(RangeError);
    expect(() => read(Buffer.from([0x30, 0x80, 0x00]), 0)).toThrow(RangeError);
    expect(() => read(Buffer.alloc(0), 0)).toThrow(RangeError);
  });
});
