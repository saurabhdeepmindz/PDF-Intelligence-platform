/**
 * @file    trust.ts
 * @module  EPIC-RDX-01 Redaction, signatures and compliance
 *
 * @description
 * The trust in the certificate of a signer. In plain words: a certificate is trusted when it is one of the certificate authorities of the tenant or when a chain of certificates, each issued by the next, leads to one of them; the platform never trusts a signer that no authority of the tenant stands behind.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-25
 *
 * @lld           LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @lld-file      docs/modules/RDX/lld/EPIC-RDX-01/LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @pseudo-source docs/modules/RDX/lld/EPIC-RDX-01/pseudo-code/backend/libs/documents/src/signatures/trust.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RDX01-003
 * @ac       AC-RDX-11, AC-RDX-12, AC-RDX-13, AC-RDX-14, AC-SEC-RDX-01, AC-SEC-RDX-02, AC-SEC-RDX-04
 * @contract API-DOC-30, API-DOC-47, API-DOC-48, API-DOC-49
 * @subtask  ST-RDX01-003-BE-02
 */


import { X509Certificate } from 'crypto';

export type Trust = 'trusted' | 'untrusted' | 'no_authority';
const MAX_DEPTH = 6;

/** Whether the signer's certificate leads to a certificate authority of the tenant (by the certificates the signature carries). */
export function trustOf(signer: X509Certificate, carried: ReadonlyArray<X509Certificate>, trusted: ReadonlyArray<X509Certificate>): Trust {
  if (trusted.length === 0) return 'no_authority';
  const isTrusted = (c: X509Certificate): boolean => trusted.some((t) => t.fingerprint256 === c.fingerprint256);
  const issued = (c: X509Certificate, by: X509Certificate): boolean => { try { return c.checkIssued(by) && c.verify(by.publicKey); } catch { return false; } };
  let current = signer;
  for (let depth = 0; depth < MAX_DEPTH; depth += 1) {
    if (isTrusted(current)) return 'trusted';
    if (trusted.some((t) => issued(current, t))) return 'trusted';
    const next = carried.find((c) => c.fingerprint256 !== current.fingerprint256 && issued(current, c));
    if (!next) return 'untrusted';
    current = next;
  }
  return 'untrusted';
}

export interface Who { name: string; organisation: string | null; subject: string; issuer: string }
const part = (dn: string, key: string): string | null => dn.split('\n').map((l) => l.trim()).find((l) => l.startsWith(`${key}=`))?.slice(key.length + 1) ?? null;
const oneLine = (dn: string): string => dn.split('\n').map((l) => l.trim()).filter(Boolean).join(', ').slice(0, 300);

/** Who a certificate is for, in plain words: the common name (or the whole subject), the organisation and who issued it. */
export function whoIs(c: X509Certificate): Who {
  return { name: (part(c.subject, 'CN') ?? oneLine(c.subject)).slice(0, 200), organisation: part(c.subject, 'O')?.slice(0, 200) ?? null, subject: oneLine(c.subject), issuer: oneLine(c.issuer) };
}
