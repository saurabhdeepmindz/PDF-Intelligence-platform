# PRD - Sprint S17 (Release R9)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Encryption, platform rules (FR-164): data is encrypted in transit and at rest, keys are managed and can be replaced without stopping the service, and a key never appears in logs, screens or exported files. Sixth story of epic IDN-01; a platform rule with no route of its own.

## 2. Goals (acceptance criteria)
AC-IDN-15 (data in transit), AC-IDN-16 (stored documents, outputs and records), AC-IDN-17 (keys never in logs, screens or exports). The screen-style criteria AC-SEC-PADM-09-01 to 09-07 listed on the story belong to the settings screen, which is built last.

## 3. User story
As a platform administrator, I want the platform to encrypt data in transit and at rest and manage keys (SEC-06).

## 4. Architecture
LLD section 6.12. New in `libs/identity/src/services/encryption.rules.ts`: `SecretKey` (32 bytes; prints as `[key]` in text, JSON and console), `KeyRing` (one active key, any earlier key still opens), `DataEncryptor` (`seal`, `open`, `needsRotation`, `rotate`), `isSecureTransport`. Format `pdfenc1.<key id>.<iv>.<tag>.<data>` with AES-256-GCM, a new random iv each time, and a label (tenant and purpose) bound into the seal so data of one tenant cannot be opened as another's. Every failure to open answers one plain `DECRYPTION_FAILED`.

## 5. Out of scope
The real key store and schedule of rotation (deployment), calling the encryptor from the document and record modules, the settings screen, TLS itself (the front door).

## 6. Dependencies
None inside the epic; key material comes from `config/` when wired.

## 7. Tests carried forward
458 Jest passed; 159 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
- AES-256-GCM, a 32-byte key, and the label as authenticated data are our choices; the HLD names no algorithm.
- Keys of a tenant that brings its own (S06) are a later hand-over to this ring.
