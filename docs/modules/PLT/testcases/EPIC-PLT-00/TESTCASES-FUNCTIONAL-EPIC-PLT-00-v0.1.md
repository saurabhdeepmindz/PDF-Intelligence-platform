# Functional test cases - EPIC-PLT-00 Security Baseline

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Text in blue is suggested and needs confirmation.

## 1. Purpose and how to read this

This document says, for each functional test case of the epic, what it does, what it expects, which data it needs and which sub-task makes it pass. The case list and the trace are those of the core test-case document; nothing is renamed. A case is a plan until a test with its `@tc` tag exists.

Letters: J Jest or Vitest unit, P pytest API, E Playwright browser (the same IDs as the story test plan); N negative or error, V validation, C contract, K keyboard (dialogs). Security (S) and workflow (W) cases are written in their own steps.

| Item | Value |
|---|---|
| Epic | EPIC-PLT-00 Security Baseline |
| Stories | 6 |
| Source | Core test-case document v0.1, stories v0.1, sub-task documents v0.1, high-fidelity pages, test data sets T1 to T6 |
| Pseudo-code | Not yet written; the case docblock below is what each test starts from |

## 2. Test data sets used

| Set | Used for |
|---|---|
| T1 Accounts by actor | Every case: the demo account of the role in the Given step |
| T2 Tenants and workspaces | Tenant separation and any case that names another tenant |
| T3 States | Error and edge cases: suspended, being deleted, locked and similar states |
| T4 Platform masters | Plans, the stub AI provider and the golden-set shell |
| T5 Sample documents | Upload, validation, extraction, OCR, table, form and error cases (synthetic files only) |
| T6 Volumes | List, search and paging cases; built only when asked (--sets T6) |

## 3. Criterion cases (J, P, E)

## 4. Negative and error cases (N)

| Test case | Story | Alternative flow | Expected | Data |
|---|---|---|---|---|
| TC-PLT00-001-N01 | US-PLT00-001 | A module needs a stricter rule: it adds it on top of the shared control; it never replaces the control. | The answer is the message of the screen; the state of the data is unchanged; the audit or security log records the refusal where the story says so | T1 (demo account of the role) + T3 (unusual states) |
| TC-PLT00-001-N02 | US-PLT00-001 | A control cannot be applied to a case: the case is listed in the epic as not applicable, with the reason. | The answer is the message of the screen; the state of the data is unchanged; the audit or security log records the refusal where the story says so | T1 (demo account of the role) + T3 (unusual states) |
| TC-PLT00-002-N01 | US-PLT00-002 | A module needs a stricter rule: it adds it on top of the shared control; it never replaces the control. | The answer is the message of the screen; the state of the data is unchanged; the audit or security log records the refusal where the story says so | T1 (demo account of the role) + T3 (unusual states) |
| TC-PLT00-002-N02 | US-PLT00-002 | A control cannot be applied to a case: the case is listed in the epic as not applicable, with the reason. | The answer is the message of the screen; the state of the data is unchanged; the audit or security log records the refusal where the story says so | T1 (demo account of the role) + T3 (unusual states) |
| TC-PLT00-003-N01 | US-PLT00-003 | A module needs a stricter rule: it adds it on top of the shared control; it never replaces the control. | The answer is the message of the screen; the state of the data is unchanged; the audit or security log records the refusal where the story says so | T1 (demo account of the role) + T3 (unusual states) |
| TC-PLT00-003-N02 | US-PLT00-003 | A control cannot be applied to a case: the case is listed in the epic as not applicable, with the reason. | The answer is the message of the screen; the state of the data is unchanged; the audit or security log records the refusal where the story says so | T1 (demo account of the role) + T3 (unusual states) |
| TC-PLT00-004-N01 | US-PLT00-004 | A module needs a stricter rule: it adds it on top of the shared control; it never replaces the control. | The answer is the message of the screen; the state of the data is unchanged; the audit or security log records the refusal where the story says so | T1 (demo account of the role) + T3 (unusual states) |
| TC-PLT00-004-N02 | US-PLT00-004 | A control cannot be applied to a case: the case is listed in the epic as not applicable, with the reason. | The answer is the message of the screen; the state of the data is unchanged; the audit or security log records the refusal where the story says so | T1 (demo account of the role) + T3 (unusual states) |
| TC-PLT00-005-N01 | US-PLT00-005 | A module needs a stricter rule: it adds it on top of the shared control; it never replaces the control. | The answer is the message of the screen; the state of the data is unchanged; the audit or security log records the refusal where the story says so | T1 (demo account of the role) + T3 (unusual states) |
| TC-PLT00-005-N02 | US-PLT00-005 | A control cannot be applied to a case: the case is listed in the epic as not applicable, with the reason. | The answer is the message of the screen; the state of the data is unchanged; the audit or security log records the refusal where the story says so | T1 (demo account of the role) + T3 (unusual states) |
| TC-PLT00-006-N01 | US-PLT00-006 | A module needs a stricter rule: it adds it on top of the shared control; it never replaces the control. | The answer is the message of the screen; the state of the data is unchanged; the audit or security log records the refusal where the story says so | T1 (demo account of the role) + T3 (unusual states) |
| TC-PLT00-006-N02 | US-PLT00-006 | A control cannot be applied to a case: the case is listed in the epic as not applicable, with the reason. | The answer is the message of the screen; the state of the data is unchanged; the audit or security log records the refusal where the story says so | T1 (demo account of the role) + T3 (unusual states) |

## 5. Validation cases (V)

Each case runs the five boundary checks on the field rule: at the limit, one over the limit, empty, wrong type, too long. The server answers 422 and names the field; the screen shows the same message beside the field.

No field rule is written in the stories of this epic beyond the contract's own validation.

## 6. Contract cases (C)

This epic owns and uses no contract of the draft API.

## 7. Dialog keyboard matrix (K)

This epic has no screen with a dialog; no keyboard case is needed.

## 8. Case docblock (every test starts like this)

```
@tc TC-<ID> @story <STORY> @ac <AC ID> @subtask <ST id>
In plain words: <one sentence>
Data: <test-data set name>
```
Steps are Given / When / Then. The expected result names the visible outcome and, when the story writes data, the audit record.

## 9. Closing a gap and open points

A criterion that has only a Proposed case becomes a task in the next sprint with the case written first; the trace is then rebuilt and the state turns Automated.

| Point | Suggested answer | Owner |
|---|---|---|
| Cases from the story text (N, V) have not been reviewed | {blue}A tester removes a case that an automated case already covers and records why{/blue} | Tester |
| Expected values use the wording of the criterion | {blue}Exact messages and status codes are taken from the contract and the HF page when the test is written{/blue} | Developer |

## 10. Version history

| Version | Date | Change |
|---|---|---|
| 0.1 | 11 Dec 2026 | First draft generated from the core test cases, the stories, the sub-task cards and the HF pages; for review |