# Performance test cases - whole system

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Text in blue is suggested and needs confirmation.

## 1. Purpose

Runs that no single story owns: the multiple of the launch load, a long soak, loss and restore, and the mix of everything at once. They belong to the final release (full run) and, in a smaller form, to each module completion release (performance smoke). Environment: staging, indicative while staging is smaller than production; never a client production system.

## 2. Workload derivation (assumptions)

| Item | Value | Source |
|---|---|---|
| Sizing basis | A few thousand documents a month at the start; documents up to 1,000 pages (Q-004); a small number of console users per tenant; a handful of tenants in year one | HLD 15 and the sizing basis in the HLD |
| Launch profile L | {blue}5 tenants, 10 console users each (50 users), 20 requests/s in the working hours (80 % reads, 20 % writes), 100 documents a day over 8 working hours{/blue} | Derived: 3,000 documents a month is about 100 a day |
| Peak | {blue}3 times L for 5 minutes{/blue} | Assumed |
| Scale profile 10L | {blue}50 tenants, 500 users, 200 requests/s, 1,000 documents a day{/blue} | HLD 15: sized for ten times the launch load |
| Document sizes | A 5 MB PDF (upload), 50 native pages (extraction), A4 scans at 300 dpi (reading), 1,000 pages (large) | HLD 15 |

## 3. Scenarios

| Scenario | Story | Target | Workload | Data | Tool | Environment | Threshold | Run status | Route, screen or step |
|---|---|---|---|---|---|---|---|---|---|
| TC-PERF-SYS-F01 | Platform | HLD 15: sized for ten times the launch load | Profile 10L for 60 minutes with every module's routes in the mix of their stories | T1 + T2 (50 tenants) | k6 and the platform's scaling commands | Staging (indicative while staging is smaller than production) | p95 reads under 300 ms, writes under 800 ms, error rate under 1 percent; capacity added without a restart | Named skip until the application is deployed to staging; owner: delivery lead | All routes |
| TC-PERF-SYS-F02 | Platform | HLD 15: availability 99.9 percent per month hosted | Profile L for 8 hours | T1 + T2 | k6 and the metrics dashboard | Staging (indicative while staging is smaller than production) | {blue}no growth of memory over 10 percent and no error over 0.1 percent in 8 hours (suggested){/blue} | Named skip until the application is deployed to staging; owner: delivery lead | All routes |
| TC-PERF-SYS-F03 | Platform | HLD 15: two replicas of every request-path service; 3-node data clusters | Stop a data node, then a replica of each service, one at a time, during profile L | T1 + T2 | k6 and the platform's fail-over commands | Staging (indicative while staging is smaller than production) | error rate 0 percent after 30 seconds; no accepted upload is lost | Named skip until the application is deployed to staging; owner: delivery lead | Data clusters and services |
| TC-PERF-SYS-F04 | Platform | HLD 15: RPO 1 hour, RTO 4 hours (assumed; Q-079) | Quarterly restore test: restore into an empty environment, run the sign-in and read the last upload | T2 seed plus 100 documents | The platform's restore commands and a stopwatch | Staging (indicative while staging is smaller than production) | RPO at most 1 hour; RTO at most 4 hours | Named skip until the application is deployed to staging; owner: delivery lead | Database, storage, index |
| TC-PERF-SYS-F05 | Platform | HLD 15: a job reference within 1 second; processing 2 minutes and 10 seconds | 100 documents of mixed type uploaded in 10 minutes during profile L; follow each to the end of its pipeline | T5 sample documents | k6 and the job log timestamps | Staging (indicative while staging is smaller than production) | Job reference p95 under 1 s; 50-page native PDF p95 under 2 minutes; scanned page p95 under 10 seconds | Named skip until the application is deployed to staging; owner: delivery lead | Upload, pipeline, extraction, OCR |
| TC-PERF-SYS-F06 | Platform | HLD 15: console loads in under 2.5 seconds | 20 console sessions of 6 roles open their home screen while profile L runs | T1 accounts | Playwright timing | Staging (indicative while staging is smaller than production) | p95 under 2.5 s to the first full view | Named skip until the application is deployed to staging; owner: delivery lead | Console screens |
| TC-PERF-SYS-F07 | Platform | Tenant isolation under load (FR-153) | Tenant alpha at 10 times the rate of tenant beta; beta's latency is measured | T2 alpha and beta | k6 | Staging (indicative while staging is smaller than production) | {blue}beta p95 within 10 percent of its value without alpha's load (suggested){/blue} | Named skip until the application is deployed to staging; owner: delivery lead | All routes |

## 4. Environment needs

A staging environment of the same layout as the hosted solution (two replicas of each request-path service, a three-node data cluster), a load generator that can reach it, the platform's metrics dashboard, 50 seeded tenants for the 10L run, the 1,000-page and 50-page sample documents, and at least one real AI provider key for the gateway scenario. While staging is smaller than production the results are indicative.

## 5. Open points

1. Workload numbers are assumptions until the customer confirms volumes (HLD sizing basis).
2. Accuracy benchmarks need an agreed target and a golden set (Q-010); not written.
3. The scenarios marked suggested have no target in the HLD. The product owner accepted the five suggested thresholds and the launch workload on 13 Dec 2026 (decisions in the decision register); they stay blue until KCHSL confirms them.
4. A 1,000-page sample, a 5,000-document search set and a fake AI provider are to be added to the test data.

## 6. Version history

| Version | Date | Change |
|---|---|---|
| 0.1 | 11 Dec 2026 | First draft. |
