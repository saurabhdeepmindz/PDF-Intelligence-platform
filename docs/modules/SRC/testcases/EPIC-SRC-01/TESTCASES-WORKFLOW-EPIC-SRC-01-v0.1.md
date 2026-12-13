# Workflow test cases - EPIC-SRC-01 Semantic search and knowledge base

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Text in blue is suggested and needs confirmation.

## 1. Purpose

One journey per workflow of the information architecture. A journey is a browser test (Playwright; API calls where the step is a call) that walks the workflow from the first step to the last and checks the audit trail and the result in the other epics it depends on. Its ID is `TC-<epic><no>-<story>-W01` of the story that owns the workflow step; the other stories of the workflow carry a slice of it under their own W01.


## 2. Journeys

| Workflow | Journey ID | Owner story | Roles |
|---|---|---|---|
| W11 | TC-SRC01-001-W01 | US-SRC01-001 | A1 Consuming application (system) |

### TC-SRC01-001-W01 - W11 Search the documents

| Item | Value |
|---|---|
| Journey | W11 - Search the documents (module) |
| Owner story | US-SRC01-001 |
| Roles | A1 Consuming application (system) |
| Trigger | The consuming application sends a search request, optionally limited to a collection. |
| Pre-conditions | Documents are processed and indexed inside the tenant. |
| Outcome | A ranked list of results the caller is allowed to see, each pointing to page and position. |
| Data | T1 (accounts above) + T3 (states used by the alternatives) + T5 (sample documents); fresh seed before the run (`seed_test_data.py`) and reset after (`reset_test_data.py`) |
| Evidence | Screenshot per step and a video of the run, kept with the test results |
| Run status | Named skip until the console and the API are built; owner: delivery lead |
| Story slices | TC-SRC01-002-W01, TC-SRC01-003-W01, TC-SRC01-004-W01, TC-SRC01-005-W01, TC-SRC01-006-W01, TC-SRC01-007-W01 |

**Steps** (screen or call matches in blue are suggestions to confirm)

| Step | Role and demo account | Screen or call | Expected |
|---|---|---|---|
| 1 | A1 Consuming application (system): demo account | {blue}API API-SRC-02 - POST /api/v1/search/ask{/blue} | The consuming application sends the search words and any filters or collection. Audit entry is written. |
| 2 | A1 Consuming application (system): demo account | {blue}API API-SRC-02 - POST /api/v1/search/ask{/blue} | The platform limits the search to the tenant and the collection. |
| 3 | A1 Consuming application (system): demo account | {blue}API API-SRC-01 - POST /api/v1/search/query{/blue} | The platform runs a word search and a meaning search. |
| 4 | A1 Consuming application (system): demo account | {blue}Coming soon: no screen or call of this epic matches; the journey checks the coming-soon page or the other epic's screen{/blue} | The platform combines both result lists into one ranking. |
| 5 | A1 Consuming application (system): demo account | {blue}Coming soon: no screen or call of this epic matches; the journey checks the coming-soon page or the other epic's screen{/blue} | The platform removes results the caller may not see. |
| 6 | A1 Consuming application (system): demo account | {blue}Coming soon: no screen or call of this epic matches; the journey checks the coming-soon page or the other epic's screen{/blue} | The platform returns the results with snippets and page positions. |

**Negative steps**

| Case | Role | Where | Expected |
|---|---|---|---|
| RBAC-A6 | A6 End user / member: alpha.member@example.test (End user, tenant-alpha) | Step 1 (screen or call) | Refused: 403 or no entry on the screen; security-log entry written; nothing changes. |
| RBAC-A5 | A5 Content reviewer / publisher: alpha.reviewer@example.test (Reviewer, tenant-alpha) | Step 1 (screen or call) | Refused: 403 or no entry on the screen; security-log entry written; nothing changes. |
| ALT-1 | A1 Consuming application (system) | The step the alternative names | No result matches, so an empty list is returned with a hint to widen the search. |
| ALT-2 | A1 Consuming application (system) | The step the alternative names | A document is not yet indexed, so it does not appear until processing finishes. (see W1) |
| ALT-3 | A1 Consuming application (system) | The step the alternative names | The caller asks for a collection they cannot use, so the request is refused. |

**Dependency checks (integration)**

| Epic | Interface | Check |
|---|---|---|
| EPIC-DOC-01 | Document and version references | After the last step, check that the result is visible or usable through the interface of EPIC-DOC-01 (Documents (stored files and versions)) |
| EPIC-AIG-01 | Model gateway port; prompt library | After the last step, check that the result is visible or usable through the interface of EPIC-AIG-01 (AI gateway (model calls and prompts)) |

## 3. Rules applied

1. Steps come from the workflow document; every step names a role and a screen or call. A step with no matching screen is marked Coming soon, never skipped silently.
2. Roles are the demo accounts of test data set T1; refusal by another role is a negative step.
3. After the last step the journey checks the result in the other epic it depends on.
4. Each journey has its own data and cleans up or runs on a fresh seed.
5. Screenshots and video are kept. A journey that cannot run yet is a named skip with an owner.

## 4. Open points

| Point | Suggested answer | Owner |
|---|---|---|
| Screen or call for each step was matched by words, not by the IA's step table | {blue}Confirm each match when the first journey is written{/blue} | Tester |
| Pseudo-code and the console are not built, so no journey can run yet | {blue}Named skip, owner delivery lead{/blue} | Delivery lead |

## 5. Version history

| Version | Date | Change |
|---|---|---|
| 0.1 | 11 Dec 2026 | First draft generated from the workflows, stories and demo accounts; for review |