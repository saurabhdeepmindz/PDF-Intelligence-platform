# PRD - Sprint S177 (Release R70)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Digital signature verification (CMPL-03), server side: API-DOC-30 (check the signatures of a document) and the trusted list of the tenant, API-DOC-47 (add), API-DOC-48 (list), API-DOC-49 (remove).

## 2. Goals (acceptance criteria)
AC-RDX-11 to AC-RDX-14, AC-SEC-RDX-01, AC-SEC-RDX-02, AC-SEC-RDX-04.

## 3. User story
As an application developer, I want the platform to validate the digital signatures in a PDF and their certificates, so that a signature is only taken as good when the file is as signed and a trusted authority stands behind the signer.

## 4. Architecture
LLD EPIC-RDX-01 section 6.3. libs/documents: signatures/ (der, pdf-signatures, cms-check, trust, verify-signatures; own code on the Node standard library), services/digital-signature-verification and trusted-authorities, repositories/trusted-authorities (table trusted_authorities, migration 20261225130000); controller digital-signature-verification.controller.ts.

## 5. Out of scope
Revocation checks; time stamp checks; other key kinds; the Python step; signing (US-RDX01-004).

## 6. Dependencies
US-RDX01-001 (roles), US-DOC01-001 (stored files).

## 7. Tests carried forward
2698 Jest passed; 2667 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
Suggested: the trusted list is kept for each tenant; the check is answered in the request.
