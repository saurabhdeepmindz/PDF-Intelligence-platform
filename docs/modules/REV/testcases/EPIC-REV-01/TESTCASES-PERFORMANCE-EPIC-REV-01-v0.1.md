# Performance test cases - EPIC-REV-01 Human review and editing (APIs)

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Text in blue is suggested and needs confirmation.

## 1. Purpose and source

Scenarios that prove the non-functional targets of this epic (HLD section 15). One scenario per target and per owning story; the whole-system runs are in the system sheet. Targets marked as assumptions in the HLD stay assumptions here. All scenarios run in staging, never in a client production system, and are named skips until the application is deployed there. A missed hard target is a defect of severity S2, a missed suggested target S3 (proposed).

Scenarios: 7 for 7 stories.

## 2. Scenarios

| Scenario | Story | Target | Workload | Data | Tool | Environment | Threshold | Run status | Route, screen or step |
|---|---|---|---|---|---|---|---|---|---|
| TC-REV01-001-F01 | US-REV01-001 | HLD 15: API reads p95 under 300 ms, excluding background work | Launch profile L (assumed, section 2 of the system sheet): 5 tenants, 50 console users, 20 requests/s, 80 % reads and 20 % writes; ramp 10 minutes, hold 10, peak 3 times for 5; reads of this story only | T1 + T2 (alpha and beta tenants) | k6 (API timing) | Staging (indicative while staging is smaller than production) | p95 under 300 ms and error rate under 1 percent | Named skip until the application is deployed to staging; owner: delivery lead | API-REV-02 GET /api/v1/reviews/{review_id} |
| TC-REV01-002-F01 | US-REV01-002 | HLD 15: writes p95 under 800 ms, excluding background work | Launch profile L (assumed, section 2 of the system sheet): 5 tenants, 50 console users, 20 requests/s, 80 % reads and 20 % writes; writes of this story only, at 4 requests/s, 10 minutes, peak 3 times for 5 | T1 + T2 (alpha and beta tenants) | k6 (API timing) | Staging (indicative while staging is smaller than production) | p95 under 800 ms and error rate under 1 percent | Named skip until the application is deployed to staging; owner: delivery lead | API-REV-03 PATCH /api/v1/reviews/{review_id}/nodes/{node_id} |
| TC-REV01-003-F01 | US-REV01-003 | HLD 15: writes p95 under 800 ms, excluding background work | Launch profile L (assumed, section 2 of the system sheet): 5 tenants, 50 console users, 20 requests/s, 80 % reads and 20 % writes; writes of this story only, at 4 requests/s, 10 minutes, peak 3 times for 5 | T1 + T2 (alpha and beta tenants) | k6 (API timing) | Staging (indicative while staging is smaller than production) | p95 under 800 ms and error rate under 1 percent | Named skip until the application is deployed to staging; owner: delivery lead | API-REV-04 POST /api/v1/reviews/{review_id}/node-operations |
| TC-REV01-004-F01 | US-REV01-004 | HLD 15: API reads p95 under 300 ms, excluding background work | Launch profile L (assumed, section 2 of the system sheet): 5 tenants, 50 console users, 20 requests/s, 80 % reads and 20 % writes; ramp 10 minutes, hold 10, peak 3 times for 5; reads of this story only | T1 + T2 (alpha and beta tenants) | k6 (API timing) | Staging (indicative while staging is smaller than production) | p95 under 300 ms and error rate under 1 percent | Named skip until the application is deployed to staging; owner: delivery lead | API-REV-01 GET /api/v1/reviews/queue |
| TC-REV01-005-F01 | US-REV01-005 | HLD 15: writes p95 under 800 ms, excluding background work | Launch profile L (assumed, section 2 of the system sheet): 5 tenants, 50 console users, 20 requests/s, 80 % reads and 20 % writes; writes of this story only, at 4 requests/s, 10 minutes, peak 3 times for 5 | T1 + T2 (alpha and beta tenants) | k6 (API timing) | Staging (indicative while staging is smaller than production) | p95 under 800 ms and error rate under 1 percent | Named skip until the application is deployed to staging; owner: delivery lead | API-REV-07 POST /api/v1/reviews/{review_id}/approve, API-REV-08 POST /api/v1/reviews/{review_id}/reject |
| TC-REV01-006-F01 | US-REV01-006 | HLD 15: API reads p95 under 300 ms, excluding background work | Launch profile L (assumed, section 2 of the system sheet): 5 tenants, 50 console users, 20 requests/s, 80 % reads and 20 % writes; ramp 10 minutes, hold 10, peak 3 times for 5; reads of this story only | T1 + T2 (alpha and beta tenants) | k6 (API timing) | Staging (indicative while staging is smaller than production) | p95 under 300 ms and error rate under 1 percent | Named skip until the application is deployed to staging; owner: delivery lead | API-REV-06 GET /api/v1/reviews/{review_id}/history |
| TC-REV01-008-F01 | US-REV01-008 | HLD 15: writes p95 under 800 ms, excluding background work | Launch profile L (assumed, section 2 of the system sheet): 5 tenants, 50 console users, 20 requests/s, 80 % reads and 20 % writes; writes of this story only, at 4 requests/s, 10 minutes, peak 3 times for 5 | T1 + T2 (alpha and beta tenants) | k6 (API timing) | Staging (indicative while staging is smaller than production) | p95 under 800 ms and error rate under 1 percent | Named skip until the application is deployed to staging; owner: delivery lead | API-REV-05 PATCH /api/v1/reviews/{review_id}/extractions/{extraction_id} |

## 3. Open points

Every scenario has a target in the HLD.

The workload numbers come from the assumed launch profile (system sheet, section 2). Accuracy benchmarks of AI and recognition steps are not written: no target and no golden set exist yet (risk R1, query Q-010).

## 4. Version history

| Version | Date | Change |
|---|---|---|
| 0.1 | 11 Dec 2026 | First draft from the HLD non-functional targets and the story contracts. |
