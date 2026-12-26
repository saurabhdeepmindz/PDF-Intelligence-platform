/**
 * @file    cms-sign.ts
 * @module  EPIC-RDX-01 Redaction, signatures and compliance
 *
 * @description
 * The making of a digital signature (a CMS signature, as in PDF). In plain words: signs the digest of the signed parts of a file with the key of the signer and wraps the result with the certificate, the way the check of the same library reads it. Only sha256 with RSA or elliptic curve keys.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-25
 *
 * @lld           LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @lld-file      docs/modules/RDX/lld/EPIC-RDX-01/LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @pseudo-source docs/modules/RDX/lld/EPIC-RDX-01/pseudo-code/backend/libs/documents/src/signatures/cms-sign.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RDX01-004
 * @ac       AC-RDX-15, AC-RDX-16, AC-RDX-17, AC-RDX-18, AC-RDX-19, AC-SEC-RDX-01, AC-SEC-RDX-02, AC-SEC-RDX-04
 * @contract API-DOC-31, API-DOC-50, API-DOC-51, API-DOC-52
 * @subtask  ST-RDX01-004-BE-02
 */


import { X509Certificate, createHash, createPrivateKey, sign } from 'crypto';
import type { KeyObject } from 'crypto';
import { children, read, whole } from './der';
import { ctx, integer, nul, octets, oid, seq, set, time, tlv } from './der-build';

const ID = { data: '1.2.840.113549.1.7.1', signed: '1.2.840.113549.1.7.2', contentType: '1.2.840.113549.1.9.3', digest: '1.2.840.113549.1.9.4', time: '1.2.840.113549.1.9.5', sha256: '2.16.840.1.101.3.4.2.1', rsa: '1.2.840.113549.1.1.1', ecdsa256: '1.2.840.10045.4.3.2' };

/** The issuer name and the serial number of a certificate, as written in the certificate. */
function issuerAndSerial(cert: X509Certificate): Buffer {
  const raw = cert.raw;
  const parts = children(raw, children(raw, read(raw, 0))[0]);
  const at = parts[0].tag === 0xa0 ? 1 : 0;
  return seq(whole(raw, parts[at + 2]), whole(raw, parts[at]));
}

/** A detached CMS signature of `signed` made with the private key of the signer; the certificate travels inside it. */
export function buildSignature(signed: Buffer, certificatePem: string, keyPem: string, at: Date): Buffer {
  const cert = new X509Certificate(certificatePem);
  const key: KeyObject = createPrivateKey(keyPem);
  const kind = key.asymmetricKeyType;
  if (kind !== 'rsa' && kind !== 'ec') throw new RangeError('unsupported key');
  const attrs = [
    seq(oid(ID.contentType), set(oid(ID.data))),
    seq(oid(ID.time), set(time(at))),
    seq(oid(ID.digest), set(octets(createHash('sha256').update(signed).digest()))),
  ];
  const toSign = tlv(0x31, ...attrs);
  const signature = sign('sha256', toSign, key);
  const info = seq(integer(Buffer.from([1])), issuerAndSerial(cert), seq(oid(ID.sha256), nul()), ctx(0, ...attrs), kind === 'rsa' ? seq(oid(ID.rsa), nul()) : seq(oid(ID.ecdsa256)), octets(signature));
  const data = seq(integer(Buffer.from([1])), set(seq(oid(ID.sha256), nul())), seq(oid(ID.data)), ctx(0, cert.raw), set(info));
  return seq(oid(ID.signed), ctx(0, data));
}
