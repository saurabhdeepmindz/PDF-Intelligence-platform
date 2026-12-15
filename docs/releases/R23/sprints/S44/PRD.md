# PRD - Sprint S44 (Release R23)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Licence management for on-premise installations, server rules (FR-185): check a licence key for allowed features, volume and expiry date offline, warn before expiry, serve existing documents read-only after expiry. Second sprint of Release R23.

## 2. Goals (acceptance criteria)
AC-USG-08 (check key for features, volume and date), AC-USG-09 (warn before expiry), AC-USG-10 (read-only after expiry, said clearly), with the security criteria AC-SEC-USG-01 to 04.

## 3. User story
As a platform administrator, I want licence management for on-premise installations, so that a licence can be checked, renewed and its expiry handled without a connection to the internet.

## 4. Architecture
LLD section 13.4 of USG. Migration `20261214380000_licences` (table `licences`, key kept only as a digest). In `libs/plans-usage`: `licence-rules.ts` (key check with the public key, state, mode), `LicenceManagementOnPremiseService` (`listLicences`, `activateLicence`, `currentMode`, `checkExpiry`), `repositories/licence-management-on-premise/*`, in-memory fake and a test key maker. In the app: controller, DTO, `GET /api/v1/usage/licences` and `PUT /api/v1/usage/licences/{licence_id}`, rights licence:read and licence:write, setting `LICENCE_PUBLIC_KEY`, four licence errors.

## 5. Out of scope
Console screens, issuing keys (the solution provider side), refusing new work in read-only mode, tying licence limits to plans, the scheduler and the warning channel.

## 6. Dependencies
Plans (S41), audit (R1).

## 7. Tests carried forward
994 Jest passed; 461 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
- Key format, signature method and 30 warning days are suggestions (blue).\n- Only the platform administrator manages licences.
