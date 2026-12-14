# PRD - Sprint S18 (Release R10)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
IP allow-listing and network controls, platform rules (FR-166): a tenant may restrict access to a list of networks; other addresses are refused even when the sign-in proof is valid; saving a list that would block the administrator's own address is warned about first; every refusal is recorded with the address and the time. Seventh story of epic IDN-01; no route of its own: it extends the sign-in settings calls (API-ACC-15, 16) and the access guard.

## 2. Goals (acceptance criteria)
AC-IDN-21 (restrict to a list), AC-IDN-22 (warn before blocking one's own address), AC-IDN-23 (record each refusal with the address and the time).

## 3. User story
As a platform administrator, I want the platform to let a tenant restrict access by network address (SEC-08).

## 4. Architecture
LLD section 6.14. New column `security_settings.allowed_networks` (JSON list, 50 at most; migration `20261214190000_security_settings_networks`). New in `libs/identity`: `ip-allow-listing-network-controls.rules.ts` (reads single addresses and ranges of both families, `addressAllowed`, `wouldBlockAddress`), `NetworkAccessService` (the gate; fails closed; audits `network.refused` with the address). In the app: `http/request-context.ts` (the request's address held for the whole request, so no controller passes it), `guards/network-aware.guard.ts` (the access guard, then the network check for tenant people; a platform administrator is not limited), the `clientAddress` of each call, error `NETWORK_NOT_ALLOWED` (403).

The PUT body of API-ACC-16 gains `allowed_networks` (list; empty means no restriction) and `confirm_lockout` (bool). A list that does not include the caller's own address is refused with 422 on `allowed_networks` unless `confirm_lockout` is true.

## 5. Out of scope
Reading a forwarded address behind a proxy (deployment), the lock-out recovery tool, the session-ended check, console screens.

## 6. Dependencies
User identity federation (S16: the settings table and calls), the access guard (R1).

## 7. Tests carried forward
465 Jest passed; 159 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
- The limit of 50 networks, the 422 warning with `confirm_lockout`, and the exemption of the platform administrator are suggestions.
- An empty list means no restriction.
