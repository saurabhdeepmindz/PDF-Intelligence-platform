# PRD - Sprint S19 (Release R10)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Secure links, server rules (FR-IDN secure links): a signed person can make a link to one document for downloading or previewing; the link ends after the asked minutes (15 by default, 1 to 1440); anyone holding the link can open that document until it ends or is cancelled; a changed link is refused; every making and every use is recorded without the link text. Eighth story of epic IDN-01 and second sprint of Release R10.

## 2. Goals (acceptance criteria)
AC-IDN-18 (link to one document, time-limited), AC-IDN-19 (altered, expired and cancelled links refused with a named reason), AC-IDN-20 (each use counted and recorded).

## 3. User story
As an application owner, I want signed, time-limited links for documents so that a file can be given to someone without a sign-in.

## 4. Architecture
LLD section 13.8. New table `secure_links` (migration `20261214200000_secure_links`). New in `libs/identity`: `secure-link-rules.ts` (field rules, `signLink` and `readLink`: `v1.<key id>.<payload>.<HMAC>` signed with a key of the key ring; any change reads as ALTERED), `SecureLinksService` (make, open by link, cancel), `repositories/secure-links/*`. In the app: controller, DTO, routes `POST /api/v1/documents/{document_id}/links` (right `links:create`) and `GET /api/v1/links/{link_token}` (public), errors LINK_ALTERED 404, LINK_EXPIRED 410, LINK_CANCELLED 410, and a test-mode document stand-in.

## 5. Out of scope
The document module (real lookup and the file bytes), a cancel route, key storage and rotation, rate limiting (429), console screens.

## 6. Dependencies
Encryption key ring (S17), the access guard and rights (R1, S13), idempotency and audit (R1).

## 7. Tests carried forward
500 Jest passed; 162 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
- The 15 minute default, the 1440 minute limit and the two purposes (download, preview) are suggestions.
- Opening a link returns the document facts in this build; the bytes come with the document module.
