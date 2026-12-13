# Performance test cases - EPIC-SRC-01 Semantic search and knowledge base

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Text in blue is suggested and needs confirmation.

## 1. Purpose and source

Scenarios that prove the non-functional targets of this epic (HLD section 15). One scenario per target and per owning story; the whole-system runs are in the system sheet. Targets marked as assumptions in the HLD stay assumptions here. All scenarios run in staging, never in a client production system, and are named skips until the application is deployed there. A missed hard target is a defect of severity S2, a missed suggested target S3 (proposed).

Scenarios: 5 for 3 stories.

## 2. Scenarios

| Scenario | Story | Target | Workload | Data | Tool | Environment | Threshold | Run status | Route, screen or step |
|---|---|---|---|---|---|---|---|---|---|
| TC-SRC01-001-F01 | US-SRC01-001 | No target in the HLD | Search over 5,000 documents, 10 users at the same time, 5 minutes | T5 sample documents indexed (5,000 {blue}(to be created){/blue}) | k6 (API timing) | Staging (indicative while staging is smaller than production) | {blue}p95 under 1 s (suggested){/blue} | Named skip until the application is deployed to staging; owner: delivery lead | API-SRC-01 |
| TC-SRC01-001-F02 | US-SRC01-001 | HLD 15: writes p95 under 800 ms, excluding background work | Launch profile L (assumed, section 2 of the system sheet): 5 tenants, 50 console users, 20 requests/s, 80 % reads and 20 % writes; writes of this story only, at 4 requests/s, 10 minutes, peak 3 times for 5 | T1 + T2 (alpha and beta tenants) | k6 (API timing) | Staging (indicative while staging is smaller than production) | p95 under 800 ms and error rate under 1 percent | Named skip until the application is deployed to staging; owner: delivery lead | API-SRC-01 POST /api/v1/search/query |
| TC-SRC01-004-F01 | US-SRC01-004 | HLD 15: API reads p95 under 300 ms, excluding background work | Launch profile L (assumed, section 2 of the system sheet): 5 tenants, 50 console users, 20 requests/s, 80 % reads and 20 % writes; ramp 10 minutes, hold 10, peak 3 times for 5; reads of this story only | T1 + T2 (alpha and beta tenants) | k6 (API timing) | Staging (indicative while staging is smaller than production) | p95 under 300 ms and error rate under 1 percent | Named skip until the application is deployed to staging; owner: delivery lead | API-SRC-03 GET /api/v1/search/collections, API-SRC-05 GET /api/v1/search/collections/{collection_id} |
| TC-SRC01-004-F02 | US-SRC01-004 | HLD 15: writes p95 under 800 ms, excluding background work | Launch profile L (assumed, section 2 of the system sheet): 5 tenants, 50 console users, 20 requests/s, 80 % reads and 20 % writes; writes of this story only, at 4 requests/s, 10 minutes, peak 3 times for 5 | T1 + T2 (alpha and beta tenants) | k6 (API timing) | Staging (indicative while staging is smaller than production) | p95 under 800 ms and error rate under 1 percent | Named skip until the application is deployed to staging; owner: delivery lead | API-SRC-04 POST /api/v1/search/collections, API-SRC-06 PATCH /api/v1/search/collections/{collection_id}, API-SRC-07 DELETE /api/v1/search/collections/{collection_id}, API-SRC-08 PUT /api/v1/search/collections/{collection_id}/documents/{document_id}, API-SRC-09 DELETE /api/v1/search/collections/{collection_id}/documents/{document_id} |
| TC-SRC01-005-F01 | US-SRC01-005 | HLD 15: writes p95 under 800 ms, excluding background work | Launch profile L (assumed, section 2 of the system sheet): 5 tenants, 50 console users, 20 requests/s, 80 % reads and 20 % writes; writes of this story only, at 4 requests/s, 10 minutes, peak 3 times for 5 | T1 + T2 (alpha and beta tenants) | k6 (API timing) | Staging (indicative while staging is smaller than production) | p95 under 800 ms and error rate under 1 percent | Named skip until the application is deployed to staging; owner: delivery lead | API-SRC-02 POST /api/v1/search/ask |

## 3. Open points

1 scenario(s) have no target in the HLD; the threshold is suggested: TC-SRC01-001-F01.

The workload numbers come from the assumed launch profile (system sheet, section 2). Accuracy benchmarks of AI and recognition steps are not written: no target and no golden set exist yet (risk R1, query Q-010).

## 4. Version history

| Version | Date | Change |
|---|---|---|
| 0.1 | 11 Dec 2026 | First draft from the HLD non-functional targets and the story contracts. |
