# Secure coding baseline · PDF Intelligence Platform (v0.3)

Version 0.3 · 12 Dec 2026 · built with the skill `create-secure-coding-baseline`. Plain words, short sentences, tables. Blue text is "Suggested - to confirm".

[TOC]

## 1. Purpose and status

This document decides which security controls the PDF Intelligence Platform builds into its code, where each one lives and how each one is proved. It is the single reference for the Security Baseline epic and for every module that follows.

The baseline is the set of controls built during development. It is **not** an OWASP compliance claim, a certification or a penetration test.

| Item | Value |
|---|---|
| Status | **Draft v0.1, accepted by the product owner on 10 Dec 2026 as the baseline for the Security Baseline epic.** Gaps G-2 to G-9 stay open. |
| Product | PDF Intelligence Platform, a Deepmindz product; KCHSL is the first tenant. |
| Author | Deepmindz presales, with the skill `create-secure-coding-baseline` v1.0 |
| Catalogue | 63 controls (catalogue v0.3), list OWASP Top 10 (2021) codes A01 to A10, plus 3 project controls (section 4) |
| Inputs read | HLD v1.5 section 11 (Auth and Security Design), section 15 (non-functional), section 19 (assumptions and queries), the estimate v2 (sheet 00_Assumptions), FRD v1.3, Project Structure v1 |
| Result | 66 rows: 62 Yes, 4 N/A, all In scope. No row is CR-baseline or Out. |

## 2. Scope decision

State, in one table, what the contract says about security work and what the team has decided. Name the document and clause for each line (contract, HLD, estimate, addendum). The same position must be written in the HLD, the estimate and every customer document.

| Item | Contract position | Decision for this project | Decided by and date |
|---|---|---|---|
| Role-based access testing | HLD v1.5 section 11 (RBAC, cross-tenant refusal FR-153); estimate v2, sheet 00_Assumptions (functional and integration testing) | In scope. Role-based access tests are part of the security tests of section 4 (controls SC-A01-01 to SC-A01-05). | Position read from the documents; product owner to confirm |
| Building the controls below | HLD v1.5 section 11 (secure-coding controls table); estimate v2, sheet 00_Assumptions: "Security testing, 2 weeks: OWASP Top 10 hardening and security testing" | In scope. The controls are built during development and proved by tests. | Position read from the documents; product owner to confirm |
| Independent verification, OWASP-style testing by a third party, penetration testing, certification | HLD v1.5 section 11: formal certification or audit "Not required"; a vulnerability assessment and penetration test before go-live is "suggested", client query Q-SEC-01. HLD C-10: "arranged by Deepmindz and not priced here". Estimate v2 A14: "independent penetration test before go-live (fee arranged separately)" | Certification and audit: out of this stage. Penetration test before go-live: outside the build price; **who arranges and pays is not stated the same way in the three places** (see gap G-1). | Decided 10 Dec 2026, product owner (G-1) |

**Consistency check.** The three papers agree that the controls are built inside the price and that certification is not offered. They agree that the penetration test is outside the price. They word the arrangement differently: the HLD section 11 calls it a client query, HLD C-10 says Deepmindz arranges it, and the estimate says the fee is arranged separately. Nothing was chosen here. The sentence to be aligned is listed in gap G-1.

## 3. Facts the applicability depends on

| Fact | Answer |
|---|---|
| Stack (front end, back end, data store) | Console web: React with Next.js. Back end: Node.js (platform-api, event-worker). AI services: Python FastAPI (ai-gateway, doc-worker, ai-worker, search-service). Data: PostgreSQL, Redis, OpenSearch, object storage (HLD sections 7 and 17; Project Structure v1) |
| Sign-in (single sign-on, local, both) | Console users: single sign-on through the customer's OIDC or SAML service; the platform keeps no passwords (FR-160). Applications: access keys, optional expiry, client credential exchange and signed requests (FR-147, FR-159). Which sign-in service the customer uses is open (CQ-01). |
| Roles and data scope | Six standard roles plus custom tenant roles; rights are Action by Resource by Scope. Platform administrator acts on all tenants; tenant administrator only on their own (FR-153, FR-161 to FR-163). |
| Sensitive data classes | Customer documents and extracted text; personal data inside documents; application keys and tenant-supplied AI provider keys; audit records; tenant settings. DPDP and GDPR conformance work is deferred (Q-007). |
| File upload or download | Yes: PDF upload, ingest by reference, signed download and preview links (15 minutes default, 24 hours longest). |
| Calls to or from other systems | Out: customer sign-in service, AI providers (cloud and self-hosted), webhooks, ingest-by-reference addresses, e-sign services (R3 and later, Q-060). In: customer application calls to the API, callbacks from outside services. |
| Document signing | Validating signatures is in scope (CMPL-03). Signing is R3 and later. |
| Hosting and environments | AWS first with AWS WAF and Shield; on-premise as Option B is unpriced (HLD section 14). Environments: development, test, staging, production. |
| Non-functional numbers (users, load, thresholds) | Tens of console users and tens of concurrent API callers per tenant (C-08, assumed); API reads p95 under 300 ms and writes under 800 ms (suggested). Audit retained seven years (CQ-15, assumed). |

## 4. Baseline controls (control table)

One row per catalogue control. Decide **Applies**: `Yes`, or `N/A - <reason>`. For `Yes` name the project component (class, library or setting), the criterion `AC-SEC-PLT-nn` of the Security Baseline epic, the test kind, the evidence or tool, and the scope (`In scope`, `CR-baseline` for work built ahead of a change request, or `Out`).

| Control | Code | Applies | Behaviour to prove | Project component | Criterion | Test | Evidence or tool | Scope |
|---|---|---|---|---|---|---|---|---|
| SC-A01-01 | A01 | Yes | Given a caller without the permission, when they call any protected route, then the server refuses with the standard error and writes a security-log entry. No route is open unless it is on the written public list. | backend/apps/platform-api guard/ (deny-by-default route guard); public-route list in config | AC-SEC-PLT-01 | API | Route inventory test: every route has a guard or is on the public list | In scope |
| SC-A01-02 | A01 | Yes | Given a signed-in user, when they change an ID in the request to another user's or another unit's record, then the record is not returned or changed. | backend/libs/db base repository (tenant filter on every query); record-scope check in each module's policy/ | AC-SEC-PLT-02 | API | Negative API tests per resource; repository filters reviewed | In scope |
| SC-A01-03 | A01 | Yes | Given a button hidden for a role, when the same action is called directly on the API as that role, then it is refused. | Same guard on the API as on the console; the console only hides, the API decides | AC-SEC-PLT-03 | API | One direct-call test per restricted action | In scope |
| SC-A01-04 | A01 | Yes | Given an item that waits for a named holder, when someone else tries to act on it, then it is refused and logged. | Workflow engine in each module's workflow/ (actor and status check before any transition) | AC-SEC-PLT-04 | API | Workflow tests for wrong actor and wrong status | In scope |
| SC-A01-05 | A01 | Yes | Given a role or permission change, when the user makes their next request, then the new rights apply, and the change is in the audit log with who, what and when. | backend/libs/identity (rights read on every request, no long-lived cache) and audit writer | AC-SEC-PLT-05 | API | Test plus audit-log check | In scope |
| SC-A02-01 | A02 | Yes | Given any request over plain HTTP, when it reaches the entry point, then it is redirected or refused; secure transport settings are on for the database, cache and outside calls. | Ingress and load balancer settings; Helm values; TLS to database, cache and outside calls | AC-SEC-PLT-06 | Config | Environment inspection; scan of the entry point | In scope |
| SC-A02-02 | A02 | Yes | Given stored business data, files and backups, when the storage settings are read, then encryption at rest is on and keys are held in a key service. | Storage and database encryption settings; key service with per-tenant data keys (backend/libs/security) | AC-SEC-PLT-07 | Config | Infrastructure configuration evidence | In scope |
| SC-A02-03 | A02 | Yes | Given the database after a password or token is saved, when the stored value is read, then it is a salted hash, never the original. | backend/libs/security: argon2 hash for application keys; refresh token stored hashed | AC-SEC-PLT-08 | API | Data-store inspection test | In scope |
| SC-A02-04 | A02 | Yes | Given the repository, the build images, the test fixtures and the logs, when they are scanned, then no secret, key, token or password is found. | Secrets scan in the pipeline and the /dev gate | AC-SEC-PLT-09 | Static | Secrets scan in the pipeline | In scope |
| SC-A02-05 | A02 | Yes | Given a response or a log line that carries a sensitive field, when it is produced, then the field is masked or left out. | backend/libs/security mask helper and log serialiser (allow-list of loggable fields) | AC-SEC-PLT-10 | API | Response and log tests for each sensitive field | In scope |
| SC-A02-06 | A02 | Yes | Given a response that carries sensitive data (sign-in, personal data, documents, tokens), when it is returned, then it tells browsers and proxies not to store it. | Security-headers middleware: Cache-Control no-store on sensitive routes | AC-SEC-PLT-11 | API | Header test on the sensitive routes | In scope |
| SC-A02-07 | A02 | Yes | Given a token, session value, reset link or one-time value, when it is created, then it comes from the platform's cryptographically secure random source and is long enough to be guessed only by chance; a non-secure random call in security code is refused by the static rule. | backend/libs/security token generator (crypto random); static rule bans non-secure random calls | AC-SEC-PLT-12 | Static | Static rule against non-secure random calls; unit test of token length | In scope |
| SC-A03-01 | A03 | Yes | Given a request with a wrong type, length, format or range in any field, when it is sent, then the server refuses it with the standard error naming the field and nothing is saved. | dto/ schema validation on every route (shared validation pipe) | AC-SEC-PLT-13 | API | One negative test per contract and field rule | In scope |
| SC-A03-02 | A03 | Yes | Given hostile strings (quote, comment, statement separator) in any field or search, when they are sent, then they are treated as plain text and no query is altered. | Parameterised repository layer; Prisma parameterised queries; no string-built SQL | AC-SEC-PLT-14 | API | Injection-string dataset; static rule against built queries | In scope |
| SC-A03-03 | A03 | Yes | Given text that contains markup or script, when it is shown on any screen, then it is shown as text and does not run. | Console output encoding (framework escaping; no raw HTML sinks); sanitiser for rendered document text | AC-SEC-PLT-15 | Browser | Browser test with a script-string dataset | In scope |
| SC-A03-04 | A03 | Yes | Given a file with a wrong type (by content, not name), too large, an unsafe name or damaged, when it is uploaded, then it is refused; accepted files are stored outside the web path and served only after a permission check. | doc-worker validation steps: content-type check, size and page limits, malware scan, quarantine; object storage outside the web path; signed links | AC-SEC-PLT-16 | API | Upload test set; storage configuration | In scope |
| SC-A03-05 | A03 | Yes | Given a sort or filter name that is not on the list, when it is sent, then it is refused. | Sort and filter allow-list per list contract in dto/ | AC-SEC-PLT-17 | API | Negative tests per list contract | In scope |
| SC-A03-06 | A03 | Yes | Given a value with line-break characters in any field that is written to a response header, a log line or an e-mail header, when it is used, then the line breaks are removed or encoded and no extra header, log entry or e-mail recipient appears. | backend/libs/security header and log encoder; mail header builder strips line breaks | AC-SEC-PLT-18 | API | Injection-string dataset with line breaks; log and mail trap check | In scope |
| SC-A03-07 | A03 | Yes | Given the code, when it is scanned, then no operating-system command is started from input and no shell is used; where a command is unavoidable, the arguments are fixed or whitelisted. | Static rule banning shell and child-process calls from input; subprocess calls in Python workers use fixed argument lists | AC-SEC-PLT-19 | Static | Static rule in the pipeline | In scope |
| SC-A04-01 | A04 | Yes | Given an item in any status, when a change that is not an allowed transition is requested, then it is refused and the status is unchanged. | Status transition tables per entity in workflow/ (documents, jobs, tenants, publish) | AC-SEC-PLT-20 | API | Transition table test (every pair) | In scope |
| SC-A04-02 | A04 | Yes | Given an action sent twice (double click, retry, replay), when the second arrives, then it has no second effect. | Idempotency key on create, publish, approve and job-submit routes (backend/libs/security) | AC-SEC-PLT-21 | API | Idempotency tests for money, status, approval and creation actions | In scope |
| SC-A04-03 | A04 | Yes | Given a request beyond the stated size, page size or rate, when it is sent, then it is refused or limited with the standard error. | Rate limiter and size limits (backend/libs/security rate-limit; per-tenant quotas from usage metering) | AC-SEC-PLT-22 | API | Limit tests from the NFR section | In scope |
| SC-A04-04 | A04 | Yes | Given sign-in, signing, money, reassignment and similar flows, when the design is reviewed, then a short threat note exists with the abuse cases and the controls that answer them. | Threat note per sensitive flow kept with the epic LLD (sign-in, key issue, upload, AI call, tenant deletion) | AC-SEC-PLT-23 | Process | Threat note per sensitive flow, kept with the LLD | In scope |
| SC-A04-05 | A04 | Yes | Given an error inside a security check (permission lookup, token check, outside identity service), when the request is handled, then it is refused with the standard error, never allowed. | Guard and token check fail closed; identity-service errors give a refusal | AC-SEC-PLT-24 | API | Tests that make each check fail on purpose and expect a refusal | In scope |
| SC-A04-06 | A04 | Yes | Given an action with several writes (import, approval, role change), when a step fails, then every earlier write of that action is undone and the caller gets the standard error. | Transactions or compensating steps in service/ for multi-write actions (tenant create, import, role change) | AC-SEC-PLT-25 | API | Forced-failure test per multi-step action; transaction review | In scope |
| SC-A05-01 | A05 | Yes | Given any response, when its headers are read, then the project's header set is present (content policy, no content-type guessing, frame protection, referrer policy, transport policy). | Security-headers middleware in platform-api and the console web server | AC-SEC-PLT-26 | API | Header test on a sample of routes; scan | In scope |
| SC-A05-02 | A05 | Yes | Given a request from an origin that is not on the allow-list, when it is made, then it is refused. | CORS allow-list from config, per environment | AC-SEC-PLT-27 | API | Cross-origin test | In scope |
| SC-A05-03 | A05 | Yes | Given the production configuration, when it is inspected, then there are no default credentials and no debug or documentation endpoints. | Typed config check at start; no default credentials; documentation endpoints off in production | AC-SEC-PLT-28 | Config | Configuration check per environment | In scope |
| SC-A05-04 | A05 | Yes | Given any failure, when the server answers, then the body is the standard failure body without stack, query, path or library names. | Global exception filter returning the standard error body (backend and ai-gateway) | AC-SEC-PLT-29 | API | Forced-error tests | In scope |
| SC-A05-05 | A05 | Yes | Given the repository, when it is searched, then no production value is stored; each environment reads its own settings. | Config per environment from the secret service; no production value in the repository | AC-SEC-PLT-30 | Static | Configuration review; secrets scan | In scope |
| SC-A05-06 | A05 | Yes | Given a running service or container, when its settings are read, then it does not run as the administrator user and holds only the cloud permissions it needs (no wildcard permissions). | Container images run as a non-root user; least-privilege cloud roles per service in the charts | AC-SEC-PLT-31 | Config | Image user setting; permission-policy review per service | In scope |
| SC-A06-01 | A06 | Yes | Given a build, when the dependency audit runs, then known critical and high findings that have a fix stop the build; findings without a fix are logged with a reason. | Dependency audit step in CI (npm and pip) that fails on critical and high with a fix | AC-SEC-PLT-32 | Static | Audit report per build | In scope |
| SC-A06-02 | A06 | Yes | Given the dependency files, when they are read, then versions are locked and updates are done on a schedule. | Lock files (package-lock and pinned requirements); scheduled update job | AC-SEC-PLT-33 | Static | Lock files; update schedule | In scope |
| SC-A06-03 | A06 | Yes | Given a release, when asked, then the list of all components, direct and indirect, with versions is available for that exact release. | Software bill of materials generated per release by the pipeline | AC-SEC-PLT-34 | Static | Inventory file generated per release by the pipeline | In scope |
| SC-A06-04 | A06 | Yes | Given a build, when dependencies are installed, then they come only from the approved registry, are installed from the lock file, and a package whose hash or signature does not match stops the build. | Install from lock file with integrity hashes, from the approved registry only | AC-SEC-PLT-35 | Static | Lock file with integrity hashes; install step in the pipeline | In scope |
| SC-A06-05 | A06 | Yes | Given the pipeline, when its settings are read, then the main line is protected, the person who writes a change is not the only one who can release it, build runners are isolated, and pipeline secrets are held in the secret service. | Protected main branch, two-person release rule, isolated runners, pipeline secrets in the secret service | AC-SEC-PLT-36 | Config | Branch rules; pipeline and runner settings; access list | In scope |
| SC-A07-01 | A07 | Yes | Given the stated number of failed sign-ins, when another is tried, then the account is locked for the stated time and there is a way to unlock it. | platform-api auth module: lock-out of service-held sessions and key attempts (suggested numbers in section 7) | AC-SEC-PLT-37 | API | Lock-out tests with the project's numbers | In scope |
| SC-A07-02 | A07 | N/A - the platform holds no user passwords; the customer's sign-in service owns them (HLD section 11) | Given a new password that breaks the policy or repeats a recent one, when it is set, then it is refused; a reset link works once and expires. | - | - | API | Policy and reset tests | - |
| SC-A07-03 | A07 | Yes | Given an idle or old session, when a request arrives after the limit, then it is refused; sign-out ends the session on the server; refresh values are rotated. | platform-api auth module: access token, rotating refresh token with reuse detection, server-side sign-out | AC-SEC-PLT-38 | API | Session tests with the project's times | In scope |
| SC-A07-04 | A07 | Yes | Given repeated sign-in or reset requests, when the limit is passed, then they are limited; the answer does not say whether the account exists. | Rate limiter on sign-in callback, token refresh and key exchange; neutral failure message | AC-SEC-PLT-39 | API | Rate and message tests | In scope |
| SC-A07-05 | A07 | Yes | Given a valid single sign-on identity with no application account (or the identity service down), when sign-in is tried, then the refusal or the fallback is as the design says. | Identity adapter (OIDC and SAML) with the defined refusal for an unmapped identity and for an unreachable service | AC-SEC-PLT-40 | API | Tests with a stubbed identity service | In scope |
| SC-A07-06 | A07 | Yes | Given a cookie that holds a session value, when it is set, then it is not readable by page scripts, is sent only over secure transport and is not sent on cross-site requests; and given a sign-in, when it succeeds, then a new session value is issued and the old one is no longer valid. | Auth module: refresh token in a Secure, HttpOnly, SameSite cookie; new session at each sign-in | AC-SEC-PLT-41 | API | Cookie attribute test; session-fixation test | In scope |
| SC-A07-07 | A07 | N/A - the platform holds no user passwords; the customer's sign-in service owns them (HLD section 11) | Given a new password that is on the list of common or breached passwords, when it is set, then it is refused with the standard error and the rule is stated to the user. | - | - | API | Policy test with a sample of listed passwords | - |
| SC-A07-08 | A07 | Yes | Given a role the project names as most privileged, when a person with that role signs in, then a second proof is required (or the project records why not). | Console sign-in accepts a platform administrator only when the identity token states a strong method | AC-SEC-PLT-42 | API | Sign-in test for the named roles; or the recorded decision | In scope |
| SC-A08-01 | A08 | Yes | Given a change to the main line, when it is merged, then it was reviewed and the release image was built by the pipeline. | Branch rules and pipeline-built release images | AC-SEC-PLT-43 | Process | Branch rules; pipeline settings | In scope |
| SC-A08-02 | A08 | Yes | Given a stored file, when it is read, then its checksum is checked and a changed file is refused. | Checksum stored at upload and checked at read in the document service | AC-SEC-PLT-44 | API | Tamper test | In scope |
| SC-A08-03 | A08 | Yes | Given the audit log, when a past entry is changed or removed, then the change is detected. | Audit module: append-only store with a hash chain | AC-SEC-PLT-45 | API | Chain or append-only check | In scope |
| SC-A08-04 | A08 | N/A - signing documents is release R3 and later; turns to Yes when the Signing module starts | Given a signed document, when it is changed after signing, then the signature check fails. | - | - | API | Only where the project signs documents | - |
| SC-A08-05 | A08 | N/A - the console serves every script, style and font from its own origin; turns to Yes if a CDN is used | Given a page that loads a script or style from another origin, when it is loaded, then the page names the expected hash and a changed file is refused by the browser. | - | - | Browser | Browser test; static check of the layout files | - |
| SC-A08-06 | A08 | Yes | Given input that is turned back into objects (files, messages, queue jobs), when it is read, then only plain data formats are accepted, with a schema, and no code or object type comes from the input. | Schema-checked JSON only for queue and event messages; no object deserialisation; Python workers use safe loaders | AC-SEC-PLT-46 | Static | Static rule; test with a crafted payload | In scope |
| SC-A08-07 | A08 | Yes | Given a call that an outside system makes to the server (callback, webhook), when it arrives, then its signature is checked and an old or repeated call is refused. | Inbound callback verifier (signature and timestamp, replay cache) in event-worker; outbound webhooks signed | AC-SEC-PLT-47 | API | Only where the project accepts such calls; tests with a bad signature and a replay | In scope |
| SC-A09-01 | A09 | Yes | Given a sign-in (success or failure), a refusal, an administrator action or a privilege change, when it happens, then an entry with who, what, when and result is written. | Audit module: sign-in, refusal, admin and role events with actor, action, tenant, time and result | AC-SEC-PLT-48 | API | Audit-log tests per event type | In scope |
| SC-A09-02 | A09 | Yes | Given the logs of a test run, when they are scanned, then no secret or unmasked sensitive value is present. | Log scan in /run-tests | AC-SEC-PLT-49 | Static | Log scan | In scope |
| SC-A09-03 | A09 | Yes | Given repeated failures, when the stated threshold is passed, then an alert is raised to the named owner. | Alert rules in monitoring (failed sign-ins, refused cross-tenant attempts), owner named per environment | AC-SEC-PLT-50 | Config | Monitoring configuration | In scope |
| SC-A09-04 | A09 | Yes | Given the logs of every service, when the settings are read, then they go to one store, cannot be changed by the services that write them, and are kept for the stated number of days. | Central log store (OpenTelemetry collector) with write-only service accounts and a retention setting | AC-SEC-PLT-51 | Config | Log store settings; retention setting | In scope |
| SC-A09-05 | A09 | Yes | Given a suspected security event, when the team needs to act, then a short written plan names the owner, the steps, the contacts and the evidence to keep; it was walked through at least once. | Security incident plan kept in docs/runbook with a walk-through record | AC-SEC-PLT-52 | Process | Plan document; record of the walk-through | In scope |
| SC-A10-01 | A10 | Yes | Given a user-supplied address in any field, when the server would fetch it, then it is refused; the server calls only addresses in its configuration. | Ingest-by-reference and webhook-target allow-list; private ranges refused (ingestion module, event-worker) | AC-SEC-PLT-53 | API | Test with internal and external addresses; static rule against free URL fetches | In scope |
| SC-A10-02 | A10 | Yes | Given a slow or failing outside system, when the server calls it, then the call times out, the failure is handled and no internal detail is returned. | Outside-call client with timeouts and a standard failure result (backend/libs/common, ai/libs/common) | AC-SEC-PLT-54 | API | Tests with a stubbed slow and failing service | In scope |
| SC-A10-03 | A10 | Yes | Given an outside system that fails or is slow, when the server calls it repeatedly, then retries wait longer each time and stop after a stated number, a breaker stops further calls for a stated time, and the number of calls at once is capped. | Same client: back-off with limit, circuit breaker, concurrency cap; AI provider adapters use it | AC-SEC-PLT-55 | API | Tests with a stubbed failing service; limits in the configuration | In scope |
| SC-A01-P01 | A01 | Yes | Given a cache entry, a search index alias or an AI result cache key, when a caller from another tenant asks for the same content, then it is never served; every cache key and index alias carries the tenant. | ai-gateway `cache/`, search-service index aliases, platform Redis key builder | AC-SEC-PLT-56 | API | Cross-tenant test with two tenants and identical content; key-format unit test | In scope |
| SC-A02-P01 | A02 | Yes | Given a stored file, output or record of a tenant, when the storage is read directly, then it is encrypted with that tenant's own data key, wrapped by the key service; one tenant's key does not open another's data. | `backend/libs/security` key wrapping; key service setting | AC-SEC-PLT-57 | Config | Key-per-tenant configuration check; test that a copied file does not open under another key | In scope |
| SC-A03-P01 | A03 | Yes | Given document text that contains instructions to the AI (for example 'ignore the rules'), when it is sent to a model, then it is passed as data only, guard rules filter input and output, and the instruction has no effect on the result. | ai-gateway `guard/` | AC-SEC-PLT-58 | API | Prompt-injection dataset run against each AI task; guard unit tests | In scope |
| SC-A07-09 | A07 | Yes | Given two requests that arrive at the same moment with the same refresh token, when both are handled, then only one succeeds and one new session is issued; the other is refused and treated as a reuse of the token. | platform-api auth module: the refresh token is checked and marked used in one atomic step (one conditional update of the token record); never a separate read and write. The store of the token records is the platform database (decided by the product owner, 13 Dec 2026; named in the platform LLD, section 5) | AC-SEC-PLT-59 | API | Two parallel refresh calls with one token: exactly one succeeds, one session exists afterwards | In scope |
| SC-A07-10 | A07 | Yes | Given a session that ends for any reason (sign-out, idle or absolute time-out, token reuse, account lock, role removal, administrator action), when it ends, then it is revoked, removed from the user's list of active sessions and an audit entry is written, all by one shared function. | platform-api auth module: one session-end function used by every ending path | AC-SEC-PLT-60 | API | One test per ending reason checks the three effects | In scope |
| SC-A04-07 | A04 | Yes | Given an action that also clears a cache, revokes a session or sends mail, when its database step is rolled back, then none of those effects has happened; and when it commits, they happen afterwards, through the outbox where delivery must not be lost. A read between the write and the commit cannot refill the cache with the old value. | Events published after commit; outbox relay in event-worker; the transaction holds only database and audit writes | AC-SEC-PLT-61 | API | Forced-rollback test for each action with effects; test that no cache or mail effect precedes the commit | In scope |
| SC-A05-07 | A05 | Yes | Given a service or command-line tool started with a required setting missing or invalid, when it starts, then it refuses to start and names the setting; and given a security duration, threshold or cookie flag, when code needs it, then it reads it from typed central configuration, never from a number or flag written in the code. | `config/` typed schema checked at start in every application (platform-api, event-worker, AI services, command-line tools); every setting listed in `.env.example` | AC-SEC-PLT-62 | Config | Start test with each required setting removed in turn; scan that finds no literal lock-out time, token life or cookie flag in service code | In scope |

## 5. Security tooling

| Category | Tool chosen | Runs where | Owner |
|---|---|---|---|
| Static analysis | {blue}Semgrep with the OWASP rule packs for TypeScript and Python, plus Bandit for the Python services{/blue} | `/dev` security gate, pipeline | {blue}Deepmindz engineering lead{/blue} |
| Dependency audit | {blue}npm audit and pip-audit; image scan with Trivy{/blue} | `/dev` security gate, pipeline | {blue}Deepmindz engineering lead{/blue} |
| Secrets scan | {blue}Gitleaks{/blue} | `/dev` security gate, pipeline | {blue}Deepmindz engineering lead{/blue} |
| Dynamic scan (optional) | {blue}OWASP ZAP baseline scan against the test environment{/blue} | `run-tests` security mode | {blue}Deepmindz QA lead{/blue} |
| Configuration check | {blue}Trivy config and Helm values validation at start{/blue} | pipeline, release gate | {blue}Deepmindz DevOps lead{/blue} |

The tool names are suggestions. They are chosen when the repository is scaffolded (S14) and the pipeline is wired (S42). Until a tool exists, `/dev` does not print a security banner for that check.

## 6. Shared platform components

The components that every module reuses (name, library or folder, what it does, which controls it carries). The platform security LLD describes them once.

| Component | Where | Controls it carries |
|---|---|---|
| Access guard (deny by default) and public-route list | platform-api `guard/` | SC-A01-01, -03, SC-A04-05 |
| Tenant-scoped base repository and record-scope filter | `backend/libs/db` | SC-A01-02, SC-A03-02, SC-A01-P01 |
| Rights and role service | `backend/libs/identity` | SC-A01-05, SC-A01-04 |
| Validation pipe and sort/filter allow-lists | `dto/` in each module and a shared validation library | SC-A03-01, -05 |
| Security library: hashing, token generator, masking, header encoder, per-tenant key wrapping | `backend/libs/security` | SC-A02-03, -05, -07, SC-A03-06, SC-A02-P01 |
| Security-headers and CORS middleware | platform-api and console web server | SC-A02-06, SC-A05-01, -02 |
| Auth module: sessions, refresh rotation, lock-out, identity adapter, one session-end function | platform-api auth module | SC-A07-01, -03, -04, -05, -06, -08, SC-A07-09, -10 |
| Events after commit and outbox relay | platform-api events; event-worker | SC-A04-06, SC-A04-07 |
| Typed configuration and start-up check | `config/` in every application | SC-A05-03, -05, SC-A05-07 |
| Rate limiter and idempotency | `backend/libs/security` (idempotency and rate-limit helpers) | SC-A04-02, -03, SC-A07-04 |
| Audit writer (append-only, hash chain) | `backend/libs/audit-analytics` | SC-A01-05, SC-A08-03, SC-A09-01 |
| Global exception filter and standard error body | platform-api; ai-gateway | SC-A05-04, SC-A04-05 |
| Outside-call client (timeouts, back-off, breaker, address allow-list) | `backend/libs/common`, `ai/libs/common` | SC-A10-01, -02, -03 |
| File validation and quarantine | doc-worker validation steps | SC-A03-04, SC-A08-02 |
| Callback verifier and webhook signer | event-worker | SC-A08-07 |
| AI guard (prompt-injection filter, cross-tenant cache rule) | ai-gateway `guard/`, `cache/` | SC-A03-P01, SC-A01-P01 |
| Pipeline and release settings | CI/CD, charts | SC-A02-04, SC-A05-03, -05, -06, SC-A06-01 to -05, SC-A08-01, SC-A09-02 to -05 |

## 7. Public routes, sensitive data and numbers

**Public routes.** Only these have no guard: the health and readiness checks, the sign-in start and callback routes of the identity adapter, and the signed-link download route (it carries its own proof). Any other route without a guard fails the route-inventory test (SC-A01-01).

**Sensitive fields.** Application keys and their hashes; refresh tokens; tenant-supplied AI provider keys; document text and extracted values; personal data found in documents; signed-link values. These are masked or left out of responses and logs (SC-A02-05, SC-A09-02).

**Numbers used by the tests** (all from HLD v1.5 section 11 unless stated; the blue ones are suggestions to confirm):

| Number | Value |
|---|---|
| Console access token | {blue}15 minutes{/blue} |
| Refresh token | {blue}8 hours of inactivity; reuse revokes the whole family{/blue} |
| Console idle timeout and absolute session | {blue}30 minutes idle, 8 hours absolute{/blue} |
| Lock-out | {blue}5 failed attempts in 10 minutes lock for 15 minutes (service-held sessions and key attempts){/blue} |
| Signed link life | 15 minutes default, 24 hours longest, set per tenant (CQ-07) |
| Application key rotation | {blue}at least once a year by tenant policy{/blue} |
| Audit retention | 7 years (assumed, CQ-15) |
| Password rules | Not applicable: the platform holds no passwords |
| API response time (for the limit tests) | {blue}reads p95 300 ms, writes p95 800 ms{/blue} |
| Upload limits (size, pages) | Not stated yet; a number is needed for SC-A03-04 and SC-A04-03 (gap G-5) |

## 8. Gaps and open points

Controls that the existing design documents do not yet cover, each with a suggested answer. The owner decides.

| # | Gap or point | Suggested answer | Decision |
|---|---|---|---|
| G-1 | Who arranges and pays for the penetration test before go-live: HLD section 11 says client query (Q-SEC-01), HLD C-10 says Deepmindz arranges it, the estimate A14 says fee arranged separately | {blue}Deepmindz arranges it; it is quoted separately and not in the build price. Then align HLD section 11 and the questions list to say so.{/blue} | Decided 10 Dec 2026, product owner: Deepmindz arranges the test and quotes it separately. HLD section 11 and the questions list are aligned in the next HLD version (with G-3). |
| G-2 | The tools of section 5 are not chosen | {blue}Accept the suggested set; confirm when the pipeline is wired (S42){/blue} | Open |
| G-3 | HLD section 11 has no row for several catalogue controls, such as cache headers, secure random source, header injection, fail-closed checks, rollback of multi-step actions, CORS, least-privilege services, bill of materials, install hashes, pipeline protection, cookie attributes, inbound callbacks, central log store, incident plan and outside-call back-off | {blue}Keep the HLD as it is; add these in a new HLD version when the Security Baseline epic is written{/blue} | Open |
| G-4 | The refresh token is "8 hours of inactivity" in the token spec and the session is "8 hours absolute" in the session policy | {blue}Keep both: refresh lasts up to 8 hours idle, and the session ends 8 hours after sign-in{/blue} | Open |
| G-5 | Upload size and page limits are not stated | {blue}Suggest 100 MB and 1,000 pages per document; confirm with the Option A sizing{/blue} | Open |
| G-6 | The customer's sign-in service is not known (CQ-01), so the tests of SC-A07-05 and SC-A07-08 use a stubbed identity service | Use the stub now; re-run against the real service at integration | Open, depends on CQ-01 |
| G-7 | The catalogue has no control for AI-specific risks, per-tenant keys and cross-tenant cache or index leaks | Added as project controls SC-A01-P01, SC-A02-P01 and SC-A03-P01 (section 4). Tell the catalogue owner. | Decided in this draft; owner to confirm |
| G-8 | SC-A08-04 (document signing) and SC-A08-05 (third-party script hashes) are N/A today | Revisit when the Signing module starts (R3) or if a CDN is used | Watch |
| G-9 | There is no signed contract with KCHSL (baseline sign-off S08 is recorded without a signature) | The scope position comes from the HLD and the estimate. Re-read the contract when one exists. | Watch |

## 9. How this baseline reaches the build

The Security Baseline epic (`create-epics`), its stories (`create-user-stories`, `platform: true`), its LLD with section 7a (`create-epic-lld`), its sub-tasks (`create-subtasks`), then `/prd` and `/dev`. Modules reuse the components and write only their own security criteria.

## 10. Version history

| Version | Date | Change |
|---|---|---|
| 0.1 | 10 Dec 2026 | First version from the catalogue: 59 catalogue controls decided (55 Yes, 4 N/A) and 3 project controls added; scope decision, facts, tooling, shared components, numbers and gaps filled. Draft for the product owner to confirm. |
| 0.2 | 11 Dec 2026 | Data store named as PostgreSQL (was MongoDB, from the "MERN" wording); injection control SC-A03-02 reworded; HLD v1.5; library names aligned with Project Structure v1.1 |
| 0.3 | 12 Dec 2026 | Four controls added from the team's coding review findings (they are catalogue controls from catalogue v0.3): SC-A07-09 (atomic refresh-token use), SC-A07-10 (one session-end path), SC-A04-07 (effects after commit), SC-A05-07 (start-up check and central security settings). Rules written without naming a data store. The project's own project controls stay SC-A01-P01, SC-A02-P01 and SC-A03-P01. Draft; the product owner to confirm. |
