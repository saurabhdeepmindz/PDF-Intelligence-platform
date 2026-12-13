# Performance test cases - EPIC-DEV-01 Developer portal, API versions, limits and OAuth clients

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Text in blue is suggested and needs confirmation.

## 1. Purpose and source

Scenarios that prove the non-functional targets of this epic (HLD section 15). One scenario per target and per owning story; the whole-system runs are in the system sheet. Targets marked as assumptions in the HLD stay assumptions here. All scenarios run in staging, never in a client production system, and are named skips until the application is deployed there. A missed hard target is a defect of severity S2, a missed suggested target S3 (proposed).

Scenarios: 9 for 6 stories.

## 2. Scenarios

| Scenario | Story | Target | Workload | Data | Tool | Environment | Threshold | Run status | Route, screen or step |
|---|---|---|---|---|---|---|---|---|---|
| TC-DEV01-001-F01 | US-DEV01-001 | HLD 15: the console loads in under 2.5 seconds on a normal connection | Open the screen as a signed-in user on a throttled connection ('normal': 10 Mbit/s, 40 ms), cold cache, 20 times; profile L running in the background | T1 accounts; T2 tenant alpha | Playwright timing (same sizes as the UX run) | Staging (indicative while staging is smaller than production) | p95 under 2.5 s to the first full view (desktop 1440 x 900 and mobile 390 x 844) | Named skip until the application is deployed to staging; owner: delivery lead | Screen PADM-20 |
| TC-DEV01-002-F01 | US-DEV01-002 | HLD 15: the console loads in under 2.5 seconds on a normal connection | Open the screen as a signed-in user on a throttled connection ('normal': 10 Mbit/s, 40 ms), cold cache, 20 times; profile L running in the background | T1 accounts; T2 tenant alpha | Playwright timing (same sizes as the UX run) | Staging (indicative while staging is smaller than production) | p95 under 2.5 s to the first full view (desktop 1440 x 900 and mobile 390 x 844) | Named skip until the application is deployed to staging; owner: delivery lead | Screen PADM-21 |
| TC-DEV01-007-F01 | US-DEV01-007 | HLD 15: API reads p95 under 300 ms, excluding background work | Launch profile L (assumed, section 2 of the system sheet): 5 tenants, 50 console users, 20 requests/s, 80 % reads and 20 % writes; ramp 10 minutes, hold 10, peak 3 times for 5; reads of this story only | T1 + T2 (alpha and beta tenants) | k6 (API timing) | Staging (indicative while staging is smaller than production) | p95 under 300 ms and error rate under 1 percent | Named skip until the application is deployed to staging; owner: delivery lead | API-ACC-09 GET /api/v1/access/keys, API-DEV-05 GET /api/v1/developer/oauth-clients |
| TC-DEV01-007-F02 | US-DEV01-007 | HLD 15: writes p95 under 800 ms, excluding background work | Launch profile L (assumed, section 2 of the system sheet): 5 tenants, 50 console users, 20 requests/s, 80 % reads and 20 % writes; writes of this story only, at 4 requests/s, 10 minutes, peak 3 times for 5 | T1 + T2 (alpha and beta tenants) | k6 (API timing) | Staging (indicative while staging is smaller than production) | p95 under 800 ms and error rate under 1 percent | Named skip until the application is deployed to staging; owner: delivery lead | API-ACC-10 POST /api/v1/access/keys, API-ACC-12 DELETE /api/v1/access/keys/{key_id}, API-ACC-11 POST /api/v1/access/keys/{key_id}/rotate, API-DEV-06 POST /api/v1/developer/oauth-clients, API-DEV-07 DELETE /api/v1/developer/oauth-clients/{client_id} |
| TC-DEV01-008-F01 | US-DEV01-008 | HLD 15: API reads p95 under 300 ms, excluding background work | Launch profile L (assumed, section 2 of the system sheet): 5 tenants, 50 console users, 20 requests/s, 80 % reads and 20 % writes; ramp 10 minutes, hold 10, peak 3 times for 5; reads of this story only | T1 + T2 (alpha and beta tenants) | k6 (API timing) | Staging (indicative while staging is smaller than production) | p95 under 300 ms and error rate under 1 percent | Named skip until the application is deployed to staging; owner: delivery lead | API-DEV-03 GET /api/v1/developer/portal/content |
| TC-DEV01-008-F02 | US-DEV01-008 | HLD 15: writes p95 under 800 ms, excluding background work | Launch profile L (assumed, section 2 of the system sheet): 5 tenants, 50 console users, 20 requests/s, 80 % reads and 20 % writes; writes of this story only, at 4 requests/s, 10 minutes, peak 3 times for 5 | T1 + T2 (alpha and beta tenants) | k6 (API timing) | Staging (indicative while staging is smaller than production) | p95 under 800 ms and error rate under 1 percent | Named skip until the application is deployed to staging; owner: delivery lead | API-DEV-04 PUT /api/v1/developer/portal/content/{page_id} |
| TC-DEV01-009-F01 | US-DEV01-009 | HLD 15: API reads p95 under 300 ms, excluding background work | Launch profile L (assumed, section 2 of the system sheet): 5 tenants, 50 console users, 20 requests/s, 80 % reads and 20 % writes; ramp 10 minutes, hold 10, peak 3 times for 5; reads of this story only | T1 + T2 (alpha and beta tenants) | k6 (API timing) | Staging (indicative while staging is smaller than production) | p95 under 300 ms and error rate under 1 percent | Named skip until the application is deployed to staging; owner: delivery lead | API-DEV-01 GET /api/v1/developer/versions |
| TC-DEV01-011-F01 | US-DEV01-011 | HLD 15 and the secure coding baseline: a request beyond the rate is limited with the standard error | One application key sends 3 times its limit for 1 minute | T1 application key | k6 (API timing) | Staging (indicative while staging is smaller than production) | 429 with the retry hint answered in under 100 ms {blue}(suggested){/blue}; the other tenant's calls are not slowed | Named skip until the application is deployed to staging; owner: delivery lead | API-DEV-02 |
| TC-DEV01-011-F02 | US-DEV01-011 | HLD 15: API reads p95 under 300 ms, excluding background work | Launch profile L (assumed, section 2 of the system sheet): 5 tenants, 50 console users, 20 requests/s, 80 % reads and 20 % writes; ramp 10 minutes, hold 10, peak 3 times for 5; reads of this story only | T1 + T2 (alpha and beta tenants) | k6 (API timing) | Staging (indicative while staging is smaller than production) | p95 under 300 ms and error rate under 1 percent | Named skip until the application is deployed to staging; owner: delivery lead | API-DEV-02 GET /api/v1/developer/limits |

## 3. Open points

1 scenario(s) have no target in the HLD; the threshold is suggested: TC-DEV01-011-F01.

The workload numbers come from the assumed launch profile (system sheet, section 2). Accuracy benchmarks of AI and recognition steps are not written: no target and no golden set exist yet (risk R1, query Q-010).

## 4. Version history

| Version | Date | Change |
|---|---|---|
| 0.1 | 11 Dec 2026 | First draft from the HLD non-functional targets and the story contracts. |
