/**
 * @file    test-certificates.ts
 * @module  EPIC-RDX-01 Redaction, signatures and compliance
 *
 * @description
 * Certificates made in memory for tests of signing. In plain words: a test makes its own authority, signer and keys each time, so no key is kept in the source.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-25
 *
 * @lld           LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @lld-file      docs/modules/RDX/lld/EPIC-RDX-01/LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @pseudo-source docs/modules/RDX/lld/EPIC-RDX-01/pseudo-code/backend/libs/documents/src/testing/test-certificates.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RDX01-004
 * @ac       AC-RDX-15, AC-RDX-16, AC-RDX-17, AC-RDX-18, AC-RDX-19, AC-SEC-RDX-01, AC-SEC-RDX-02, AC-SEC-RDX-04
 * @contract API-DOC-31, API-DOC-50, API-DOC-51, API-DOC-52
 * @subtask  ST-RDX01-004-BE-02
 */


import { generateKeyPairSync, randomBytes, sign } from 'crypto';
import type { KeyObject } from 'crypto';
import { integer, nul, oid, seq, set, time, tlv, utf8, ctx } from '../signatures/der-build';

export interface TestIdentity { cn: string; org: string; key: KeyObject; privateKeyPem: string; certificatePem: string }
export interface TestCertOptions { cn: string; org?: string; kind?: 'rsa' | 'ec'; ca?: boolean; issuer?: TestIdentity; fromDays?: number; toDays?: number }

const name = (cn: string, org: string): Buffer => seq(set(seq(oid('2.5.4.10'), utf8(org))), set(seq(oid('2.5.4.3'), utf8(cn))));
const pemOf = (der: Buffer): string => `-----BEGIN CERTIFICATE-----\n${(der.toString('base64').match(/.{1,64}/g) ?? []).join('\n')}\n-----END CERTIFICATE-----\n`;

/** A certificate and its key; with `issuer` the certificate is signed by that authority, else it signs itself. */
export function makeIdentity(o: TestCertOptions): TestIdentity {
  const kind = o.kind ?? 'rsa';
  const pair = kind === 'rsa' ? generateKeyPairSync('rsa', { modulusLength: 3072 }) : generateKeyPairSync('ec', { namedCurve: 'secp384r1' });
  const signer = o.issuer?.key ?? pair.privateKey;
  const signerKind = signer.asymmetricKeyType;
  const alg = signerKind === 'rsa' ? seq(oid('1.2.840.113549.1.1.11'), nul()) : seq(oid('1.2.840.10045.4.3.2'));
  const day = 86400000;
  const now = Date.now();
  const org = o.org ?? 'Test Org';
  const basic = seq(oid('2.5.29.19'), tlv(0x01, Buffer.from([0xff])), tlv(0x04, o.ca ? seq(tlv(0x01, Buffer.from([0xff]))) : seq()));
  const tbs = seq(ctx(0, integer(Buffer.from([2]))), integer(Buffer.concat([Buffer.from([1]), randomBytes(8)])), alg, o.issuer ? name(o.issuer.cn, o.issuer.org) : name(o.cn, org),
    seq(time(new Date(now + (o.fromDays ?? -1) * day)), time(new Date(now + (o.toDays ?? 3650) * day))), name(o.cn, org),
    pair.publicKey.export({ type: 'spki', format: 'der' }), ctx(3, seq(basic)));
  const bits = tlv(0x03, Buffer.concat([Buffer.from([0]), sign('sha256', tbs, signer)]));
  return { cn: o.cn, org, key: pair.privateKey, privateKeyPem: pair.privateKey.export({ type: 'pkcs8', format: 'pem' }) as string, certificatePem: pemOf(seq(tbs, alg, bits)) };
}
