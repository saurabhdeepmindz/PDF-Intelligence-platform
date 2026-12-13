# Performance test cases - EPIC-OPX-01 Deployment, scalability and operations

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Text in blue is suggested and needs confirmation.

## 1. Purpose and source

Scenarios that prove the non-functional targets of this epic (HLD section 15). One scenario per target and per owning story; the whole-system runs are in the system sheet. Targets marked as assumptions in the HLD stay assumptions here. All scenarios run in staging, never in a client production system, and are named skips until the application is deployed there. A missed hard target is a defect of severity S2, a missed suggested target S3 (proposed).

Scenarios: 5 for 4 stories.

## 2. Scenarios

| Scenario | Story | Target | Workload | Data | Tool | Environment | Threshold | Run status | Route, screen or step |
|---|---|---|---|---|---|---|---|---|---|
| TC-OPX01-001-F01 | US-OPX01-001 | HLD 15: API reads p95 under 300 ms, excluding background work | Launch profile L (assumed, section 2 of the system sheet): 5 tenants, 50 console users, 20 requests/s, 80 % reads and 20 % writes; ramp 10 minutes, hold 10, peak 3 times for 5; reads of this story only | T1 + T2 (alpha and beta tenants) | k6 (API timing) | Staging (indicative while staging is smaller than production) | p95 under 300 ms and error rate under 1 percent | Named skip until the application is deployed to staging; owner: delivery lead | API-SYS-01 GET /health/live, API-SYS-02 GET /health/ready |
| TC-OPX01-004-F01 | US-OPX01-004 | HLD 15: sized for ten times the launch load; capacity added per workload without restart (FR-194) | Ramp from profile L to 10L (500 users, 200 requests/s, 1,000 documents a day) in 30 minutes; add a worker during the run | T1 + T2 (50 tenants of the load seed) | k6 and the platform's scaling commands | Staging (indicative while staging is smaller than production) | p95 reads under 300 ms and writes under 800 ms at 10L; no restart needed to add the worker | Named skip until the application is deployed to staging; owner: delivery lead | the step of the story |
| TC-OPX01-005-F01 | US-OPX01-005 | HLD 15: availability 99.9 percent hosted; two replicas of every request-path service | Stop one replica of each request-path service in turn during profile L | T1 + T2 | k6 and the platform's fail-over commands | Staging (indicative while staging is smaller than production) | error rate 0 percent after 30 seconds; no accepted upload is lost | Named skip until the application is deployed to staging; owner: delivery lead | the step of the story |
| TC-OPX01-005-F02 | US-OPX01-005 | HLD 15: RPO 1 hour and RTO 4 hours (assumed; Q-079 asks the customer) | Restore the database and the storage from the last backup into an empty environment; read back the last upload | T2 seed plus 100 documents | The platform's restore commands and a stopwatch | Staging (indicative while staging is smaller than production) | RPO at most 1 hour of data lost; RTO at most 4 hours from start to the first successful sign-in | Named skip until the application is deployed to staging; owner: delivery lead | the step of the story |
| TC-OPX01-006-F01 | US-OPX01-006 | HLD 15: zero-downtime upgrades through backward-compatible migrations (FR-196) | Roll a new version across the platform during profile L | T1 + T2 | k6 and the release commands | Staging (indicative while staging is smaller than production) | error rate 0 percent and p95 reads under 300 ms during the upgrade | Named skip until the application is deployed to staging; owner: delivery lead | the step of the story |

## 3. Open points

Every scenario has a target in the HLD.

The workload numbers come from the assumed launch profile (system sheet, section 2). Accuracy benchmarks of AI and recognition steps are not written: no target and no golden set exist yet (risk R1, query Q-010).

## 4. Version history

| Version | Date | Change |
|---|---|---|
| 0.1 | 11 Dec 2026 | First draft from the HLD non-functional targets and the story contracts. |
