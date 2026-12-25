/**
 * @file    verify-signatures.ts
 * @module  EPIC-RDX-01 Redaction, signatures and compliance
 *
 * @description
 * The verification of every signature of a PDF. In plain words: for each signature it says who signed, when, whether the file has changed since, and one status: invalid, changed, expired, untrusted or valid, with the reasons; an expired or an untrusted certificate is a reason of its own.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-25
 *
 * @lld           LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @lld-file      docs/modules/RDX/lld/EPIC-RDX-01/LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @pseudo-source docs/modules/RDX/lld/EPIC-RDX-01/pseudo-code/backend/libs/documents/src/signatures/verify-signatures.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RDX01-003
 * @ac       AC-RDX-11, AC-RDX-12, AC-RDX-13, AC-RDX-14, AC-SEC-RDX-01, AC-SEC-RDX-02, AC-SEC-RDX-04
 * @contract API-DOC-30, API-DOC-47, API-DOC-48, API-DOC-49
 * @subtask  ST-RDX01-003-BE-02
 */


import type { X509Certificate } from 'crypto';
import { checkSignature } from './cms-check';
import { findSignatures } from './pdf-signatures';
import { trustOf, whoIs } from './trust';
import type { Who } from './trust';

export type SignatureStatus = 'valid' | 'untrusted' | 'expired' | 'changed' | 'invalid';
export interface SignatureResult {
  index: number; status: SignatureStatus; reasons: string[]; signer: Who | null; signedAt: Date | null; signedAtSource: 'signature' | 'claimed' | null;
  documentChangedSince: boolean; digestAlgorithm: string | null;
  certificate: { serial: string; notBefore: Date; notAfter: Date; fingerprint: string } | null;
}
export interface Verified { signatures: SignatureResult[]; truncated: boolean }

const BROKEN = new Set(['signature_unreadable', 'unsupported_algorithm', 'signer_certificate_missing', 'digest_mismatch', 'signature_invalid', 'byte_range_invalid', 'contents_unreadable']);

/** Every signature of the file, checked against the certificate authorities of the tenant at the given time. */
export function verifySignatures(file: Buffer, trusted: ReadonlyArray<X509Certificate>, now: Date): Verified {
  const found = findSignatures(file);
  const signatures = found.items.map((f): SignatureResult => {
    const base = { index: f.index, documentChangedSince: !f.coversWholeFile, signer: null, signedAt: null, signedAtSource: null, digestAlgorithm: null, certificate: null } as const;
    if (f.problem || !f.contents || !f.signed) return { ...base, status: 'invalid', reasons: [f.problem ?? 'contents_unreadable'] };
    const c = checkSignature(f.contents, f.signed);
    const reasons = [...c.reasons];
    const at = c.signingTime ?? f.claimedAt ?? null;
    const out: SignatureResult = { ...base, reasons, digestAlgorithm: c.digestAlgorithm ?? null, signedAt: at, signedAtSource: c.signingTime ? 'signature' : f.claimedAt ? 'claimed' : null, status: 'valid' };
    if (c.signer) {
      out.signer = whoIs(c.signer);
      out.certificate = { serial: c.signer.serialNumber, notBefore: new Date(c.signer.validFrom), notAfter: new Date(c.signer.validTo), fingerprint: c.signer.fingerprint256 };
      const when = at ?? now;
      if (when < out.certificate.notBefore) reasons.push('certificate_not_yet_valid');
      if (when > out.certificate.notAfter) reasons.push('certificate_expired');
      const trust = trustOf(c.signer, c.certs, trusted);
      if (trust === 'no_authority') reasons.push('no_trusted_authorities'); else if (trust === 'untrusted') reasons.push('issuer_not_trusted');
    }
    if (!f.coversWholeFile) reasons.push('changed_after_signing');
    out.documentChangedSince = !f.coversWholeFile || reasons.includes('digest_mismatch');
    out.status = reasons.some((r) => BROKEN.has(r)) ? 'invalid' : reasons.includes('changed_after_signing') ? 'changed' : reasons.some((r) => r === 'certificate_expired' || r === 'certificate_not_yet_valid') ? 'expired' : reasons.some((r) => r === 'issuer_not_trusted' || r === 'no_trusted_authorities') ? 'untrusted' : 'valid';
    return out;
  });
  return { signatures, truncated: found.truncated };
}
