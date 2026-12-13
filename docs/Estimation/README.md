# Estimation

Fixed-bid estimate workbook, budgetary workbook, team ramp-up and the queries behind them (skill `estimation`, template v5).
Customer KCHSL (first tenant), provider Deepmindz presales (solution provider). Phase 1 = FRD releases R1 + R2 (172 features).

## Versions and files

| File | Version | Date | What it is | Audience |
|---|---|---|---|---|
| `Deepmindz_Estimation_KCHSL_PDFIntelligence_Phase1_v1.xlsx` | v1 | 10 Dec 2026 | Internal fixed-bid estimate: 30 sheets, formula-driven (assumptions, module inputs, effort, DevOps, integrations, team plan and ramp-up, timeline, sprint and screen map, milestones, assumptions, queries, out of scope, module map). Hours, grades and rates inside. | Internal only |
| `KCHSL_PDFIntelligence_Budgetary_Estimate_v0.1.xlsx` | v0.1 | 10 Dec 2026 | Customer-safe budgetary workbook, values copied from the v1 estimate (no links, no hours, grades or rates). Weeks from kick-off only (kick-off date not agreed); amounts are placeholders in INR, AED and USD. | KCHSL |
| `Deepmindz_Estimation_KCHSL_PDFIntelligence_Phase1_v2.xlsx` | v2 | 10 Dec 2026 | Internal estimate with the headless-module pricing corrected (see below). Same scope, complexity, screens, endpoints and sprint map as v1. | Internal |
| `KCHSL_PDFIntelligence_Budgetary_Estimate_v0.2.xlsx` | v0.2 | 10 Dec 2026 | Customer-safe workbook from v2. The team sheet no longer shows the fixed-bid buffer as a line (one total-effort row). | Customer |
| `build/` | - | - | Inputs and scripts that produced the two workbooks (see below). | Internal |

An earlier version is never overwritten: the next change set is `_v2` of the estimate and `v0.2` of the budgetary workbook.

## Scope of v1 (approved decisions of 10 Dec 2026)

- Streams 1 and 2: the APIs of all modules, the platform administration console (A3) and the tenant administration console (A4) - 28 screens WF-01 to WF-28 (WF-28 proposed) - then the Python and JavaScript/TypeScript SDKs. Client-side user screens are out.
- Phase 1 = R1 (87) + R2 (85) features. R3 and later (25 features) are out.
- Requirements baseline (sheet 01A): FRD, system overview, landscape, concepts, information architecture, workflows, wireframes, HLD, screens list - produced before kick-off, status Done awaiting sign-off, investment (in the plan, not charged). ERD partly done (HLD data dictionary). Backlog, sprint plan, LLD, test strategy and cases, design system, high-fidelity mock-ups and NFR are estimated. Sprint 0 = 2 weeks.
- Hosting: Option A (AWS, Mumbai, hosted by the solution provider; Kubernetes, Helm, Terraform, Jenkins) is the base. Option B (on-premise) is NOT in the base; it is an out-of-scope line (sheet 18) and an "estimated on selection" optional line in the budgetary workbook. No option twin was built because the hosting form (HLD G1-01) is undecided.
- Plan: Sprint 0 (2 weeks), 14 sprints of 2 weeks, incremental UAT after sprints 4, 8, 12 and 14, security and performance testing, final UAT, go-live, 2 weeks of hypercare = 39 weeks. Calendar India; kick-off date is a placeholder.

## Key figures (v1)

Grand total 13,643 hours = 1,705 person-days = 81.2 person-months, including a 10 % fixed-bid buffer (planned effort without buffer 74.7 person-months). Of this, 120 hours are investment (not charged) per sheet 01A. Team capacity 78.1 person-months, +4.7 % over planned effort; 16 roles on the project at peak 9.9 FTE.

## Queries

29 open questions (CQ-01 to CQ-25, HQ-01 to HQ-04) copied as written from `docs/FRD/PDFIntelligence_Open_Questions_for_KCHSL.xlsx`. Added by the estimator: a Priority (High 8, Medium 14, Low 7) and the "To be answered by" team; source text is unchanged. Where the priority differs from the HLD G.3 rating: CQ-02, CQ-07, CQ-09, CQ-13, CQ-18, CQ-22, CQ-24 (HLD Medium, here Low: a default or label), CQ-25, HQ-02, HQ-03 (HLD Medium, here High: they can add or drop a screen, change volumes or the availability target).

## build/ folder

| File | Purpose |
|---|---|
| `project.py` | Project data for `build_estimate.py` (modules, complexity, screens, endpoints, timeline, 01A baseline, assumptions, out of scope, DevOps and security rows, text replacements) |
| `make_team_json.py`, `team.json` | Team plan (16 roles x 5 segment FTEs) for `make_team.py` |
| `prepare_queries.py`, `queries_map.json`, `KCHSL_Queries_with_priority.xlsx`, `fix_queries_cols.py` | Working copy of the queries sheet with the added Priority and "To be answered by" columns, column map, and the fix for the `import_queries.py` column clash |
| `gen_module_map.py`, `fr_by_module.json`, `module_map.json` | Feature ids per module (from the FRD master) and the module map for `add_module_map.py` |
| `budget_config.py` | Configuration of the budgetary workbook (`build_budgetary.py`, weeks only) |
| `recalc_excel.py` | Recalculation through Microsoft Excel (COM); LibreOffice is not installed on this machine |
| `run_chain.sh` | The whole estimate chain: build, team, queries, module map, recalculate, fix tables, checks |
| `check_results_estimate_v1.txt` | Output of `check_estimate.py` on the delivered v1 file |

Rebuild: `bash build/run_chain.sh <output.xlsx>`; budgetary: `python <skill>/scripts/build_budgetary.py build/budget_config.py <out.xlsx>`, then `python build/recalc_excel.py <out.xlsx>`.

## Not verified

The page layout of the workbooks was not rendered visually (no LibreOffice, no PDF-to-image tool); formulas were recalculated with Excel and the checker passed, but the sheets were not looked at page by page. The Gantt image (`make_gantt.py`, needs Playwright) and the HTML pages were not made.


## v2 / v0.2: headless-module pricing correction

v1 priced non-screen modules only through one additional back-end unit per feature, so the contract, hook-up and evaluation work of the headless modules was thin. v2 adds back-end units (at each module's own back-end rate) and nothing else: scope, complexity ratings, screens (28), endpoints (12) and the sprint map are unchanged. Rule (assumption A38): 0.25 unit per feature for requirement elaboration and API contract / OpenAPI, 0.1 unit per feature for hook-up to events, audit, metering and tenancy, plus fixed golden-set accuracy and evaluation units (B1 2, B2 6, B3 8, B5 2). Backlog, LLD, design system and test-case documents stay in their own 01A / 07 lines and the 14 sprint themes and Sprint 0 items are untouched, so nothing is counted twice.

Totals: 16,539 hours = 2,067 person-days = 98.45 person-months including the 10 % buffer (v1: 13,643 h, 81.21 PM). Planned effort without buffer 90.51 PM (v1 74.66). Team capacity 95.41 PM (+5.4 %). Peak 12.3 FTE, 19 roles (3 added: Document-processing Engineer B, AI Evaluation and Test-data Engineer, Back-end Engineer C). Plan length unchanged: 14 sprints, 39 weeks, go-live week 37.

### Layer shares, v1 to v2 (sheet 09)

| Layer | v1 h | v1 % | v2 h | v2 % |
|---|---|---|---|---|
| Requirements and design | 549 | 4.0 | 549 | 3.3 |
| Front end | 468 | 3.4 | 468 | 2.8 |
| Back end | 5,652 | 41.4 | 7,320 | 44.3 |
| External integrations | 1,428 | 10.5 | 1,428 | 8.6 |
| DevOps | 465 | 3.4 | 465 | 2.8 |
| Testing and UAT | 2,134 | 15.6 | 2,718 | 16.4 |
| Go-live | 307 | 2.3 | 389 | 2.4 |
| PM, QA, architecture | 1,540 | 11.3 | 1,868 | 11.3 |
| Buffer | 1,100 | 8.1 | 1,334 | 8.1 |

### Module-group hours, v1 to v2

| Group | v1 h | v2 h | Change | Reason |
|---|---|---|---|---|
| B1 | 1,112 | 1,515 | +403 | +9 units: contract and hook-up for its features, 2 golden-set units |
| B2 | 1,279 | 1,995 | +716 | +16 units: OCR, native layout, tables and PDF-operation fidelity need 6 golden-set units, plus contract and hook-up |
| B3 | 1,075 | 1,792 | +717 | +16 units: 8 golden-set units for extraction accuracy, plus contract and hook-up |
| B4 | 689 | 913 | +224 | +8 units: contract and hook-up (no golden set) |
| B5 | 224 | 364 | +140 | +5 units: contract, hook-up, 2 golden-set units |
| P4 | 269 | 403 | +134 | +3 units: contract and hook-up for a service without screens |
| B6-B9, P1-P3, P5 | unchanged | unchanged | 0 | have screens or were adequately priced |

Testing, UAT, go-live, PM, QA, architecture and buffer rise automatically with the back-end effort (percentage lines).

### Checks on v2 (`build/v2/check_results_estimate_v2.txt`)

All hard checks pass (formula errors 0; 07 = 08; screens 28 = 28; capacity +5.4 %; Architect +0.4 %, QA Lead -4.1 %; DevOps 2.8 %; layer-share benchmark +14.8 %, a marginal pass; team plan +5.0 %). The advisory band NOTE remains for requirements and design, front end and back end: the bands were built for web-workflow applications, and this is an API-first product with 28 screens. External integrations is now inside its band. Weekly capacity in Sprint 0 is slightly below the plan line (28.5 against 31.0 person-days per week); the cumulative total stays within tolerance. v2 working files are in `build/v2/`.

## Technology wording corrected (11 Dec 2026)
The data store is PostgreSQL (Prisma on NestJS), not MongoDB (Mongoose on Express): the first wording came from the "MERN" label. Text-only change in the four workbooks and in `build/`; no hour, rate or date changed, and the effect of the data store on hours is not measured. Copies from before the change are in `archive/before-postgresql-2026-12-11/`.
