# PRD - Sprint S01 (Release R1)

**Written 13 Dec 2026 by /prd. Draft; dates are filled at sprint planning.** Product: PDF Intelligence Platform (Deepmindz presales; first tenant KCHSL).

## 1. Overview
First sprint of the build. It delivers the shared security classes that every later epic reuses: who may call (access guard, tenant filter), what is recorded (audit writer) and how sessions end (secret masker, session verifier, refresh-token consumer, session-end function).

## 2. Goals (acceptance criteria)
- US-PLT00-001 Access control: AC-SEC-PLT-01..05, 56.
- US-PLT00-003 Session, credentials and secrets: AC-SEC-PLT-06..12, 37..42, 57, 59, 60.
- US-PLT00-004 Audit and logging: AC-SEC-PLT-48..52.

## 3. User story
As the platform, every protected route denies by default, every action is audited, secrets are masked, and a removed role ends the user's sessions at once, so that every other module can rely on one security base.

## 4. Architecture
LLD: `docs/modules/PLT/lld/EPIC-PLT-00/LLD-EPIC-PLT-00-security-baseline-v0.1.md`, section 6.1 and the foundation list. Seven classes in `backend/apps/platform-api` and `backend/libs/{security,identity,audit-analytics}`. Refresh-token records use the `refresh_tokens` table (HLD v1.6, Appendix A.M2; column names are fixed in the migration). Python never touches the database.

## 5. Out of scope
US-PLT00-002 (input handling), 005 (configuration, delivery, outside calls) and 006 (limits, repeats, errors): Sprint S02. The Railway data services are not part of this sprint; tests run against a local test database.

## 6. Dependencies
None from other epics. Inside the sprint: AccessGuard before AuditWriter; AuditWriter and AccessGuard before SessionEndService; SessionEndService before RefreshTokenConsumer. Open: the identity provider (CQ-01) does not block this sprint.

## 7. Tests carried forward
| Sprint | Story | Test cases | Where they run |
|---|---|---|---|
| none | none | 0 | This is the first sprint, so no earlier test exists. |
