/**
 * @file    redaction-routes.ts
 * @module  EPIC-RDX-01 Redaction, signatures and compliance
 *
 * @description
 * The addresses of the redaction, signature and compliance routes. In plain words: which address and method reach which operation of the epic.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-25
 *
 * @lld           LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @lld-file      docs/modules/RDX/lld/EPIC-RDX-01/LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @pseudo-source docs/modules/RDX/lld/EPIC-RDX-01/pseudo-code/backend/apps/platform-api/src/http/redaction-routes.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RDX01-001
 * @ac       AC-RDX-01, AC-RDX-02, AC-RDX-03, AC-RDX-04, AC-RDX-05, AC-SEC-RDX-01, AC-SEC-RDX-02, AC-SEC-RDX-04
 * @contract API-DOC-29, API-DOC-41, API-DOC-42, API-DOC-43
 * @subtask  ST-RDX01-001-BE-01
 */


import type { PiiSensitiveDataDetectionController } from '../controllers/redaction/pii-sensitive-data-detection.controller';
import type { RedactionController } from '../controllers/redaction/redaction.controller';
import type { ConsentDataProtectionControlsController } from '../controllers/redaction/consent-data-protection-controls.controller';
import type { DigitalESigningController } from '../controllers/redaction/digital-e-signing.controller';
import type { DigitalSignatureVerificationController } from '../controllers/redaction/digital-signature-verification.controller';

export type RedactionTarget = 'createRedaction' | 'getRedaction' | 'createRedactionType' | 'listRedactionTypes' | 'addRedactionItems' | 'decideRedaction' | 'applyRedaction' | 'verifySignatures' | 'createTrustedAuthority' | 'listTrustedAuthorities' | 'deleteTrustedAuthority' | 'signDocument' | 'createSigningIdentity' | 'listSigningIdentities' | 'deleteSigningIdentity' | 'createDataSubjectRequest' | 'listDataSubjectRequests' | 'getDataSubjectRequest';
export type RedactionCalls = Pick<PiiSensitiveDataDetectionController, 'createRedaction' | 'getRedaction' | 'createRedactionType' | 'listRedactionTypes'> & Pick<RedactionController, 'addRedactionItems' | 'decideRedaction' | 'applyRedaction'> & Pick<DigitalSignatureVerificationController, 'verifySignatures' | 'createTrustedAuthority' | 'listTrustedAuthorities' | 'deleteTrustedAuthority'> & Pick<DigitalESigningController, 'signDocument' | 'createSigningIdentity' | 'listSigningIdentities' | 'deleteSigningIdentity'> & Pick<ConsentDataProtectionControlsController, 'createDataSubjectRequest' | 'listDataSubjectRequests' | 'getDataSubjectRequest'>;
const ID = '([^/]+)';

export const REDACTION_ROUTES: ReadonlyArray<{ method: string; pattern: RegExp; target: RedactionTarget; param?: string; param2?: string }> = [
  { method: 'POST', pattern: /^\/api\/v1\/redaction-types$/, target: 'createRedactionType' },
  { method: 'GET', pattern: /^\/api\/v1\/redaction-types$/, target: 'listRedactionTypes' },
  { method: 'POST', pattern: new RegExp(`^/api/v1/documents/${ID}/redactions$`), target: 'createRedaction', param: 'document_id' },
  { method: 'GET', pattern: new RegExp(`^/api/v1/documents/${ID}/redactions/${ID}$`), target: 'getRedaction', param: 'document_id', param2: 'redaction_id' },
  { method: 'POST', pattern: new RegExp(`^/api/v1/documents/${ID}/redactions/${ID}/items$`), target: 'addRedactionItems', param: 'document_id', param2: 'redaction_id' },
  { method: 'PUT', pattern: new RegExp(`^/api/v1/documents/${ID}/redactions/${ID}/decisions$`), target: 'decideRedaction', param: 'document_id', param2: 'redaction_id' },
  { method: 'POST', pattern: new RegExp(`^/api/v1/documents/${ID}/redactions/${ID}/apply$`), target: 'applyRedaction', param: 'document_id', param2: 'redaction_id' },
  { method: 'POST', pattern: new RegExp(`^/api/v1/documents/${ID}/signatures/verify$`), target: 'verifySignatures', param: 'document_id' },
  { method: 'POST', pattern: /^\/api\/v1\/trusted-authorities$/, target: 'createTrustedAuthority' },
  { method: 'GET', pattern: /^\/api\/v1\/trusted-authorities$/, target: 'listTrustedAuthorities' },
  { method: 'DELETE', pattern: new RegExp(`^/api/v1/trusted-authorities/${ID}$`), target: 'deleteTrustedAuthority', param: 'authority_id' },
  { method: 'POST', pattern: new RegExp(`^/api/v1/documents/${ID}/signatures$`), target: 'signDocument', param: 'document_id' },
  { method: 'POST', pattern: /^\/api\/v1\/signing-identities$/, target: 'createSigningIdentity' },
  { method: 'GET', pattern: /^\/api\/v1\/signing-identities$/, target: 'listSigningIdentities' },
  { method: 'DELETE', pattern: new RegExp(`^/api/v1/signing-identities/${ID}$`), target: 'deleteSigningIdentity', param: 'identity_id' },
  { method: 'POST', pattern: /^\/api\/v1\/data-subject-requests$/, target: 'createDataSubjectRequest' },
  { method: 'GET', pattern: /^\/api\/v1\/data-subject-requests$/, target: 'listDataSubjectRequests' },
  { method: 'GET', pattern: new RegExp(`^/api/v1/data-subject-requests/${ID}$`), target: 'getDataSubjectRequest', param: 'request_id' },
];
