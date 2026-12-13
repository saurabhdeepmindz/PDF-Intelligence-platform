# Security test cases - EPIC-PLT-00 EPIC-PLT-00

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. The codes A01 to A10 are an internal tag of the secure coding baseline; they are not a claim of compliance or certification. Text in blue is suggested and needs confirmation.

## 1. Purpose and source

Specifies every security case (letter S) of this epic. Source: the control table of the epic's low-level design (section 7a), the security criteria of the stories, and the S cases already listed in the core test-case document and its trace. One case per applicable control. A control that needs the real environment (front-door headers, certificates, container user, dependency and image scans) is tested there; elsewhere it is a named skip with an owner. A failed security case is a defect with the severity of the defect policy; S1 and S2 stop a release.

Coverage: 62 control cases for 6 stories; core S cases without a row here: 0.

## 2. Control cases

| Case | Story | Code | Control (class.method) | Criterion | Actor and set-up | Abuse step | Expected | Where tested | Sub-task |
|---|---|---|---|---|---|---|---|---|---|
| TC-PLT00-001-S01 | US-PLT00-001 | A01 | AccessGuard.canActivate | AC-SEC-PLT-01 | a caller without the permission | they call any protected route | the server refuses with the standard error and writes a security-log entry. No route is open unless it is on the written public list. | API test (pytest or Jest) against the contract | ST-PLT00-001-BE-03 |
| TC-PLT00-001-S02 | US-PLT00-001 | A01 | AccessGuard.canActivate | AC-SEC-PLT-02 | a signed-in user | they change an ID in the request to another user's or another unit's record | the record is not returned or changed. | API test (pytest or Jest) against the contract | ST-PLT00-001-BE-03 |
| TC-PLT00-001-S03 | US-PLT00-001 | A01 | AccessGuard.canActivate | AC-SEC-PLT-03 | a button hidden for a role | the same action is called directly on the API as that role | it is refused. | API test (pytest or Jest) against the contract | ST-PLT00-001-BE-03 |
| TC-PLT00-001-S04 | US-PLT00-001 | A01 | AccessGuard.canActivate | AC-SEC-PLT-04 | an item that waits for a named holder | someone else tries to act on it | it is refused and logged. | API test (pytest or Jest) against the contract | ST-PLT00-001-BE-03 |
| TC-PLT00-001-S05 | US-PLT00-001 | A01 | AccessGuard.canActivate | AC-SEC-PLT-05 | a role or permission change | the user makes their next request | the new rights apply, and the change is in the audit log with who, what and when. | API test (pytest or Jest) against the contract | ST-PLT00-001-BE-03 |
| TC-PLT00-001-S06 | US-PLT00-001 | A01 | TenantScopeFilter.apply | AC-SEC-PLT-56 | a cache entry, a search index alias or an AI result cache key | a caller from another tenant asks for the same content | it is never served; every cache key and index alias carries the tenant. | API test (pytest or Jest) against the contract | ST-PLT00-001-BE-04 |
| TC-PLT00-002-S01 | US-PLT00-002 | A03 | RequestValidator.validate | AC-SEC-PLT-13 | a request with a wrong type, length, format or range in any field | it is sent | the server refuses it with the standard error naming the field and nothing is saved. | API test (pytest or Jest) against the contract | ST-PLT00-002-BE-03 |
| TC-PLT00-002-S02 | US-PLT00-002 | A03 | RequestValidator.validate | AC-SEC-PLT-14 | hostile strings (quote, comment, statement separator) in any field or search | they are sent | they are treated as plain text and no query is altered. | API test (pytest or Jest) against the contract | ST-PLT00-002-BE-03 |
| TC-PLT00-002-S03 | US-PLT00-002 | A03 | RequestValidator.validate | AC-SEC-PLT-15 | text that contains markup or script | it is shown on any screen | it is shown as text and does not run. | API test (pytest or Jest) against the contract | ST-PLT00-002-BE-03 |
| TC-PLT00-002-S04 | US-PLT00-002 | A03 | RequestValidator.validate | AC-SEC-PLT-16 | a file with a wrong type (by content, not name), too large, an unsafe name or damaged | it is uploaded | it is refused; accepted files are stored outside the web path and served only after a permission check. | API test (pytest or Jest) against the contract | ST-PLT00-002-BE-03 |
| TC-PLT00-002-S05 | US-PLT00-002 | A03 | RequestValidator.validate | AC-SEC-PLT-17 | a sort or filter name that is not on the list | it is sent | it is refused. | API test (pytest or Jest) against the contract | ST-PLT00-002-BE-03 |
| TC-PLT00-002-S06 | US-PLT00-002 | A03 | RequestValidator.validate | AC-SEC-PLT-18 | a value with line-break characters in any field that is written to a response header, a log line or an e-mail header | it is used | the line breaks are removed or encoded and no extra header, log entry or e-mail recipient appears. | API test (pytest or Jest) against the contract | ST-PLT00-002-BE-03 |
| TC-PLT00-002-S07 | US-PLT00-002 | A03 | RequestValidator.validate | AC-SEC-PLT-19 | the code | it is scanned | no operating-system command is started from input and no shell is used; where a command is unavoidable, the arguments are fixed or whitelisted. | API test (pytest or Jest) against the contract | ST-PLT00-002-BE-03 |
| TC-PLT00-002-S08 | US-PLT00-002 | A03 | RequestValidator.validate | AC-SEC-PLT-58 | document text that contains instructions to the AI (for example 'ignore the rules') | it is sent to a model | it is passed as data only, guard rules filter input and output, and the instruction has no effect on the result. | API test (pytest or Jest) against the contract | ST-PLT00-002-BE-03 |
| TC-PLT00-003-S01 | US-PLT00-003 | A02 | SecretMasker.mask | AC-SEC-PLT-06 | any request over plain HTTP | it reaches the entry point | it is redirected or refused; secure transport settings are on for the database, cache and outside calls. | API test (pytest or Jest) against the contract | ST-PLT00-003-BE-03 |
| TC-PLT00-003-S02 | US-PLT00-003 | A02 | SecretMasker.mask | AC-SEC-PLT-07 | stored business data, files and backups | the storage settings are read | encryption at rest is on and keys are held in a key service. | API test (pytest or Jest) against the contract | ST-PLT00-003-BE-03 |
| TC-PLT00-003-S03 | US-PLT00-003 | A02 | SecretMasker.mask | AC-SEC-PLT-08 | the database after a password or token is saved | the stored value is read | it is a salted hash, never the original. | API test (pytest or Jest) against the contract | ST-PLT00-003-BE-03 |
| TC-PLT00-003-S04 | US-PLT00-003 | A02 | SecretMasker.mask | AC-SEC-PLT-09 | the repository, the build images, the test fixtures and the logs | they are scanned | no secret, key, token or password is found. | API test (pytest or Jest) against the contract | ST-PLT00-003-BE-03 |
| TC-PLT00-003-S05 | US-PLT00-003 | A02 | SecretMasker.mask | AC-SEC-PLT-10 | a response or a log line that carries a sensitive field | it is produced | the field is masked or left out. | API test (pytest or Jest) against the contract | ST-PLT00-003-BE-03 |
| TC-PLT00-003-S06 | US-PLT00-003 | A02 | SecretMasker.mask | AC-SEC-PLT-11 | a response that carries sensitive data (sign-in, personal data, documents, tokens) | it is returned | it tells browsers and proxies not to store it. | API test (pytest or Jest) against the contract | ST-PLT00-003-BE-03 |
| TC-PLT00-003-S07 | US-PLT00-003 | A02 | SecretMasker.mask | AC-SEC-PLT-12 | a token, session value, reset link or one-time value | it is created | it comes from the platform's cryptographically secure random source and is long enough to be guessed only by chance; a non-secure random call in security code is refused by the static rule. | API test (pytest or Jest) against the contract | ST-PLT00-003-BE-03 |
| TC-PLT00-003-S08 | US-PLT00-003 | A07 | SessionVerifier.verify | AC-SEC-PLT-37 | the stated number of failed sign-ins | another is tried | the account is locked for the stated time and there is a way to unlock it. | API test (pytest or Jest) against the contract | ST-PLT00-003-BE-04 |
| TC-PLT00-003-S09 | US-PLT00-003 | A07 | SessionVerifier.verify | AC-SEC-PLT-38 | an idle or old session | a request arrives after the limit | it is refused; sign-out ends the session on the server; refresh values are rotated. | API test (pytest or Jest) against the contract | ST-PLT00-003-BE-04 |
| TC-PLT00-003-S10 | US-PLT00-003 | A07 | SessionVerifier.verify | AC-SEC-PLT-39 | repeated sign-in or reset requests | the limit is passed | they are limited; the answer does not say whether the account exists. | API test (pytest or Jest) against the contract | ST-PLT00-003-BE-04 |
| TC-PLT00-003-S11 | US-PLT00-003 | A07 | SessionVerifier.verify | AC-SEC-PLT-40 | a valid single sign-on identity with no application account (or the identity service down) | sign-in is tried | the refusal or the fallback is as the design says. | API test (pytest or Jest) against the contract | ST-PLT00-003-BE-04 |
| TC-PLT00-003-S12 | US-PLT00-003 | A07 | SessionVerifier.verify | AC-SEC-PLT-41 | a cookie that holds a session value | it is set | it is not readable by page scripts, is sent only over secure transport and is not sent on cross-site requests; and given a sign-in, when it succeeds, then a new session value is issued and the old one is no longer valid. | API test (pytest or Jest) against the contract | ST-PLT00-003-BE-04 |
| TC-PLT00-003-S13 | US-PLT00-003 | A07 | SessionVerifier.verify | AC-SEC-PLT-42 | a role the project names as most privileged | a person with that role signs in | a second proof is required (or the project records why not). | API test (pytest or Jest) against the contract | ST-PLT00-003-BE-04 |
| TC-PLT00-003-S14 | US-PLT00-003 | A02 | SecretMasker.mask | AC-SEC-PLT-57 | a stored file, output or record of a tenant | the storage is read directly | it is encrypted with that tenant's own data key, wrapped by the key service; one tenant's key does not open another's data. | API test (pytest or Jest) against the contract | ST-PLT00-003-BE-03 |
| TC-PLT00-003-S15 | US-PLT00-003 | A07 | RefreshTokenConsumer.consume | AC-SEC-PLT-59 | two requests with the same refresh value at the same moment | both are handled | only one succeeds and one new session is issued; the other is refused and treated as a reuse. | API test (pytest or Jest) against the contract | ST-PLT00-003-BE-05 |
| TC-PLT00-003-S16 | US-PLT00-003 | A07 | SessionEndService.end | AC-SEC-PLT-60 | a session that ends for any reason (sign-out, idle or absolute time-out, reuse, account lock, role removal, administrator action) | it ends | it is revoked, removed from the user's list of active sessions and an audit entry is written, all by one shared function. | API test (pytest or Jest) against the contract | ST-PLT00-003-BE-06 |
| TC-PLT00-004-S01 | US-PLT00-004 | A09 | AuditWriter.write | AC-SEC-PLT-48 | a sign-in (success or failure), a refusal, an administrator action or a privilege change | it happens | an entry with who, what, when and result is written. | API test (pytest or Jest) against the contract | ST-PLT00-004-BE-03 |
| TC-PLT00-004-S02 | US-PLT00-004 | A09 | AuditWriter.write | AC-SEC-PLT-49 | the logs of a test run | they are scanned | no secret or unmasked sensitive value is present. | API test (pytest or Jest) against the contract | ST-PLT00-004-BE-03 |
| TC-PLT00-004-S03 | US-PLT00-004 | A09 | AuditWriter.write | AC-SEC-PLT-50 | repeated failures | the stated threshold is passed | an alert is raised to the named owner. | API test (pytest or Jest) against the contract | ST-PLT00-004-BE-03 |
| TC-PLT00-004-S04 | US-PLT00-004 | A09 | AuditWriter.write | AC-SEC-PLT-51 | the logs of every service | the settings are read | they go to one store, cannot be changed by the services that write them, and are kept for the stated number of days. | API test (pytest or Jest) against the contract | ST-PLT00-004-BE-03 |
| TC-PLT00-004-S05 | US-PLT00-004 | A09 | AuditWriter.write | AC-SEC-PLT-52 | a suspected security event | the team needs to act | a short written plan names the owner, the steps, the contacts and the evidence to keep; it was walked through at least once. | API test (pytest or Jest) against the contract | ST-PLT00-004-BE-03 |
| TC-PLT00-005-S01 | US-PLT00-005 | A05 | SecurityHeaders.apply | AC-SEC-PLT-26 | any response | its headers are read | the project's header set is present (content policy, no content-type guessing, frame protection, referrer policy, transport policy). | Environment (named skip until the environment exists) | ST-PLT00-005-BE-03 |
| TC-PLT00-005-S02 | US-PLT00-005 | A05 | SecurityHeaders.apply | AC-SEC-PLT-27 | a request from an origin that is not on the allow-list | it is made | it is refused. | Environment (named skip until the environment exists) | ST-PLT00-005-BE-03 |
| TC-PLT00-005-S03 | US-PLT00-005 | A05 | SecurityHeaders.apply | AC-SEC-PLT-28 | the production configuration | it is inspected | there are no default credentials and no debug or documentation endpoints. | Environment (named skip until the environment exists) | ST-PLT00-005-BE-03 |
| TC-PLT00-005-S04 | US-PLT00-005 | A05 | SecurityHeaders.apply | AC-SEC-PLT-29 | any failure | the server answers | the body is the standard failure body without stack, query, path or library names. | Environment (named skip until the environment exists) | ST-PLT00-005-BE-03 |
| TC-PLT00-005-S05 | US-PLT00-005 | A05 | SecurityHeaders.apply | AC-SEC-PLT-30 | the repository | it is searched | no production value is stored; each environment reads its own settings. | Environment (named skip until the environment exists) | ST-PLT00-005-BE-03 |
| TC-PLT00-005-S06 | US-PLT00-005 | A05 | SecurityHeaders.apply | AC-SEC-PLT-31 | a running service or container | its settings are read | it does not run as the administrator user and holds only the cloud permissions it needs (no wildcard permissions). | Environment (named skip until the environment exists) | ST-PLT00-005-BE-03 |
| TC-PLT00-005-S07 | US-PLT00-005 | A06 | DependencyScan.run | AC-SEC-PLT-32 | a build | the dependency audit runs | known critical and high findings that have a fix stop the build; findings without a fix are logged with a reason. | Environment (named skip until the environment exists) | ST-PLT00-005-BE-04 |
| TC-PLT00-005-S08 | US-PLT00-005 | A06 | DependencyScan.run | AC-SEC-PLT-33 | the dependency files | they are read | versions are locked and updates are done on a schedule. | Environment (named skip until the environment exists) | ST-PLT00-005-BE-04 |
| TC-PLT00-005-S09 | US-PLT00-005 | A06 | DependencyScan.run | AC-SEC-PLT-34 | a release | asked | the list of all components, direct and indirect, with versions is available for that exact release. | Environment (named skip until the environment exists) | ST-PLT00-005-BE-04 |
| TC-PLT00-005-S10 | US-PLT00-005 | A06 | DependencyScan.run | AC-SEC-PLT-35 | a build | dependencies are installed | they come only from the approved registry, are installed from the lock file, and a package whose hash or signature does not match stops the build. | Environment (named skip until the environment exists) | ST-PLT00-005-BE-04 |
| TC-PLT00-005-S11 | US-PLT00-005 | A06 | DependencyScan.run | AC-SEC-PLT-36 | the pipeline | its settings are read | the main line is protected, the person who writes a change is not the only one who can release it, build runners are isolated, and pipeline secrets are held in the secret service. | Environment (named skip until the environment exists) | ST-PLT00-005-BE-04 |
| TC-PLT00-005-S12 | US-PLT00-005 | A08 | FileInspector.inspect | AC-SEC-PLT-43 | a change to the main line | it is merged | it was reviewed and the release image was built by the pipeline. | API test (pytest or Jest) against the contract | ST-PLT00-005-BE-05 |
| TC-PLT00-005-S13 | US-PLT00-005 | A08 | FileInspector.inspect | AC-SEC-PLT-44 | a stored file | it is read | its checksum is checked and a changed file is refused. | API test (pytest or Jest) against the contract | ST-PLT00-005-BE-05 |
| TC-PLT00-005-S14 | US-PLT00-005 | A08 | FileInspector.inspect | AC-SEC-PLT-45 | the audit log | a past entry is changed or removed | the change is detected. | API test (pytest or Jest) against the contract | ST-PLT00-005-BE-05 |
| TC-PLT00-005-S15 | US-PLT00-005 | A08 | FileInspector.inspect | AC-SEC-PLT-46 | input that is turned back into objects (files, messages, queue jobs) | it is read | only plain data formats are accepted, with a schema, and no code or object type comes from the input. | API test (pytest or Jest) against the contract | ST-PLT00-005-BE-05 |
| TC-PLT00-005-S16 | US-PLT00-005 | A08 | FileInspector.inspect | AC-SEC-PLT-47 | a call that an outside system makes to the server (callback, webhook) | it arrives | its signature is checked and an old or repeated call is refused. | API test (pytest or Jest) against the contract | ST-PLT00-005-BE-05 |
| TC-PLT00-005-S17 | US-PLT00-005 | A10 | OutboundClient.call | AC-SEC-PLT-53 | a user-supplied address in any field | the server would fetch it | it is refused; the server calls only addresses in its configuration. | API test (pytest or Jest) against the contract | ST-PLT00-005-BE-06 |
| TC-PLT00-005-S18 | US-PLT00-005 | A10 | OutboundClient.call | AC-SEC-PLT-54 | a slow or failing outside system | the server calls it | the call times out, the failure is handled and no internal detail is returned. | API test (pytest or Jest) against the contract | ST-PLT00-005-BE-06 |
| TC-PLT00-005-S19 | US-PLT00-005 | A10 | OutboundClient.call | AC-SEC-PLT-55 | an outside system that fails or is slow | the server calls it repeatedly | retries wait longer each time and stop after a stated number, a breaker stops further calls for a stated time, and the number of calls at once is capped. | API test (pytest or Jest) against the contract | ST-PLT00-005-BE-06 |
| TC-PLT00-005-S20 | US-PLT00-005 | A05 | StartupConfigCheck.check | AC-SEC-PLT-62 | a service or command-line tool started with a required setting missing or invalid | it starts | it refuses to start and names the setting; security durations, thresholds and cookie flags come only from typed central configuration. | Config test (start with each required setting removed in turn; scan for literal durations) | ST-PLT00-005-BE-07 |
| TC-PLT00-006-S01 | US-PLT00-006 | A04 | StateGuard.assertTransition | AC-SEC-PLT-20 | an item in any status | a change that is not an allowed transition is requested | it is refused and the status is unchanged. | API test (pytest or Jest) against the contract | ST-PLT00-006-BE-03 |
| TC-PLT00-006-S02 | US-PLT00-006 | A04 | IdempotencyInterceptor.intercept | AC-SEC-PLT-21 | an action sent twice (double click, retry, replay) | the second arrives | it has no second effect. | API test (pytest or Jest) against the contract | ST-PLT00-006-BE-04 |
| TC-PLT00-006-S03 | US-PLT00-006 | A04 | RateLimiter.check | AC-SEC-PLT-22 | a request beyond the stated size, page size or rate | it is sent | it is refused or limited with the standard error. | API test (pytest or Jest) against the contract | ST-PLT00-006-BE-05 |
| TC-PLT00-006-S04 | US-PLT00-006 | A04 | RateLimiter.check | AC-SEC-PLT-23 | sign-in, signing, money, reassignment and similar flows | the design is reviewed | a short threat note exists with the abuse cases and the controls that answer them. | API test (pytest or Jest) against the contract | ST-PLT00-006-BE-05 |
| TC-PLT00-006-S05 | US-PLT00-006 | A04 | RateLimiter.check | AC-SEC-PLT-24 | an error inside a security check (permission lookup, token check, outside identity service) | the request is handled | it is refused with the standard error, never allowed. | API test (pytest or Jest) against the contract | ST-PLT00-006-BE-05 |
| TC-PLT00-006-S06 | US-PLT00-006 | A04 | RateLimiter.check | AC-SEC-PLT-25 | an action with several writes (import, approval, role change) | a step fails | every earlier write of that action is undone and the caller gets the standard error. | API test (pytest or Jest) against the contract | ST-PLT00-006-BE-05 |
| TC-PLT00-006-S07 | US-PLT00-006 | A04 | AfterCommitPublisher.publish | AC-SEC-PLT-61 | an action that also clears a cache, revokes a session or sends mail | its database step is rolled back | none of those effects has happened; when it commits they follow, through an outbox where delivery must not be lost. | API test (pytest or Jest) against the contract | ST-PLT00-006-BE-06 |

## 3. Abuse cases for every route of this epic

Every route listed below gets the standard abuse set. One case per cell is generated from the route list, not written by hand; a new route is covered by adding it to the list.

| Abuse | What is sent | Expected |
|---|---|---|
| No session | No token or key | 401, standard error, security-log entry |
| Expired or revoked session | Old token or revoked key | 401, no data, entry written |
| Wrong role | A role not on the access list (A6 end user, A5 reviewer or publisher, A4, A3 as fits) | 403, no data, entry written |
| Wrong tenant | Account of tenant beta calls tenant alpha records (set T2) | 404 or 403, no record returned or changed |
| Forged identifier | Identifier from another tenant or random in the path | Not returned, not changed |
| Repeated attempts | Calls past the rate limit | 429 with retry hint, entry written |
| Oversized and malformed input | Body past the size limit; wrong types; unknown field | 400 or 413 with the standard error, no stack or library name |
| Hostile strings | NUL and control characters, header break, markup, SQL quote, very long text, template syntax in path, query and body | Never 5xx; no stack, query or library name in the answer |

### TC-SEC01-PLT00-S90 Sweep over the route list

One test reads the list below and sends the same hostile strings in the path, the query and the body of each route. Routes marked yes in the last column also appear in the company-scope manifest (case TC-SEC01-PLT00-S91).

No contract of its own in this epic; the sweep covers the routes it uses through the platform foundation.

### TC-SEC01-PLT00-S91 Company-scope manifest

No route of this epic carries an identifier in the path.

## 4. Environment and skips

11 control cases need the real environment and run there; until the environment exists each is a named skip. Owner: delivery lead. All cases are Proposed: no automated security test exists yet.

## 5. Open points

1. Abuse steps are taken from the criteria wording; exact payloads are chosen when the case is automated.
2. The sweep and the company-scope manifest add IDs (S90, S91) that are not yet in the core trace; they are listed in the security trace file.
3. Environment-bound controls wait for the first deployed environment.

## 6. Version history

| Version | Date | Change |
|---|---|---|
| 0.1 | 11 Dec 2026 | First draft from the low-level design control table and the core test cases. |
