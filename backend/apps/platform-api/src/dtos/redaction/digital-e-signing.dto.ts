/**
 * @file    digital-e-signing.dto.ts
 * @module  EPIC-RDX-01 Redaction, signatures and compliance
 *
 * @description
 * The answer shapes of the signing of a document and of the signing identities. In plain words: turns the result into the JSON of the contract; the private key and the sealed key are never in an answer.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-25
 *
 * @lld           LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @lld-file      docs/modules/RDX/lld/EPIC-RDX-01/LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @pseudo-source docs/modules/RDX/lld/EPIC-RDX-01/pseudo-code/backend/apps/platform-api/src/dtos/redaction/digital-e-signing.dto.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RDX01-004
 * @ac       AC-RDX-15, AC-RDX-16, AC-RDX-17, AC-RDX-18, AC-RDX-19, AC-SEC-RDX-01, AC-SEC-RDX-02, AC-SEC-RDX-04
 * @contract API-DOC-31, API-DOC-50, API-DOC-51, API-DOC-52
 * @subtask  ST-RDX01-004-BE-04
 */


import type { SignedAnswer, SigningIdentityRow } from '@pdf/documents';

export const DigitalESigningDto = {
  toSigned(a: SignedAnswer): Record<string, unknown> {
    return { document_id: a.documentId, from_version: a.fromVersion, version: a.version, identity_id: a.identityId, signer: a.signer, signed_at: a.signedAt.toISOString(), signatures: a.signatures, reason: a.reason, location: a.location };
  },
  toIdentity(t: SigningIdentityRow): Record<string, unknown> {
    return { id: t.id, name: t.name, provider: t.provider, subject: t.subject, issuer: t.issuer, fingerprint: t.fingerprint, not_after: t.notAfter.toISOString(), created_by: t.createdBy, created_at: t.createdAt.toISOString() };
  },
};
