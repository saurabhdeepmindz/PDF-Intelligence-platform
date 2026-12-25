/**
 * @file    digital-signature-verification.dto.ts
 * @module  EPIC-RDX-01 Redaction, signatures and compliance
 *
 * @description
 * The answer shapes of the check of digital signatures and of the trusted authorities. In plain words: turns the result into the JSON of the contract; a certificate is never sent back, only who it is for and when it ends.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-25
 *
 * @lld           LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @lld-file      docs/modules/RDX/lld/EPIC-RDX-01/LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @pseudo-source docs/modules/RDX/lld/EPIC-RDX-01/pseudo-code/backend/apps/platform-api/src/dtos/redaction/digital-signature-verification.dto.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RDX01-003
 * @ac       AC-RDX-11, AC-RDX-12, AC-RDX-13, AC-RDX-14, AC-SEC-RDX-01, AC-SEC-RDX-02, AC-SEC-RDX-04
 * @contract API-DOC-30, API-DOC-47, API-DOC-48, API-DOC-49
 * @subtask  ST-RDX01-003-BE-04
 */


import type { SignatureAnswer, TrustedAuthorityRow } from '@pdf/documents';

const iso = (d: Date | null): string | null => (d ? d.toISOString() : null);

export const DigitalSignatureVerificationDto = {
  toVerification(a: SignatureAnswer): Record<string, unknown> {
    return {
      document_id: a.documentId, version: a.version, checked_at: a.checkedAt.toISOString(), trusted_authorities: a.authorities, count: a.signatures.length, truncated: a.truncated, revocation_checked: false,
      signatures: a.signatures.map((s) => ({
        index: s.index, status: s.status, reasons: s.reasons, signer: s.signer, signed_at: iso(s.signedAt), signed_at_source: s.signedAtSource, document_changed_since: s.documentChangedSince, digest_algorithm: s.digestAlgorithm,
        certificate: s.certificate ? { serial: s.certificate.serial, not_before: s.certificate.notBefore.toISOString(), not_after: s.certificate.notAfter.toISOString(), fingerprint: s.certificate.fingerprint } : null,
      })),
    };
  },
  toAuthority(t: TrustedAuthorityRow): Record<string, unknown> {
    return { id: t.id, name: t.name, subject: t.subject, fingerprint: t.fingerprint, not_after: t.notAfter.toISOString(), created_by: t.createdBy, created_at: t.createdAt.toISOString() };
  },
};
