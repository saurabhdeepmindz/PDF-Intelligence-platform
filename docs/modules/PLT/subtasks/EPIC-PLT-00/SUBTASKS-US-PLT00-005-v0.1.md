# Sub-tasks - US-PLT00-005 Baseline controls: Configuration, delivery and outside calls

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Text in blue is suggested and needs confirmation.

## 1. Purpose and status

Each card below is one piece of work a developer can pick up: it names the file, class and method, what to do, what it needs, the test written first and when it is done. The IDs were reserved by the LLD and are not changed here.

| Item | Value |
|---|---|
| Story | US-PLT00-005 - Baseline controls: Configuration, delivery and outside calls (Backend) |
| Epic | EPIC-PLT-00 Security Baseline |
| Built from | Story set v0.1, LLD EPIC-PLT-00 v0.1 section 6.5, API contract draft v1.0.0-draft.1 |
| Sub-task cards | 5 (ST-PLT00-005-BE-03, ST-PLT00-005-BE-04, ST-PLT00-005-BE-05, ST-PLT00-005-BE-06, ST-PLT00-005-BE-07) |
| Contracts | owns none; uses none |
| Pseudo-code | Written in LLD Pass 2 (11 Dec 2026): `lld/EPIC-PLT-00/pseudo-code/`; each card names its file. |
| Version | 0.1 |

## 2. Acceptance criteria and tests

Security criteria have one security test (S) each; the other criteria have the pair for the story type. Test IDs follow the story page.

| Criterion | Meaning | Jest case | pytest case | Made to pass by |
|---|---|---|---|---|
| PLT00-005-A01 | AC-SEC-PLT-26: Given any response, when its headers are read, then the project's header set is present (content policy, no content-type guessing, frame protection, ... | TC-PLT00-005-S01 (security suite) | - | ST-PLT00-005-BE-03 |
| PLT00-005-A02 | AC-SEC-PLT-27: Given a request from an origin that is not on the allow-list, when it is made, then it is refused. | TC-PLT00-005-S02 (security suite) | - | ST-PLT00-005-BE-03 |
| PLT00-005-A03 | AC-SEC-PLT-28: Given the production configuration, when it is inspected, then there are no default credentials and no debug or documentation endpoints. | TC-PLT00-005-S03 (security suite) | - | ST-PLT00-005-BE-03 |
| PLT00-005-A04 | AC-SEC-PLT-29: Given any failure, when the server answers, then the body is the standard failure body without stack, query, path or library names. | TC-PLT00-005-S04 (security suite) | - | ST-PLT00-005-BE-03 |
| PLT00-005-A05 | AC-SEC-PLT-30: Given the repository, when it is searched, then no production value is stored; each environment reads its own settings. | TC-PLT00-005-S05 (security suite) | - | ST-PLT00-005-BE-03 |
| PLT00-005-A06 | AC-SEC-PLT-31: Given a running service or container, when its settings are read, then it does not run as the administrator user and holds only the cloud permissions ... | TC-PLT00-005-S06 (security suite) | - | ST-PLT00-005-BE-03 |
| PLT00-005-A07 | AC-SEC-PLT-32: Given a build, when the dependency audit runs, then known critical and high findings that have a fix stop the build; findings without a fix are ... | TC-PLT00-005-S07 (security suite) | - | ST-PLT00-005-BE-04 |
| PLT00-005-A08 | AC-SEC-PLT-33: Given the dependency files, when they are read, then versions are locked and updates are done on a schedule. | TC-PLT00-005-S08 (security suite) | - | ST-PLT00-005-BE-04 |
| PLT00-005-A09 | AC-SEC-PLT-34: Given a release, when asked, then the list of all components, direct and indirect, with versions is available for that exact release. | TC-PLT00-005-S09 (security suite) | - | ST-PLT00-005-BE-04 |
| PLT00-005-A10 | AC-SEC-PLT-35: Given a build, when dependencies are installed, then they come only from the approved registry, are installed from the lock file, and a package whose ... | TC-PLT00-005-S10 (security suite) | - | ST-PLT00-005-BE-04 |
| PLT00-005-A11 | AC-SEC-PLT-36: Given the pipeline, when its settings are read, then the main line is protected, the person who writes a change is not the only one who can release ... | TC-PLT00-005-S11 (security suite) | - | ST-PLT00-005-BE-04 |
| PLT00-005-A12 | AC-SEC-PLT-43: Given a change to the main line, when it is merged, then it was reviewed and the release image was built by the pipeline. | TC-PLT00-005-S12 (security suite) | - | ST-PLT00-005-BE-05 |
| PLT00-005-A13 | AC-SEC-PLT-44: Given a stored file, when it is read, then its checksum is checked and a changed file is refused. | TC-PLT00-005-S13 (security suite) | - | ST-PLT00-005-BE-05 |
| PLT00-005-A14 | AC-SEC-PLT-45: Given the audit log, when a past entry is changed or removed, then the change is detected. | TC-PLT00-005-S14 (security suite) | - | ST-PLT00-005-BE-05 |
| PLT00-005-A15 | AC-SEC-PLT-46: Given input that is turned back into objects (files, messages, queue jobs), when it is read, then only plain data formats are accepted, with a ... | TC-PLT00-005-S15 (security suite) | - | ST-PLT00-005-BE-05 |
| PLT00-005-A16 | AC-SEC-PLT-47: Given a call that an outside system makes to the server (callback, webhook), when it arrives, then its signature is checked and an old or repeated ... | TC-PLT00-005-S16 (security suite) | - | ST-PLT00-005-BE-05 |
| PLT00-005-A17 | AC-SEC-PLT-53: Given a user-supplied address in any field, when the server would fetch it, then it is refused; the server calls only addresses in its configuration. | TC-PLT00-005-S17 (security suite) | - | ST-PLT00-005-BE-06 |
| PLT00-005-A18 | AC-SEC-PLT-54: Given a slow or failing outside system, when the server calls it, then the call times out, the failure is handled and no internal detail is returned. | TC-PLT00-005-S18 (security suite) | - | ST-PLT00-005-BE-06 |
| PLT00-005-A19 | AC-SEC-PLT-55: Given an outside system that fails or is slow, when the server calls it repeatedly, then retries wait longer each time and stop after a stated ... | TC-PLT00-005-S19 (security suite) | - | ST-PLT00-005-BE-06 |
| PLT00-005-A20 | AC-SEC-PLT-62: Given a service or command-line tool started with a required setting missing or invalid, when it starts, then it refuses to start and names the setting; and given a security duration, threshold or cookie flag, when code needs it, then it reads it from typed central configuration, never from a number or flag written in the code. | TC-PLT00-005-S20 (security suite) | - | ST-PLT00-005-BE-07 |

## 3. What must exist first

Nothing: this epic is the foundation. Its cards build the shared security classes that every other epic reuses.


## 4. Work order (test first)

| Order | Sub-task | Tests to write first | Then write |
|---|---|---|---|
| 1 | ST-PLT00-005-BE-07 | TC-PLT00-005-S20 | `StartupConfigCheck`: check() - Refuse to start when a required setting is missing or invalid and name it; hand out security durations and cookie flags only from configuration |
| 2 | ST-PLT00-005-BE-03 | TC-PLT00-005-S01, TC-PLT00-005-S02, TC-PLT00-005-S03, TC-PLT00-005-S04 | `SecurityHeaders`: apply() - Set the project's response headers |
| 3 | ST-PLT00-005-BE-04 | TC-PLT00-005-S07, TC-PLT00-005-S08, TC-PLT00-005-S09, TC-PLT00-005-S10 | `DependencyScan`: run() - Scan libraries and images for known weaknesses before a release |
| 4 | ST-PLT00-005-BE-05 | TC-PLT00-005-S12, TC-PLT00-005-S13, TC-PLT00-005-S14, TC-PLT00-005-S15 | `FileInspector`: inspect() - Check a file by content, size and type |
| 5 | ST-PLT00-005-BE-06 | TC-PLT00-005-S17, TC-PLT00-005-S18, TC-PLT00-005-S19 | `OutboundClient`: call() - Call an outside address with a timeout, an allow-list and no ... |

The last card, ST-PLT00-005-BE-06, also closes the story's tests: it holds the story's test files and the final run of all cases in section 2. The LLD reserves no separate test-pack ID; see section 8.

## 5. The sub-tasks

### ST-PLT00-005-BE-03 - SecurityHeaders (platform)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | backend/apps/platform-api/src/interceptors/security-headers.interceptor.ts |
| Classes and methods | `SecurityHeaders`: apply() - Set the project's response headers |
| What to do | Build the shared class as described in the LLD slice; reach it only through the library door. |
| OWASP | A05 · AC-SEC-PLT-26 · Given any response, when its headers are read, then the project's header set is present (content policy, no ...; A05 · AC-SEC-PLT-27 · Given a request from an origin that is not on the allow-list, when it is made, then it is refused.; A05 · AC-SEC-PLT-28 · Given the production configuration, when it is inspected, then there are no default credentials and no debug ...; A05 · AC-SEC-PLT-29 · Given any failure, when the server answers, then the body is the standard failure body without stack, query, ...; A05 · AC-SEC-PLT-30 · Given the repository, when it is searched, then no production value is stored; each environment reads its own ...; A05 · AC-SEC-PLT-31 · Given a running service or container, when its settings are read, then it does not run as the administrator ... |
| Depends on | none inside this story |
| Test first | TC-PLT00-005-S01, TC-PLT00-005-S02, TC-PLT00-005-S03, TC-PLT00-005-S04, TC-PLT00-005-S05, TC-PLT00-005-S06 (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-PLT-00/pseudo-code/backend/apps/platform-api/src/interceptors/security-headers.interceptor.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: not applicable (no write); Date rule: any date comparison uses the shared day helper; test with the clock at 23:00 local time; Branch table: not applicable (not a shared client, guard or interceptor); Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | TC-PLT00-005-S01, TC-PLT00-005-S02, TC-PLT00-005-S03, TC-PLT00-005-S04, TC-PLT00-005-S05, TC-PLT00-005-S06 pass; the class is under its size limits; the trace tags name story US-PLT00-005 and the contracts; the security test TC-PLT00-005-S01 of AC-SEC-PLT-26 passes and `@owasp A05 AC-SEC-PLT-26` is in the class block of the pseudo-code; the security test TC-PLT00-005-S02 of AC-SEC-PLT-27 passes and `@owasp A05 AC-SEC-PLT-27` is in the class block of the pseudo-code; the security test TC-PLT00-005-S03 of AC-SEC-PLT-28 passes and `@owasp A05 AC-SEC-PLT-28` is in the class block of the pseudo-code; the security test TC-PLT00-005-S04 of AC-SEC-PLT-29 passes and `@owasp A05 AC-SEC-PLT-29` is in the class block of the pseudo-code; the security test TC-PLT00-005-S05 of AC-SEC-PLT-30 passes and `@owasp A05 AC-SEC-PLT-30` is in the class block of the pseudo-code; the security test TC-PLT00-005-S06 of AC-SEC-PLT-31 passes and `@owasp A05 AC-SEC-PLT-31` is in the class block of the pseudo-code |

### ST-PLT00-005-BE-04 - DependencyScan (platform)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | scripts/dependency_scan.py |
| Classes and methods | `DependencyScan`: run() - Scan libraries and images for known weaknesses before a release |
| What to do | Build the shared class as described in the LLD slice; reach it only through the library door. |
| OWASP | A06 · AC-SEC-PLT-32 · Given a build, when the dependency audit runs, then known critical and high findings that have a fix stop the ...; A06 · AC-SEC-PLT-33 · Given the dependency files, when they are read, then versions are locked and updates are done on a schedule.; A06 · AC-SEC-PLT-34 · Given a release, when asked, then the list of all components, direct and indirect, with versions is available ...; A06 · AC-SEC-PLT-35 · Given a build, when dependencies are installed, then they come only from the approved registry, are installed ...; A06 · AC-SEC-PLT-36 · Given the pipeline, when its settings are read, then the main line is protected, the person who writes a ... |
| Depends on | none inside this story |
| Test first | TC-PLT00-005-S07, TC-PLT00-005-S08, TC-PLT00-005-S09, TC-PLT00-005-S10, TC-PLT00-005-S11 (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-PLT-00/pseudo-code/scripts/dependency_scan.py` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: not applicable (no write); Date rule: any date comparison uses the shared day helper; test with the clock at 23:00 local time; Branch table: not applicable (not a shared client, guard or interceptor); Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | TC-PLT00-005-S07, TC-PLT00-005-S08, TC-PLT00-005-S09, TC-PLT00-005-S10, TC-PLT00-005-S11 pass; the class is under its size limits; the trace tags name story US-PLT00-005 and the contracts; the security test TC-PLT00-005-S07 of AC-SEC-PLT-32 passes and `@owasp A06 AC-SEC-PLT-32` is in the class block of the pseudo-code; the security test TC-PLT00-005-S08 of AC-SEC-PLT-33 passes and `@owasp A06 AC-SEC-PLT-33` is in the class block of the pseudo-code; the security test TC-PLT00-005-S09 of AC-SEC-PLT-34 passes and `@owasp A06 AC-SEC-PLT-34` is in the class block of the pseudo-code; the security test TC-PLT00-005-S10 of AC-SEC-PLT-35 passes and `@owasp A06 AC-SEC-PLT-35` is in the class block of the pseudo-code; the security test TC-PLT00-005-S11 of AC-SEC-PLT-36 passes and `@owasp A06 AC-SEC-PLT-36` is in the class block of the pseudo-code |

### ST-PLT00-005-BE-05 - FileInspector (platform)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | backend/libs/security/src/file-inspector.ts |
| Classes and methods | `FileInspector`: inspect() - Check a file by content, size and type |
| What to do | Build the shared class as described in the LLD slice; reach it only through the library door. |
| OWASP | A08 · AC-SEC-PLT-43 · Given a change to the main line, when it is merged, then it was reviewed and the release image was built by ...; A08 · AC-SEC-PLT-44 · Given a stored file, when it is read, then its checksum is checked and a changed file is refused.; A08 · AC-SEC-PLT-45 · Given the audit log, when a past entry is changed or removed, then the change is detected.; A08 · AC-SEC-PLT-46 · Given input that is turned back into objects (files, messages, queue jobs), when it is read, then only plain ...; A08 · AC-SEC-PLT-47 · Given a call that an outside system makes to the server (callback, webhook), when it arrives, then its ... |
| Depends on | none inside this story |
| Test first | TC-PLT00-005-S12, TC-PLT00-005-S13, TC-PLT00-005-S14, TC-PLT00-005-S15, TC-PLT00-005-S16 (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-PLT-00/pseudo-code/backend/libs/security/src/file-inspector.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: not applicable (no write); Date rule: any date comparison uses the shared day helper; test with the clock at 23:00 local time; Branch table: not applicable (not a shared client, guard or interceptor); Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | TC-PLT00-005-S12, TC-PLT00-005-S13, TC-PLT00-005-S14, TC-PLT00-005-S15, TC-PLT00-005-S16 pass; the class is under its size limits; the trace tags name story US-PLT00-005 and the contracts; the security test TC-PLT00-005-S12 of AC-SEC-PLT-43 passes and `@owasp A08 AC-SEC-PLT-43` is in the class block of the pseudo-code; the security test TC-PLT00-005-S13 of AC-SEC-PLT-44 passes and `@owasp A08 AC-SEC-PLT-44` is in the class block of the pseudo-code; the security test TC-PLT00-005-S14 of AC-SEC-PLT-45 passes and `@owasp A08 AC-SEC-PLT-45` is in the class block of the pseudo-code; the security test TC-PLT00-005-S15 of AC-SEC-PLT-46 passes and `@owasp A08 AC-SEC-PLT-46` is in the class block of the pseudo-code; the security test TC-PLT00-005-S16 of AC-SEC-PLT-47 passes and `@owasp A08 AC-SEC-PLT-47` is in the class block of the pseudo-code |

### ST-PLT00-005-BE-06 - OutboundClient (platform)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | backend/libs/security/src/outbound-client.ts |
| Classes and methods | `OutboundClient`: call() - Call an outside address with a timeout, an allow-list and no internal detail in errors |
| What to do | Build the shared class as described in the LLD slice; reach it only through the library door. |
| OWASP | A10 · AC-SEC-PLT-53 · Given a user-supplied address in any field, when the server would fetch it, then it is refused; the server ...; A10 · AC-SEC-PLT-54 · Given a slow or failing outside system, when the server calls it, then the call times out, the failure is ...; A10 · AC-SEC-PLT-55 · Given an outside system that fails or is slow, when the server calls it repeatedly, then retries wait longer ... |
| Depends on | none inside this story |
| Test first | TC-PLT00-005-S17, TC-PLT00-005-S18, TC-PLT00-005-S19 (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-PLT-00/pseudo-code/backend/libs/security/src/outbound-client.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: not applicable (no write); Date rule: any date comparison uses the shared day helper; test with the clock at 23:00 local time; Branch table: not applicable (not a shared client, guard or interceptor); Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | TC-PLT00-005-S17, TC-PLT00-005-S18, TC-PLT00-005-S19 pass; the class is under its size limits; the trace tags name story US-PLT00-005 and the contracts; the security test TC-PLT00-005-S17 of AC-SEC-PLT-53 passes and `@owasp A10 AC-SEC-PLT-53` is in the class block of the pseudo-code; the security test TC-PLT00-005-S18 of AC-SEC-PLT-54 passes and `@owasp A10 AC-SEC-PLT-54` is in the class block of the pseudo-code; the security test TC-PLT00-005-S19 of AC-SEC-PLT-55 passes and `@owasp A10 AC-SEC-PLT-55` is in the class block of the pseudo-code |

### ST-PLT00-005-BE-07 - StartupConfigCheck (platform)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | backend/libs/common/src/startup-config-check.ts |
| Classes and methods | `StartupConfigCheck`: check() - Refuse to start when a required setting is missing or invalid and name it; hand out security durations and cookie flags only from configuration |
| What to do | Write the use cases: check: Refuse to start when a required setting is missing or invalid and name it; hand out security durations and cookie flags only from configuration (criteria AC-SEC-PLT-62). Keep each method under 30 lines and the class under 250. |
| OWASP | A05 · AC-SEC-PLT-62 · Given a service or command-line tool started with a required setting missing or invalid, when it sta... |
| Depends on | none (leaf component) |
| Test first | TC-PLT00-005-S20 (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-PLT-00/pseudo-code/backend/libs/common/src/startup-config-check.ts` (status pseudo, written in LLD Pass 2, added 12 Dec 2026). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: not applicable (no write); Late call: not applicable (runs at start); Date rule: not applicable (no date comparison in the story rules); Branch table: not applicable (not a shared client, guard or interceptor); Credential question: not applicable (not a screen) |
| Done when | TC-PLT00-005-S20 pass; the class is under its size limits; the trace tags name story US-PLT00-005 and the contracts; the security test TC-PLT00-005-S20 of AC-SEC-PLT-62 passes and `@owasp A05 AC-SEC-PLT-62` is in the class block of the pseudo-code |

## 6. Trace of the story's sub-tasks

| Epic criterion | Test cases | Sub-task | File | LLD section |
|---|---|---|---|---|
| AC-SEC-PLT-26 | TC-PLT00-005-S01 | ST-PLT00-005-BE-03 | backend/apps/platform-api/src/interceptors/security-headers.interceptor.ts | LLD EPIC-PLT-00 section 6.5 |
| AC-SEC-PLT-27 | TC-PLT00-005-S02 | ST-PLT00-005-BE-03 | backend/apps/platform-api/src/interceptors/security-headers.interceptor.ts | LLD EPIC-PLT-00 section 6.5 |
| AC-SEC-PLT-28 | TC-PLT00-005-S03 | ST-PLT00-005-BE-03 | backend/apps/platform-api/src/interceptors/security-headers.interceptor.ts | LLD EPIC-PLT-00 section 6.5 |
| AC-SEC-PLT-29 | TC-PLT00-005-S04 | ST-PLT00-005-BE-03 | backend/apps/platform-api/src/interceptors/security-headers.interceptor.ts | LLD EPIC-PLT-00 section 6.5 |
| AC-SEC-PLT-30 | TC-PLT00-005-S05 | ST-PLT00-005-BE-03 | backend/apps/platform-api/src/interceptors/security-headers.interceptor.ts | LLD EPIC-PLT-00 section 6.5 |
| AC-SEC-PLT-31 | TC-PLT00-005-S06 | ST-PLT00-005-BE-03 | backend/apps/platform-api/src/interceptors/security-headers.interceptor.ts | LLD EPIC-PLT-00 section 6.5 |
| AC-SEC-PLT-32 | TC-PLT00-005-S07 | ST-PLT00-005-BE-04 | scripts/dependency_scan.py | LLD EPIC-PLT-00 section 6.5 |
| AC-SEC-PLT-33 | TC-PLT00-005-S08 | ST-PLT00-005-BE-04 | scripts/dependency_scan.py | LLD EPIC-PLT-00 section 6.5 |
| AC-SEC-PLT-34 | TC-PLT00-005-S09 | ST-PLT00-005-BE-04 | scripts/dependency_scan.py | LLD EPIC-PLT-00 section 6.5 |
| AC-SEC-PLT-35 | TC-PLT00-005-S10 | ST-PLT00-005-BE-04 | scripts/dependency_scan.py | LLD EPIC-PLT-00 section 6.5 |
| AC-SEC-PLT-36 | TC-PLT00-005-S11 | ST-PLT00-005-BE-04 | scripts/dependency_scan.py | LLD EPIC-PLT-00 section 6.5 |
| AC-SEC-PLT-43 | TC-PLT00-005-S12 | ST-PLT00-005-BE-05 | backend/libs/security/src/file-inspector.ts | LLD EPIC-PLT-00 section 6.5 |
| AC-SEC-PLT-44 | TC-PLT00-005-S13 | ST-PLT00-005-BE-05 | backend/libs/security/src/file-inspector.ts | LLD EPIC-PLT-00 section 6.5 |
| AC-SEC-PLT-45 | TC-PLT00-005-S14 | ST-PLT00-005-BE-05 | backend/libs/security/src/file-inspector.ts | LLD EPIC-PLT-00 section 6.5 |
| AC-SEC-PLT-46 | TC-PLT00-005-S15 | ST-PLT00-005-BE-05 | backend/libs/security/src/file-inspector.ts | LLD EPIC-PLT-00 section 6.5 |
| AC-SEC-PLT-47 | TC-PLT00-005-S16 | ST-PLT00-005-BE-05 | backend/libs/security/src/file-inspector.ts | LLD EPIC-PLT-00 section 6.5 |
| AC-SEC-PLT-53 | TC-PLT00-005-S17 | ST-PLT00-005-BE-06 | backend/libs/security/src/outbound-client.ts | LLD EPIC-PLT-00 section 6.5 |
| AC-SEC-PLT-54 | TC-PLT00-005-S18 | ST-PLT00-005-BE-06 | backend/libs/security/src/outbound-client.ts | LLD EPIC-PLT-00 section 6.5 |
| AC-SEC-PLT-55 | TC-PLT00-005-S19 | ST-PLT00-005-BE-06 | backend/libs/security/src/outbound-client.ts | LLD EPIC-PLT-00 section 6.5 |
| AC-SEC-PLT-62 | TC-PLT00-005-S20 | ST-PLT00-005-BE-07 | backend/libs/common/src/startup-config-check.ts | LLD EPIC-PLT-00 section 6.5 |

## 7. Rules for the developer

1. Start from the copied pseudo-code when it exists; until then start from the LLD file table.
2. Write the test first, from the criterion; watch it fail; then write the code.
3. When the code differs from the LLD, update the LLD in the same piece of work and raise its version.
4. Status values of a class: `pseudo`, `elaborated`, `built`. A class that carries a security control is not `built` until its security test passes.
5. No secrets, keys, passwords or personal data in logs, tests or screenshots; use the synthetic test data of the project.
6. Keep to the class limits (250 lines a class, 30 lines a method) and call shared classes through their library door.

## 8. Open points

| Where | Point | Suggested answer | Decision made |
|---|---|---|---|
| Test-pack card | The LLD reserves no separate test-pack sub-task for this story. Suggested: the last card above closes the tests; add a `-TS` card in LLD v0.2 if the team prefers a separate one. | {blue}Last card closes the tests{/blue} | Open |
| Pseudo-code | Resolved 11 Dec 2026: the pseudo-code is written (LLD Pass 2); cards name their files. | Bodies are TODO steps; `/prd` elaborates them | Closed |

## 9. Version history

| Version | Date | Change |
|---|---|---|
| 0.1 | 11 Dec 2026 | First draft generated from the story, the LLD slice and the control table; for review |
| 0.1 | 12 Dec 2026 | Baseline v0.3 delta (no version change): ST-PLT00-005-BE-07 added for AC-SEC-PLT-62 |
