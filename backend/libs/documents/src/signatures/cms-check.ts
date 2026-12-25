/**
 * @file    cms-check.ts
 * @module  EPIC-RDX-01 Redaction, signatures and compliance
 *
 * @description
 * The check of one digital signature. In plain words: reads the signature data (a CMS signature, as in PDF), finds the certificate of the signer, checks that the signed parts of the file give the digest the signature holds and that the signer's key made the signature; it says why when it cannot.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-25
 *
 * @lld           LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @lld-file      docs/modules/RDX/lld/EPIC-RDX-01/LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @pseudo-source docs/modules/RDX/lld/EPIC-RDX-01/pseudo-code/backend/libs/documents/src/signatures/cms-check.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RDX01-003
 * @ac       AC-RDX-11, AC-RDX-12, AC-RDX-13, AC-RDX-14, AC-SEC-RDX-01, AC-SEC-RDX-02, AC-SEC-RDX-04
 * @contract API-DOC-30, API-DOC-47, API-DOC-48, API-DOC-49
 * @subtask  ST-RDX01-003-BE-02
 */


import { X509Certificate, createHash, timingSafeEqual, verify } from 'crypto';
import { body, children, oid, read, time, whole } from './der';
import type { Tlv } from './der';

const HASHES: Readonly<Record<string, string>> = { '1.3.14.3.2.26': 'sha1', '2.16.840.1.101.3.4.2.1': 'sha256', '2.16.840.1.101.3.4.2.2': 'sha384', '2.16.840.1.101.3.4.2.3': 'sha512' };
const SIGNED_DATA = '1.2.840.113549.1.7.2';
const MESSAGE_DIGEST = '1.2.840.113549.1.9.4';
const SIGNING_TIME = '1.2.840.113549.1.9.5';

export interface Checked { signer?: X509Certificate; certs: X509Certificate[]; digestAlgorithm?: string; signingTime?: Date; reasons: string[] }
const norm = (hex: string): string => hex.replace(/^0+/, '').toUpperCase();

/** The DER of the issuer name of a certificate. */
function issuerOf(c: X509Certificate): Buffer {
  const raw = c.raw;
  const tbs = children(raw, read(raw, 0))[0];
  const parts = children(raw, tbs);
  return whole(raw, parts[parts[0].tag === 0xa0 ? 3 : 2]);
}

function certificates(buf: Buffer, set: Tlv | undefined): X509Certificate[] {
  const out: X509Certificate[] = [];
  for (const c of set ? children(buf, set) : []) {
    if (c.tag !== 0x30 || out.length >= 20) continue;
    try { out.push(new X509Certificate(whole(buf, c))); } catch { /* a certificate that cannot be read is left out */ }
  }
  return out;
}

/** Checks the signature held in `contents` against the signed parts of the file. Never throws: a signature that cannot be read gives the reason. */
export function checkSignature(contents: Buffer, signed: Buffer): Checked {
  const result: Checked = { certs: [], reasons: [] };
  try {
    const root = read(contents, 0);
    const top = children(contents, root);
    if (root.tag !== 0x30 || top.length < 2 || oid(contents, top[0]) !== SIGNED_DATA || top[1].tag !== 0xa0) throw new RangeError('not signed data');
    const data = children(contents, children(contents, top[1])[0]);
    const infos = data[data.length - 1];
    if (infos.tag !== 0x31) throw new RangeError('no signer');
    result.certs = certificates(contents, data.find((t, i) => i >= 3 && t.tag === 0xa0));
    const info = children(contents, children(contents, infos)[0]);
    const sid = info[1];
    const alg = oid(contents, children(contents, info[2])[0]);
    const attrs = info[3].tag === 0xa0 ? info[3] : undefined;
    const sigAlg = oid(contents, children(contents, info[attrs ? 4 : 3])[0]);
    const signature = body(contents, info[attrs ? 5 : 4]);
    const hash = HASHES[alg];
    result.digestAlgorithm = hash;
    if (!hash) { result.reasons.push('unsupported_algorithm'); return result; }
    if (hash === 'sha1') result.reasons.push('weak_digest');
    const ids = sid.tag === 0x30 ? children(contents, sid) : [];
    const serial = ids.length === 2 ? norm(body(contents, ids[1]).toString('hex')) : undefined;
    const issuer = ids.length === 2 ? whole(contents, ids[0]) : undefined;
    result.signer = result.certs.find((c) => serial !== undefined && norm(c.serialNumber) === serial && issuer !== undefined && issuerOf(c).equals(issuer)) ?? (serial === undefined ? result.certs.find((c) => !c.ca) : undefined);
    if (!result.signer) { result.reasons.push('signer_certificate_missing'); return result; }
    const digest = createHash(hash).update(signed).digest();
    let message = signed;
    if (attrs) {
      const list = children(contents, attrs).map((a) => children(contents, a));
      const find = (id: string): Tlv | undefined => { const a = list.find((x) => oid(contents, x[0]) === id); return a ? children(contents, a[1])[0] : undefined; };
      const md = find(MESSAGE_DIGEST);
      const given = md ? body(contents, md) : undefined;
      if (!given || given.length !== digest.length || !timingSafeEqual(given, digest)) result.reasons.push('digest_mismatch');
      const when = find(SIGNING_TIME);
      if (when) result.signingTime = time(contents, when);
      message = Buffer.from(whole(contents, attrs));
      message[0] = 0x31;
    }
    const kind = result.signer.publicKey.asymmetricKeyType;
    if ((kind !== 'rsa' && kind !== 'ec') || sigAlg === '1.2.840.113549.1.1.10') { result.reasons.push('unsupported_algorithm'); return result; }
    if (!verify(hash, message, result.signer.publicKey, signature)) result.reasons.push('signature_invalid');
  } catch {
    result.reasons.push('signature_unreadable');
  }
  return result;
}
