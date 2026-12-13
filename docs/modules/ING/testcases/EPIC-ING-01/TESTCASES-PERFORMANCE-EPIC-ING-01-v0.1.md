# Performance test cases - EPIC-ING-01 Document ingestion, batches and connectors

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Text in blue is suggested and needs confirmation.

## 1. Purpose and source

Scenarios that prove the non-functional targets of this epic (HLD section 15). One scenario per target and per owning story; the whole-system runs are in the system sheet. Targets marked as assumptions in the HLD stay assumptions here. All scenarios run in staging, never in a client production system, and are named skips until the application is deployed there. A missed hard target is a defect of severity S2, a missed suggested target S3 (proposed).

Scenarios: 8 for 7 stories.

## 2. Scenarios

| Scenario | Story | Target | Workload | Data | Tool | Environment | Threshold | Run status | Route, screen or step |
|---|---|---|---|---|---|---|---|---|---|
| TC-ING01-001-F01 | US-ING01-001 | HLD 15: a job reference is returned within one second of an upload | Upload one 5 MB PDF per second per tenant for 10 minutes, then 5 per second for 5 minutes; measure the time until the job reference is returned | T2 tenants alpha and beta; T5 sample documents (a 5 MB PDF) | k6 (API timing) | Staging (indicative while staging is smaller than production) | p95 under 1 s from the end of the upload to the job reference | Named skip until the application is deployed to staging; owner: delivery lead | API-DOC-01 |
| TC-ING01-002-F01 | US-ING01-002 | HLD 15: a job reference is returned within one second of an upload | One batch of 50 documents of 1 MB from one tenant, repeated every minute for 10 minutes | T5 sample documents (50 files) | k6 (API timing) | Staging (indicative while staging is smaller than production) | p95 under 1 s for the batch reference; every document gets its job reference | Named skip until the application is deployed to staging; owner: delivery lead | API-BAT-01, API-BAT-02, API-BAT-03 |
| TC-ING01-002-F02 | US-ING01-002 | HLD 15: API reads p95 under 300 ms, excluding background work | Launch profile L (assumed, section 2 of the system sheet): 5 tenants, 50 console users, 20 requests/s, 80 % reads and 20 % writes; ramp 10 minutes, hold 10, peak 3 times for 5; reads of this story only | T1 + T2 (alpha and beta tenants) | k6 (API timing) | Staging (indicative while staging is smaller than production) | p95 under 300 ms and error rate under 1 percent | Named skip until the application is deployed to staging; owner: delivery lead | API-BAT-02 GET /api/v1/batches, API-BAT-03 GET /api/v1/batches/{batch_id} |
| TC-ING01-003-F01 | US-ING01-003 | HLD 15: documents of 1,000 pages or more (Q-004); job reference within one second | One resumable upload of a 1,000-page file in 8 parts, 3 at the same time, repeated 10 times | T5 large sample (a 1,000-page PDF; {blue}to be added to T5{/blue}) | k6 (API timing) | Staging (indicative while staging is smaller than production) | p95 under 1 s for the job reference after the last part; no part lost on a repeat | Named skip until the application is deployed to staging; owner: delivery lead | API-DOC-02, API-DOC-04, API-DOC-03 |
| TC-ING01-004-F01 | US-ING01-004 | HLD 15: writes p95 under 800 ms, excluding background work | Launch profile L (assumed, section 2 of the system sheet): 5 tenants, 50 console users, 20 requests/s, 80 % reads and 20 % writes; writes of this story only, at 4 requests/s, 10 minutes, peak 3 times for 5 | T1 + T2 (alpha and beta tenants) | k6 (API timing) | Staging (indicative while staging is smaller than production) | p95 under 800 ms and error rate under 1 percent | Named skip until the application is deployed to staging; owner: delivery lead | API-DOC-05 POST /api/v1/documents/by-reference |
| TC-ING01-006-F01 | US-ING01-006 | HLD 15: writes p95 under 800 ms, excluding background work | Launch profile L (assumed, section 2 of the system sheet): 5 tenants, 50 console users, 20 requests/s, 80 % reads and 20 % writes; writes of this story only, at 4 requests/s, 10 minutes, peak 3 times for 5 | T1 + T2 (alpha and beta tenants) | k6 (API timing) | Staging (indicative while staging is smaller than production) | p95 under 800 ms and error rate under 1 percent | Named skip until the application is deployed to staging; owner: delivery lead | API-DOC-08 PATCH /api/v1/documents/{document_id} |
| TC-ING01-007-F01 | US-ING01-007 | HLD 15: API reads p95 under 300 ms, excluding background work | Launch profile L (assumed, section 2 of the system sheet): 5 tenants, 50 console users, 20 requests/s, 80 % reads and 20 % writes; ramp 10 minutes, hold 10, peak 3 times for 5; reads of this story only | T1 + T2 (alpha and beta tenants) | k6 (API timing) | Staging (indicative while staging is smaller than production) | p95 under 300 ms and error rate under 1 percent | Named skip until the application is deployed to staging; owner: delivery lead | API-PIP-06 GET /api/v1/pipelines/profiles |
| TC-ING01-009-F01 | US-ING01-009 | HLD 15: API reads p95 under 300 ms, excluding background work | Launch profile L (assumed, section 2 of the system sheet): 5 tenants, 50 console users, 20 requests/s, 80 % reads and 20 % writes; ramp 10 minutes, hold 10, peak 3 times for 5; reads of this story only | T1 + T2 (alpha and beta tenants) | k6 (API timing) | Staging (indicative while staging is smaller than production) | p95 under 300 ms and error rate under 1 percent | Named skip until the application is deployed to staging; owner: delivery lead | API-DOC-11 GET /api/v1/documents/{document_id}/status |

## 3. Open points

Every scenario has a target in the HLD.

The workload numbers come from the assumed launch profile (system sheet, section 2). Accuracy benchmarks of AI and recognition steps are not written: no target and no golden set exist yet (risk R1, query Q-010).

## 4. Version history

| Version | Date | Change |
|---|---|---|
| 0.1 | 11 Dec 2026 | First draft from the HLD non-functional targets and the story contracts. |
