# PRD - Sprint S178 (Release R70)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Digital / e-signing (CMPL-04), server side: API-DOC-31 (sign a document) and the signing identities of the tenant, API-DOC-50 (add), API-DOC-51 (list), API-DOC-52 (remove).

## 2. Goals (acceptance criteria)
AC-RDX-15 to AC-RDX-19, AC-SEC-RDX-01, AC-SEC-RDX-02, AC-SEC-RDX-04.

## 3. User story
As an application developer, I want the platform to apply a digital signature to a document with a signing provider chosen for the tenant, keeping the signing keys secret, so that the signed document is stored as a new version.

## 4. Architecture
LLD EPIC-RDX-01 section 6.4. libs/documents: signatures/ (der-build, cms-sign, pdf-sign, signing-provider; own code on the Node standard library), services/document-signing and signing-identities (key sealed with AesSecretSealer), repositories/signing-identities (table signing_identities, migration 20261226100000), the version service for the new version; controller digital-e-signing.controller.ts.

## 5. Out of scope
Outside e-signature services; hardware key storage; drawing the signature on a page; time stamps; the Python step.

## 6. Dependencies
US-RDX01-003 (check of the result), US-DOC01-005 (new versions), the secret sealer of the documents library.

## 7. Tests carried forward
2724 Jest passed; 2673 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
Suggested: the tenant gives its keys to the platform sealed; signing is made in the request on the platform.
