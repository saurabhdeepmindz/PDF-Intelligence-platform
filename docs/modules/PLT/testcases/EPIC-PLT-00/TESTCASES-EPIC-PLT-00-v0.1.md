# Test cases - EPIC-PLT-00 (v0.1)

Built by `build_cases.py` from `stories.json` and the tags `@tc` and `@ac` in the test files. Do not edit by hand: change the story or the test and run again.

## Summary

| Item | Count |
|---|---|
| Stories | 6 |
| Acceptance criteria | 62 |
| Criteria with an automated test case | 0 |
| Criteria without one (gap) | 62 |
| Automated test cases found for these stories | 0 |
| Proposed cases (no test yet) | 80 |

Letters (v1.1): per criterion J Jest or Vitest, P pytest, E Playwright (same IDs as the story test plan), S security, C contract; extra cases V validation, N negative or error, W workflow journey, K keyboard.

## US-PLT00-001 - Baseline controls: Access control

Type BE | workflow none (cross-cutting; no IA workflow of its own) | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| PLT00-001-A01 | Given a caller without the permission, when they call any protected route, then the server refuses with the standard error and writes a security-log entry. No route is open unless it is on the written public list. | TC-PLT00-001-S01 (proposed) | Proposed |
| PLT00-001-A02 | Given a signed-in user, when they change an ID in the request to another user's or another unit's record, then the record is not returned or changed. | TC-PLT00-001-S02 (proposed) | Proposed |
| PLT00-001-A03 | Given a button hidden for a role, when the same action is called directly on the API as that role, then it is refused. | TC-PLT00-001-S03 (proposed) | Proposed |
| PLT00-001-A04 | Given an item that waits for a named holder, when someone else tries to act on it, then it is refused and logged. | TC-PLT00-001-S04 (proposed) | Proposed |
| PLT00-001-A05 | Given a role or permission change, when the user makes their next request, then the new rights apply, and the change is in the audit log with who, what and when. | TC-PLT00-001-S05 (proposed) | Proposed |
| PLT00-001-A06 | Given a cache entry, a search index alias or an AI result cache key, when a caller from another tenant asks for the same content, then it is never served; every cache key and index alias carries the tenant. | TC-PLT00-001-S06 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-PLT00-001-N01 | negative or error | A module needs a stricter rule: it adds it on top of the shared control; it never replaces the control. | Proposed |
| TC-PLT00-001-N02 | negative or error | A control cannot be applied to a case: the case is listed in the epic as not applicable, with the reason. | Proposed |
| TC-PLT00-001-W01 | workflow | Journey none (cross-cutting; no IA workflow of its own): the steps of the workflow that touch this story (none) | Proposed |

## US-PLT00-002 - Baseline controls: Input handling

Type BE | workflow none (cross-cutting; no IA workflow of its own) | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| PLT00-002-A01 | Given a request with a wrong type, length, format or range in any field, when it is sent, then the server refuses it with the standard error naming the field and nothing is saved. | TC-PLT00-002-S01 (proposed) | Proposed |
| PLT00-002-A02 | Given hostile strings (quote, comment, statement separator) in any field or search, when they are sent, then they are treated as plain text and no query is altered. | TC-PLT00-002-S02 (proposed) | Proposed |
| PLT00-002-A03 | Given text that contains markup or script, when it is shown on any screen, then it is shown as text and does not run. | TC-PLT00-002-S03 (proposed) | Proposed |
| PLT00-002-A04 | Given a file with a wrong type (by content, not name), too large, an unsafe name or damaged, when it is uploaded, then it is refused; accepted files are stored outside the web path and served only after a permission check. | TC-PLT00-002-S04 (proposed) | Proposed |
| PLT00-002-A05 | Given a sort or filter name that is not on the list, when it is sent, then it is refused. | TC-PLT00-002-S05 (proposed) | Proposed |
| PLT00-002-A06 | Given a value with line-break characters in any field that is written to a response header, a log line or an e-mail header, when it is used, then the line breaks are removed or encoded and no extra header, log entry or e-mail recipient appears. | TC-PLT00-002-S06 (proposed) | Proposed |
| PLT00-002-A07 | Given the code, when it is scanned, then no operating-system command is started from input and no shell is used; where a command is unavoidable, the arguments are fixed or whitelisted. | TC-PLT00-002-S07 (proposed) | Proposed |
| PLT00-002-A08 | Given document text that contains instructions to the AI (for example 'ignore the rules'), when it is sent to a model, then it is passed as data only, guard rules filter input and output, and the instruction has no effect on the result. | TC-PLT00-002-S08 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-PLT00-002-N01 | negative or error | A module needs a stricter rule: it adds it on top of the shared control; it never replaces the control. | Proposed |
| TC-PLT00-002-N02 | negative or error | A control cannot be applied to a case: the case is listed in the epic as not applicable, with the reason. | Proposed |
| TC-PLT00-002-W01 | workflow | Journey none (cross-cutting; no IA workflow of its own): the steps of the workflow that touch this story (none) | Proposed |

## US-PLT00-003 - Baseline controls: Session, credentials and secrets

Type BE | workflow none (cross-cutting; no IA workflow of its own) | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| PLT00-003-A01 | Given any request over plain HTTP, when it reaches the entry point, then it is redirected or refused; secure transport settings are on for the database, cache and outside calls. | TC-PLT00-003-S01 (proposed) | Proposed |
| PLT00-003-A02 | Given stored business data, files and backups, when the storage settings are read, then encryption at rest is on and keys are held in a key service. | TC-PLT00-003-S02 (proposed) | Proposed |
| PLT00-003-A03 | Given the database after a password or token is saved, when the stored value is read, then it is a salted hash, never the original. | TC-PLT00-003-S03 (proposed) | Proposed |
| PLT00-003-A04 | Given the repository, the build images, the test fixtures and the logs, when they are scanned, then no secret, key, token or password is found. | TC-PLT00-003-S04 (proposed) | Proposed |
| PLT00-003-A05 | Given a response or a log line that carries a sensitive field, when it is produced, then the field is masked or left out. | TC-PLT00-003-S05 (proposed) | Proposed |
| PLT00-003-A06 | Given a response that carries sensitive data (sign-in, personal data, documents, tokens), when it is returned, then it tells browsers and proxies not to store it. | TC-PLT00-003-S06 (proposed) | Proposed |
| PLT00-003-A07 | Given a token, session value, reset link or one-time value, when it is created, then it comes from the platform's cryptographically secure random source and is long enough to be guessed only by chance; a non-secure random call in security code is refused by the static rule. | TC-PLT00-003-S07 (proposed) | Proposed |
| PLT00-003-A08 | Given the stated number of failed sign-ins, when another is tried, then the account is locked for the stated time and there is a way to unlock it. | TC-PLT00-003-S08 (proposed) | Proposed |
| PLT00-003-A09 | Given an idle or old session, when a request arrives after the limit, then it is refused; sign-out ends the session on the server; refresh values are rotated. | TC-PLT00-003-S09 (proposed) | Proposed |
| PLT00-003-A10 | Given repeated sign-in or reset requests, when the limit is passed, then they are limited; the answer does not say whether the account exists. | TC-PLT00-003-S10 (proposed) | Proposed |
| PLT00-003-A11 | Given a valid single sign-on identity with no application account (or the identity service down), when sign-in is tried, then the refusal or the fallback is as the design says. | TC-PLT00-003-S11 (proposed) | Proposed |
| PLT00-003-A12 | Given a cookie that holds a session value, when it is set, then it is not readable by page scripts, is sent only over secure transport and is not sent on cross-site requests; and given a sign-in, when it succeeds, then a new session value is issued and the old one is no longer valid. | TC-PLT00-003-S12 (proposed) | Proposed |
| PLT00-003-A13 | Given a role the project names as most privileged, when a person with that role signs in, then a second proof is required (or the project records why not). | TC-PLT00-003-S13 (proposed) | Proposed |
| PLT00-003-A14 | Given a stored file, output or record of a tenant, when the storage is read directly, then it is encrypted with that tenant's own data key, wrapped by the key service; one tenant's key does not open another's data. | TC-PLT00-003-S14 (proposed) | Proposed |
| PLT00-003-A15 | Given two requests that arrive at the same moment with the same refresh value, when both are handled, then only one succeeds and one new session is issued; the other is refused and treated as a reuse. | TC-PLT00-003-S15 (proposed) | Proposed |
| PLT00-003-A16 | Given a session that ends for any reason (sign-out, idle or absolute time-out, reuse, account lock, role removal, administrator action), when it ends, then it is revoked, removed from the user's list of active sessions and an audit entry is written, all by one shared function. | TC-PLT00-003-S16 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-PLT00-003-N01 | negative or error | A module needs a stricter rule: it adds it on top of the shared control; it never replaces the control. | Proposed |
| TC-PLT00-003-N02 | negative or error | A control cannot be applied to a case: the case is listed in the epic as not applicable, with the reason. | Proposed |
| TC-PLT00-003-W01 | workflow | Journey none (cross-cutting; no IA workflow of its own): the steps of the workflow that touch this story (none) | Proposed |

## US-PLT00-004 - Baseline controls: Audit and logging

Type BE | workflow none (cross-cutting; no IA workflow of its own) | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| PLT00-004-A01 | Given a sign-in (success or failure), a refusal, an administrator action or a privilege change, when it happens, then an entry with who, what, when and result is written. | TC-PLT00-004-S01 (proposed) | Proposed |
| PLT00-004-A02 | Given the logs of a test run, when they are scanned, then no secret or unmasked sensitive value is present. | TC-PLT00-004-S02 (proposed) | Proposed |
| PLT00-004-A03 | Given repeated failures, when the stated threshold is passed, then an alert is raised to the named owner. | TC-PLT00-004-S03 (proposed) | Proposed |
| PLT00-004-A04 | Given the logs of every service, when the settings are read, then they go to one store, cannot be changed by the services that write them, and are kept for the stated number of days. | TC-PLT00-004-S04 (proposed) | Proposed |
| PLT00-004-A05 | Given a suspected security event, when the team needs to act, then a short written plan names the owner, the steps, the contacts and the evidence to keep; it was walked through at least once. | TC-PLT00-004-S05 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-PLT00-004-N01 | negative or error | A module needs a stricter rule: it adds it on top of the shared control; it never replaces the control. | Proposed |
| TC-PLT00-004-N02 | negative or error | A control cannot be applied to a case: the case is listed in the epic as not applicable, with the reason. | Proposed |
| TC-PLT00-004-W01 | workflow | Journey none (cross-cutting; no IA workflow of its own): the steps of the workflow that touch this story (none) | Proposed |

## US-PLT00-005 - Baseline controls: Configuration, delivery and outside calls

Type BE | workflow none (cross-cutting; no IA workflow of its own) | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| PLT00-005-A01 | Given any response, when its headers are read, then the project's header set is present (content policy, no content-type guessing, frame protection, referrer policy, transport policy). | TC-PLT00-005-S01 (proposed) | Proposed |
| PLT00-005-A02 | Given a request from an origin that is not on the allow-list, when it is made, then it is refused. | TC-PLT00-005-S02 (proposed) | Proposed |
| PLT00-005-A03 | Given the production configuration, when it is inspected, then there are no default credentials and no debug or documentation endpoints. | TC-PLT00-005-S03 (proposed) | Proposed |
| PLT00-005-A04 | Given any failure, when the server answers, then the body is the standard failure body without stack, query, path or library names. | TC-PLT00-005-S04 (proposed) | Proposed |
| PLT00-005-A05 | Given the repository, when it is searched, then no production value is stored; each environment reads its own settings. | TC-PLT00-005-S05 (proposed) | Proposed |
| PLT00-005-A06 | Given a running service or container, when its settings are read, then it does not run as the administrator user and holds only the cloud permissions it needs (no wildcard permissions). | TC-PLT00-005-S06 (proposed) | Proposed |
| PLT00-005-A07 | Given a build, when the dependency audit runs, then known critical and high findings that have a fix stop the build; findings without a fix are logged with a reason. | TC-PLT00-005-S07 (proposed) | Proposed |
| PLT00-005-A08 | Given the dependency files, when they are read, then versions are locked and updates are done on a schedule. | TC-PLT00-005-S08 (proposed) | Proposed |
| PLT00-005-A09 | Given a release, when asked, then the list of all components, direct and indirect, with versions is available for that exact release. | TC-PLT00-005-S09 (proposed) | Proposed |
| PLT00-005-A10 | Given a build, when dependencies are installed, then they come only from the approved registry, are installed from the lock file, and a package whose hash or signature does not match stops the build. | TC-PLT00-005-S10 (proposed) | Proposed |
| PLT00-005-A11 | Given the pipeline, when its settings are read, then the main line is protected, the person who writes a change is not the only one who can release it, build runners are isolated, and pipeline secrets are held in the secret service. | TC-PLT00-005-S11 (proposed) | Proposed |
| PLT00-005-A12 | Given a change to the main line, when it is merged, then it was reviewed and the release image was built by the pipeline. | TC-PLT00-005-S12 (proposed) | Proposed |
| PLT00-005-A13 | Given a stored file, when it is read, then its checksum is checked and a changed file is refused. | TC-PLT00-005-S13 (proposed) | Proposed |
| PLT00-005-A14 | Given the audit log, when a past entry is changed or removed, then the change is detected. | TC-PLT00-005-S14 (proposed) | Proposed |
| PLT00-005-A15 | Given input that is turned back into objects (files, messages, queue jobs), when it is read, then only plain data formats are accepted, with a schema, and no code or object type comes from the input. | TC-PLT00-005-S15 (proposed) | Proposed |
| PLT00-005-A16 | Given a call that an outside system makes to the server (callback, webhook), when it arrives, then its signature is checked and an old or repeated call is refused. | TC-PLT00-005-S16 (proposed) | Proposed |
| PLT00-005-A17 | Given a user-supplied address in any field, when the server would fetch it, then it is refused; the server calls only addresses in its configuration. | TC-PLT00-005-S17 (proposed) | Proposed |
| PLT00-005-A18 | Given a slow or failing outside system, when the server calls it, then the call times out, the failure is handled and no internal detail is returned. | TC-PLT00-005-S18 (proposed) | Proposed |
| PLT00-005-A19 | Given an outside system that fails or is slow, when the server calls it repeatedly, then retries wait longer each time and stop after a stated number, a breaker stops further calls for a stated time, and the number of calls at once is capped. | TC-PLT00-005-S19 (proposed) | Proposed |
| PLT00-005-A20 | Given a service or command-line tool started with a required setting missing or invalid, when it starts, then it refuses to start and names the setting; and given a security duration, threshold or cookie flag, when code needs it, then it reads it from typed central configuration, never from a number or flag written in the code. | TC-PLT00-005-S20 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-PLT00-005-N01 | negative or error | A module needs a stricter rule: it adds it on top of the shared control; it never replaces the control. | Proposed |
| TC-PLT00-005-N02 | negative or error | A control cannot be applied to a case: the case is listed in the epic as not applicable, with the reason. | Proposed |
| TC-PLT00-005-W01 | workflow | Journey none (cross-cutting; no IA workflow of its own): the steps of the workflow that touch this story (none) | Proposed |

## US-PLT00-006 - Baseline controls: Safe design: limits, repeats and errors

Type BE | workflow none (cross-cutting; no IA workflow of its own) | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| PLT00-006-A01 | Given an item in any status, when a change that is not an allowed transition is requested, then it is refused and the status is unchanged. | TC-PLT00-006-S01 (proposed) | Proposed |
| PLT00-006-A02 | Given an action sent twice (double click, retry, replay), when the second arrives, then it has no second effect. | TC-PLT00-006-S02 (proposed) | Proposed |
| PLT00-006-A03 | Given a request beyond the stated size, page size or rate, when it is sent, then it is refused or limited with the standard error. | TC-PLT00-006-S03 (proposed) | Proposed |
| PLT00-006-A04 | Given sign-in, signing, money, reassignment and similar flows, when the design is reviewed, then a short threat note exists with the abuse cases and the controls that answer them. | TC-PLT00-006-S04 (proposed) | Proposed |
| PLT00-006-A05 | Given an error inside a security check (permission lookup, token check, outside identity service), when the request is handled, then it is refused with the standard error, never allowed. | TC-PLT00-006-S05 (proposed) | Proposed |
| PLT00-006-A06 | Given an action with several writes (import, approval, role change), when a step fails, then every earlier write of that action is undone and the caller gets the standard error. | TC-PLT00-006-S06 (proposed) | Proposed |
| PLT00-006-A07 | Given an action that also clears a cache, revokes a session or sends mail, when its database step is rolled back, then none of those effects has happened; and when it commits, they follow, through an outbox where delivery must not be lost. A read between the write and the commit cannot refill the cache with the old value. | TC-PLT00-006-S07 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-PLT00-006-N01 | negative or error | A module needs a stricter rule: it adds it on top of the shared control; it never replaces the control. | Proposed |
| TC-PLT00-006-N02 | negative or error | A control cannot be applied to a case: the case is listed in the epic as not applicable, with the reason. | Proposed |
| TC-PLT00-006-W01 | workflow | Journey none (cross-cutting; no IA workflow of its own): the steps of the workflow that touch this story (none) | Proposed |

