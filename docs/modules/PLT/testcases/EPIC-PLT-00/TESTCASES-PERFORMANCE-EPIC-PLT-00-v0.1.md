# Performance test cases - EPIC-PLT-00 Security Baseline

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Text in blue is suggested and needs confirmation.

## 1. Purpose and source

Scenarios that prove the non-functional targets of this epic (HLD section 15). One scenario per target and per owning story; the whole-system runs are in the system sheet. Targets marked as assumptions in the HLD stay assumptions here. All scenarios run in staging, never in a client production system, and are named skips until the application is deployed there. A missed hard target is a defect of severity S2, a missed suggested target S3 (proposed).

Scenarios: 1 for 1 stories.

## 2. Scenarios

| Scenario | Story | Target | Workload | Data | Tool | Environment | Threshold | Run status | Route, screen or step |
|---|---|---|---|---|---|---|---|---|---|
| TC-PLT00-001-F01 | US-PLT00-001 | No target in the HLD | Launch profile L (assumed, section 2 of the system sheet): 5 tenants, 50 console users, 20 requests/s, 80 % reads and 20 % writes | T1 + T2 | k6 with the controls on and off | Staging (indicative while staging is smaller than production) | {blue}guard, tenant filter and validator add under 20 ms p95 (suggested){/blue} | Named skip until the application is deployed to staging; owner: delivery lead | AccessGuard, TenantScopeFilter, RequestValidator |

## 3. Open points

1 scenario(s) have no target in the HLD; the threshold is suggested: TC-PLT00-001-F01.

The workload numbers come from the assumed launch profile (system sheet, section 2). Accuracy benchmarks of AI and recognition steps are not written: no target and no golden set exist yet (risk R1, query Q-010).

## 4. Version history

| Version | Date | Change |
|---|---|---|
| 0.1 | 11 Dec 2026 | First draft from the HLD non-functional targets and the story contracts. |
