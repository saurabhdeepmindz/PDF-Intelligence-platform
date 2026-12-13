# Release R1

**Created 13 Dec 2026 by /prd. Draft; dates are filled at sprint planning.**

## Scope
| Story | Sub-tasks | Sprint |
|---|---|---|
| US-PLT00-001 Access control | ST-PLT00-001-BE-03, BE-04 | S01 |
| US-PLT00-003 Session, credentials and secrets | ST-PLT00-003-BE-03, 04, 05, 06 | S01 |
| US-PLT00-004 Audit and logging | ST-PLT00-004-BE-03 | S01 |
| US-PLT00-002 Input handling | ST-PLT00-002-BE-03 | S02 |
| US-PLT00-005 Configuration, delivery, outside calls | ST-PLT00-005-BE-03 to 07 | S02 |
| US-PLT00-006 Limits, repeats, errors | ST-PLT00-006-BE-03 to 06 | S02 |

## Sprints
S01 and S02 built on 14 Dec 2026. 3 classes still `elaborated` and 6 tests pending (owners named in `sprints/S02/test-results/summary.md`). Client UAT week follows S02; the UAT dates come from KCHSL.

## Regression gate
| Sprint | Baseline | Closing | Result |
|---|---|---|---|
| S01 | 14 Dec 2026 green (code gate) | 14 Dec 2026 green: 39 passed, 8 pending | not closed: 3 classes elaborated, 8 tests pending (see sprint summary) |
| S02 | S01 closing run (same day) | 14 Dec 2026 green: 86 passed, 6 pending, 0 failed | technically green; 6 tests pending with owners (sprint summary) |

## Go / no-go
**Not decided.** The release gate run of 14 Dec 2026 is green (`test-results/regression/2026-12-14_release/`), but the client's UAT week and the sign-off are the product owner's call. Open before a go: 6 pending tests (owners named in the Sprint S02 summary), defects DEF-PLT-001 to 004 (3 S3 and 1 S4, proposed severities), and a review of `docs/foundation/THREAT-NOTES-v0.1.md`. Nothing here runs against a database or the Railway demo yet: the classes are tested with ports and in-memory stand-ins.
