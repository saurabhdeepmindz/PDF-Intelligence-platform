# Decisions pending - PDF-Intelligence-platform

Made from `ToDo/decisions.json`. Pending = open, no answer yet. {blue}Suggested = we decided on the client's behalf; the text in blue needs the client's confirmation.{/blue} 24 rows (9 pending, 15 suggested).

## Design decisions

| ID | Item | Status | Suggested or decided by | Date | Source | Owner | Needed by |
|---|---|---|---|---|---|---|---|
| DEC-01 | Hosting form for the first tenant's release | Pending |  |  | G1-01 | Deepmindz product owner with KCHSL | Before estimate sign-off |
| DEC-05 | PDF and OCR libraries after a licence review | Pending |  |  | G1-05 | Deepmindz engineering and legal | Before build |
| DEC-06 | First cloud AI provider and first private model | Pending |  |  | G1-06 | Deepmindz with KCHSL (OI-007, CQ-10) | Before AI steps are built |
| DEC-11 | Delegation of approvals during absence | Pending |  |  | G1-11 | Deepmindz presales | Before stream 3 |
| DEC-12 | Information architecture of A5, A6, A7 (OI-001) | Pending |  |  | G1-12 | Deepmindz presales | Start of stream 3 |
| DEC-13 | Sign-in screens of the developer portal (OI-002) | Pending |  |  | G1-13 | Deepmindz presales | Stream 2 start |
| DEC-14 | Dashboards list after the information architecture is approved (OI-003) | Pending |  |  | G1-14 | Deepmindz presales | After IA approval |
| DEC-15 | Reviewer, viewer and feedback screens (OI-004) | Pending |  |  | G1-15 | Deepmindz presales | Start of stream 3 |
| DEC-77 | {blue}Performance thresholds with no HLD target accepted: gateway overhead under 100 ms, search under 1 s, file check 5 s for 5 MB and 60 s for 1,000 pages, security overhead under 20 ms, rate-limit refusal under 100 ms{/blue} | Suggested | Product owner | 13 Dec 2026 | PERF-THR | KCHSL |  |
| DEC-78 | {blue}Launch workload for performance tests: 5 tenants, 50 console users, 20 requests per second, 100 documents a day{/blue} | Suggested | Product owner | 13 Dec 2026 | PERF-WRK | KCHSL |  |

## Assumptions

| ID | Item | Status | Suggested or decided by | Date | Source | Owner | Needed by |
|---|---|---|---|---|---|---|---|
| DEC-29 | {blue}One cloud AI provider and one private model are enough for the first release{/blue} | Suggested |  |  | G2-07 |  |  |
| DEC-33 | {blue}English is the only language in the first release for screens, messages, OCR and AI (Q-006){/blue} | Suggested |  |  | G2-11 |  |  |

## Confirmations needed from the client

| ID | Item | Status | Suggested or decided by | Date | Source | Owner | Needed by |
|---|---|---|---|---|---|---|---|
| DEC-49 | {blue}Availability: 99.9 percent a month, hosted{/blue} | Suggested |  |  | C-04 | Client |  |
| DEC-50 | {blue}Response times: API reads p95 under 300 ms, writes under 800 ms; page load under 2.5 s{/blue} | Suggested |  |  | C-05 | Client |  |
| DEC-51 | {blue}RPO and RTO: 1 hour and 4 hours, hosted{/blue} | Suggested |  |  | C-06 | Client |  |
| DEC-54 | {blue}Retention: Documents and audit seven years; restore window 30 days; all per tenant{/blue} | Suggested |  |  | C-09 | Client |  |
| DEC-55 | {blue}Security testing: A vulnerability assessment and penetration test before go-live, arranged by Deepmindz and not priced here{/blue} | Suggested |  |  | C-10 | Client |  |
| DEC-57 | {blue}Environments: Development, UAT, production{/blue} | Suggested |  |  | C-12 | Client |  |
| DEC-58 | {blue}Code hosting and hand-over: Deepmindz's Git repository; source hand-over only by agreement{/blue} | Suggested |  |  | C-13 | Client |  |
| DEC-59 | {blue}Backups: Point-in-time 35 days, monthly snapshots, quarterly restore test{/blue} | Suggested |  |  | C-14 | Client |  |
| DEC-61 | {blue}Who bears AI provider cost: Charged through the tenant's plan from recorded usage{/blue} | Suggested |  |  | C-16 | Client |  |
| DEC-62 | {blue}Message channels: E-mail and in-app first; cost of other channels to the tenant{/blue} | Suggested |  |  | C-17 | Client |  |
| DEC-66 | {blue}Support model: Business-hours support after go-live; no 24x7 desk{/blue} | Suggested |  |  | C-21 | Client |  |

## Other open points

| ID | Item | Status | Suggested or decided by | Date | Source | Owner | Needed by |
|---|---|---|---|---|---|---|---|
| DEC-80 | Accuracy benchmarks: left open; need an accuracy target and a golden set from KCHSL (FRD Q-010, risk R1); no target will be invented | Pending |  |  | PERF-ACC | KCHSL |  |

