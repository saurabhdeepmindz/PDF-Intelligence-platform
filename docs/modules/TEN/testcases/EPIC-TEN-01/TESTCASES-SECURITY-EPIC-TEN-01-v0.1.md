# Security test cases - EPIC-TEN-01 EPIC-TEN-01

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. The codes A01 to A10 are an internal tag of the secure coding baseline; they are not a claim of compliance or certification. Text in blue is suggested and needs confirmation.

## 1. Purpose and source

Specifies every security case (letter S) of this epic. Source: the control table of the epic's low-level design (section 7a), the security criteria of the stories, and the S cases already listed in the core test-case document and its trace. One case per applicable control. A control that needs the real environment (front-door headers, certificates, container user, dependency and image scans) is tested there; elsewhere it is a named skip with an owner. A failed security case is a defect with the severity of the defect policy; S1 and S2 stop a release.

Coverage: 43 control cases for 10 stories; core S cases without a row here: 0.

## 2. Control cases

| Case | Story | Code | Control (class.method) | Criterion | Actor and set-up | Abuse step | Expected | Where tested | Sub-task |
|---|---|---|---|---|---|---|---|---|---|
| TC-TEN01-001-S01 | US-TEN01-001 | A01 | AccessGuard.canActivate | shared control: AC-SEC-PADM-02-01 | a signed-in user whose role is not in the access list of this screen (Platform administrator (Full)) | they open the screen or call the same operation of the API | the server refuses with the standard error, shows no data, and writes a security-log entry. | API test (pytest or Jest) against the contract | built in ST-ADM01-005-BE-01 |
| TC-TEN01-001-S02 | US-TEN01-001 | A01 | TenantScopeFilter.apply | shared control: AC-SEC-PADM-02-02 | a user of one tenant | they change an identifier in the address or the request to one that belongs to another tenant | the record is not returned or changed. | API test (pytest or Jest) against the contract | built in ST-ADM01-005-BE-01 |
| TC-TEN01-002-S01 | US-TEN01-002 | A01 | AccessGuard.canActivate | shared control: AC-SEC-PADM-02-01 | a signed-in user whose role is not in the access list of this screen (Platform administrator (Full)) | they open the screen or call the same operation of the API | the server refuses with the standard error, shows no data, and writes a security-log entry. | API test (pytest or Jest) against the contract | built in ST-ADM01-005-BE-01 |
| TC-TEN01-002-S02 | US-TEN01-002 | A01 | TenantScopeFilter.apply | shared control: AC-SEC-PADM-02-02 | a user of one tenant | they change an identifier in the address or the request to one that belongs to another tenant | the record is not returned or changed. | API test (pytest or Jest) against the contract | built in ST-ADM01-005-BE-01 |
| TC-TEN01-003-S01 | US-TEN01-003 | A01 | AccessGuard.canActivate | shared control: AC-SEC-PADM-02-01 | a signed-in user whose role is not in the access list of this screen (Platform administrator (Full)) | they open the screen or call the same operation of the API | the server refuses with the standard error, shows no data, and writes a security-log entry. | API test (pytest or Jest) against the contract | built in ST-ADM01-005-BE-01 |
| TC-TEN01-003-S02 | US-TEN01-003 | A01 | TenantScopeFilter.apply | shared control: AC-SEC-PADM-02-02 | a user of one tenant | they change an identifier in the address or the request to one that belongs to another tenant | the record is not returned or changed. | API test (pytest or Jest) against the contract | built in ST-ADM01-005-BE-01 |
| TC-TEN01-003-S03 | US-TEN01-003 | A02 | IsolationKeysAndRegionPage.maskSecret | AC-SEC-PADM-06-06 | a key, secret, token or password on this screen | it is shown, listed, logged or exported | only a masked form appears; a new secret is shown once, at creation, and never again. | Playwright on the screen | ST-TEN01-003-FE-01 |
| TC-TEN01-004-S01 | US-TEN01-004 | A01 | AccessGuard.canActivate | AC-SEC-PADM-04-01 | a signed-in user whose role is not in the access list of this screen (Platform administrator (Full)) | they open the screen or call the same operation of the API | the server refuses with the standard error, shows no data, and writes a security-log entry. | API test (pytest or Jest) against the contract | ST-TEN01-004-BE-01 |
| TC-TEN01-004-S02 | US-TEN01-004 | A01 | TenantScopeFilter.apply | AC-SEC-PADM-04-02 | a user of one tenant | they change an identifier in the address or the request to one that belongs to another tenant | the record is not returned or changed. | API test (pytest or Jest) against the contract | ST-TEN01-004-BE-01 |
| TC-TEN01-004-S03 | US-TEN01-004 | A03 | RequestValidator.validate | AC-SEC-PADM-04-03 | any field or search box on this screen | text with quotes, comment marks, statement separators or script is sent | it is stored or searched as plain text, shown safely, and no query or page is altered; values outside the allowed type or length are refused by the server. | API test (pytest or Jest) against the contract | ST-TEN01-004-BE-02 |
| TC-TEN01-004-S04 | US-TEN01-004 | A09 | AuditWriter.write | AC-SEC-PADM-04-04 | a person who creates, changes, suspends, deletes, exports or otherwise changes something on this screen | the action completes or is refused | the audit trail records who, what, when, the tenant and the result. | API test (pytest or Jest) against the contract | ST-TEN01-004-BE-02 |
| TC-TEN01-004-S05 | US-TEN01-004 | A04 | IdempotencyInterceptor.intercept | AC-SEC-PADM-04-05 | the same create or change request sent twice (double click or retry) | the second request arrives | it has no second effect and the caller gets the first result. | API test (pytest or Jest) against the contract | ST-TEN01-004-BE-02 |
| TC-TEN01-004-S06 | US-TEN01-004 | A08 | FileInspector.inspect | AC-SEC-PADM-04-06 | a file that is uploaded or downloaded here | it is processed | its type and size are checked by content, it is stored outside the web path, and only a person with the right can download it. | API test (pytest or Jest) against the contract | ST-TEN01-004-BE-02 |
| TC-TEN01-004-S07 | US-TEN01-004 | A10 | OutboundClient.call | AC-SEC-PADM-04-07 | an address, key or setting for an outside system | the platform calls it | the call times out, a failure is handled without showing internal detail, and an address outside the allowed list is refused. | API test (pytest or Jest) against the contract | ST-TEN01-004-BE-02 |
| TC-TEN01-006-S01 | US-TEN01-006 | A01 | AccessGuard.canActivate | AC-SEC-PADM-05-01 | a signed-in user whose role is not in the access list of this screen (Platform administrator (Full)) | they open the screen or call the same operation of the API | the server refuses with the standard error, shows no data, and writes a security-log entry. | API test (pytest or Jest) against the contract | ST-TEN01-006-BE-01 |
| TC-TEN01-006-S02 | US-TEN01-006 | A01 | TenantScopeFilter.apply | AC-SEC-PADM-05-02 | a user of one tenant | they change an identifier in the address or the request to one that belongs to another tenant | the record is not returned or changed. | API test (pytest or Jest) against the contract | ST-TEN01-006-BE-01 |
| TC-TEN01-006-S03 | US-TEN01-006 | A03 | RequestValidator.validate | AC-SEC-PADM-05-03 | any field or search box on this screen | text with quotes, comment marks, statement separators or script is sent | it is stored or searched as plain text, shown safely, and no query or page is altered; values outside the allowed type or length are refused by the server. | API test (pytest or Jest) against the contract | ST-TEN01-006-BE-02 |
| TC-TEN01-006-S04 | US-TEN01-006 | A09 | AuditWriter.write | AC-SEC-PADM-05-04 | a person who creates, changes, suspends, deletes, exports or otherwise changes something on this screen | the action completes or is refused | the audit trail records who, what, when, the tenant and the result. | API test (pytest or Jest) against the contract | ST-TEN01-006-BE-02 |
| TC-TEN01-006-S05 | US-TEN01-006 | A04 | IdempotencyInterceptor.intercept | AC-SEC-PADM-05-05 | the same create or change request sent twice (double click or retry) | the second request arrives | it has no second effect and the caller gets the first result. | API test (pytest or Jest) against the contract | ST-TEN01-006-BE-02 |
| TC-TEN01-006-S06 | US-TEN01-006 | A08 | FileInspector.inspect | AC-SEC-PADM-05-06 | a file that is uploaded or downloaded here | it is processed | its type and size are checked by content, it is stored outside the web path, and only a person with the right can download it. | API test (pytest or Jest) against the contract | ST-TEN01-006-BE-02 |
| TC-TEN01-006-S07 | US-TEN01-006 | A10 | OutboundClient.call | AC-SEC-PADM-05-07 | an address, key or setting for an outside system | the platform calls it | the call times out, a failure is handled without showing internal detail, and an address outside the allowed list is refused. | API test (pytest or Jest) against the contract | ST-TEN01-006-BE-02 |
| TC-TEN01-007-S01 | US-TEN01-007 | A01 | AccessGuard.canActivate | AC-SEC-TEN-01 | a caller without the permission for an operation of this epic | it calls the operation | the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | API test (pytest or Jest) against the contract | ST-TEN01-007-BE-01 |
| TC-TEN01-007-S02 | US-TEN01-007 | A03 | RequestValidator.validate | AC-SEC-TEN-02 | any request body or query of this epic | it contains a field outside the contract (type, length, format, unknown name) | the server answers 422 with the standard error and nothing is stored. | API test (pytest or Jest) against the contract | ST-TEN01-007-BE-02 |
| TC-TEN01-007-S03 | US-TEN01-007 | A04 | RateLimiter.check | AC-SEC-TEN-03 | a caller that sends more requests than its limit or a body larger than the stated size | the limit is reached | the request is refused with 429 or 413 and the rate-limit headers. | API test (pytest or Jest) against the contract | ST-TEN01-007-BE-02 |
| TC-TEN01-007-S04 | US-TEN01-007 | A09 | AuditWriter.write | AC-SEC-TEN-04 | an operation of this epic that changes data | it succeeds or is refused | the audit trail records who, what, when, tenant and result. | API test (pytest or Jest) against the contract | ST-TEN01-007-BE-02 |
| TC-TEN01-008-S01 | US-TEN01-008 | A01 | AccessGuard.canActivate | AC-SEC-PADM-06-01 | a signed-in user whose role is not in the access list of this screen (Platform administrator (Full)) | they open the screen or call the same operation of the API | the server refuses with the standard error, shows no data, and writes a security-log entry. | API test (pytest or Jest) against the contract | ST-TEN01-008-BE-01 |
| TC-TEN01-008-S02 | US-TEN01-008 | A01 | TenantScopeFilter.apply | AC-SEC-PADM-06-02 | a user of one tenant | they change an identifier in the address or the request to one that belongs to another tenant | the record is not returned or changed. | API test (pytest or Jest) against the contract | ST-TEN01-008-BE-01 |
| TC-TEN01-008-S03 | US-TEN01-008 | A03 | RequestValidator.validate | AC-SEC-PADM-06-03 | any field or search box on this screen | text with quotes, comment marks, statement separators or script is sent | it is stored or searched as plain text, shown safely, and no query or page is altered; values outside the allowed type or length are refused by the server. | API test (pytest or Jest) against the contract | ST-TEN01-008-BE-02 |
| TC-TEN01-008-S04 | US-TEN01-008 | A09 | AuditWriter.write | AC-SEC-PADM-06-04 | a person who creates, changes, suspends, deletes, exports or otherwise changes something on this screen | the action completes or is refused | the audit trail records who, what, when, the tenant and the result. | API test (pytest or Jest) against the contract | ST-TEN01-008-BE-02 |
| TC-TEN01-008-S05 | US-TEN01-008 | A04 | IdempotencyInterceptor.intercept | AC-SEC-PADM-06-05 | the same create or change request sent twice (double click or retry) | the second request arrives | it has no second effect and the caller gets the first result. | API test (pytest or Jest) against the contract | ST-TEN01-008-BE-02 |
| TC-TEN01-008-S06 | US-TEN01-008 | A10 | OutboundClient.call | AC-SEC-PADM-06-07 | an address, key or setting for an outside system | the platform calls it | the call times out, a failure is handled without showing internal detail, and an address outside the allowed list is refused. | API test (pytest or Jest) against the contract | ST-TEN01-008-BE-02 |
| TC-TEN01-009-S01 | US-TEN01-009 | A01 | AccessGuard.canActivate | shared control: AC-SEC-ADM-01 | a caller without the permission for an operation of this epic | it calls the operation | the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | API test (pytest or Jest) against the contract | built in ST-ADM01-010-IN-01 |
| TC-TEN01-009-S02 | US-TEN01-009 | A03 | RequestValidator.validate | shared control: AC-SEC-ADM-02 | any request body or query of this epic | it contains a field outside the contract (type, length, format, unknown name) | the server answers 422 with the standard error and nothing is stored. | API test (pytest or Jest) against the contract | built in ST-ADM01-010-IN-01 |
| TC-TEN01-009-S03 | US-TEN01-009 | A04 | RateLimiter.check | shared control: AC-SEC-ADM-03 | a caller that sends more requests than its limit or a body larger than the stated size | the limit is reached | the request is refused with 429 or 413 and the rate-limit headers. | API test (pytest or Jest) against the contract | built in ST-ADM01-010-IN-01 |
| TC-TEN01-009-S04 | US-TEN01-009 | A09 | AuditWriter.write | shared control: AC-SEC-ADM-04 | an operation of this epic that changes data | it succeeds or is refused | the audit trail records who, what, when, tenant and result. | API test (pytest or Jest) against the contract | built in ST-ADM01-010-IN-01 |
| TC-TEN01-010-S01 | US-TEN01-010 | A01 | AccessGuard.canActivate | shared control: AC-SEC-ADM-01 | a caller without the permission for an operation of this epic | it calls the operation | the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | API test (pytest or Jest) against the contract | built in ST-ADM01-010-IN-01 |
| TC-TEN01-010-S02 | US-TEN01-010 | A03 | RequestValidator.validate | shared control: AC-SEC-ADM-02 | any request body or query of this epic | it contains a field outside the contract (type, length, format, unknown name) | the server answers 422 with the standard error and nothing is stored. | API test (pytest or Jest) against the contract | built in ST-ADM01-010-IN-01 |
| TC-TEN01-010-S03 | US-TEN01-010 | A04 | RateLimiter.check | shared control: AC-SEC-ADM-03 | a caller that sends more requests than its limit or a body larger than the stated size | the limit is reached | the request is refused with 429 or 413 and the rate-limit headers. | API test (pytest or Jest) against the contract | built in ST-ADM01-010-IN-01 |
| TC-TEN01-010-S04 | US-TEN01-010 | A09 | AuditWriter.write | shared control: AC-SEC-ADM-04 | an operation of this epic that changes data | it succeeds or is refused | the audit trail records who, what, when, tenant and result. | API test (pytest or Jest) against the contract | built in ST-ADM01-010-IN-01 |
| TC-TEN01-011-S01 | US-TEN01-011 | A01 | AccessGuard.canActivate | shared control: AC-SEC-ADM-01 | a caller without the permission for an operation of this epic | it calls the operation | the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | API test (pytest or Jest) against the contract | built in ST-ADM01-010-IN-01 |
| TC-TEN01-011-S02 | US-TEN01-011 | A03 | RequestValidator.validate | shared control: AC-SEC-ADM-02 | any request body or query of this epic | it contains a field outside the contract (type, length, format, unknown name) | the server answers 422 with the standard error and nothing is stored. | API test (pytest or Jest) against the contract | built in ST-ADM01-010-IN-01 |
| TC-TEN01-011-S03 | US-TEN01-011 | A04 | RateLimiter.check | shared control: AC-SEC-ADM-03 | a caller that sends more requests than its limit or a body larger than the stated size | the limit is reached | the request is refused with 429 or 413 and the rate-limit headers. | API test (pytest or Jest) against the contract | built in ST-ADM01-010-IN-01 |
| TC-TEN01-011-S04 | US-TEN01-011 | A09 | AuditWriter.write | shared control: AC-SEC-ADM-04 | an operation of this epic that changes data | it succeeds or is refused | the audit trail records who, what, when, tenant and result. | API test (pytest or Jest) against the contract | built in ST-ADM01-010-IN-01 |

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

### TC-SEC01-TEN01-S90 Sweep over the route list

One test reads the list below and sends the same hostile strings in the path, the query and the body of each route. Routes marked yes in the last column also appear in the company-scope manifest (case TC-SEC01-TEN01-S91).

| Contract | Method | Path | Owner story | Identifier in the path |
|---|---|---|---|---|
| API-TEN-01 | POST | /api/v1/tenants | US-TEN01-004 | no |
| API-TEN-02 | GET | /api/v1/tenants | US-TEN01-004 | no |
| API-TEN-03 | GET | /api/v1/tenants/{tenant_id} | US-TEN01-004 | yes |
| API-TEN-04 | PATCH | /api/v1/tenants/{tenant_id} | US-TEN01-006 | yes |
| API-TEN-05 | POST | /api/v1/tenants/{tenant_id}/suspend | US-TEN01-004 | yes |
| API-TEN-06 | POST | /api/v1/tenants/{tenant_id}/reactivate | US-TEN01-004 | yes |
| API-TEN-07 | DELETE | /api/v1/tenants/{tenant_id} | US-TEN01-004 | yes |
| API-TEN-08 | POST | /api/v1/tenants/{tenant_id}/cancel-deletion | US-TEN01-004 | yes |
| API-TEN-09 | GET | /api/v1/tenants/current | US-TEN01-006 | no |
| API-TEN-10 | PATCH | /api/v1/tenants/current | US-TEN01-006 | no |
| API-TEN-11 | PUT | /api/v1/tenants/{tenant_id}/region | US-TEN01-010 | yes |
| API-TEN-12 | PUT | /api/v1/tenants/{tenant_id}/isolation-tier | US-TEN01-008 | yes |
| API-TEN-13 | PUT | /api/v1/tenants/{tenant_id}/encryption-keys | US-TEN01-009 | yes |
| API-TEN-14 | GET | /api/v1/tenants/current/workspaces | US-TEN01-007 | no |
| API-TEN-15 | POST | /api/v1/tenants/current/workspaces | US-TEN01-007 | no |
| API-TEN-16 | PATCH | /api/v1/tenants/current/workspaces/{workspace_id} | US-TEN01-007 | yes |
| API-TEN-17 | DELETE | /api/v1/tenants/current/workspaces/{workspace_id} | US-TEN01-007 | yes |
| API-TEN-18 | POST | /api/v1/tenants/current/exports | US-TEN01-006 | no |

### TC-SEC01-TEN01-S91 Company-scope manifest

| Contract | Path | Check | Test or reason |
|---|---|---|---|
| API-TEN-03 | /api/v1/tenants/{tenant_id} | A user of tenant beta asks for a tenant alpha identifier on this route; the record is not returned or changed | Proof is the case of the owner story; or the reason that none applies (platform-wide data) |
| API-TEN-04 | /api/v1/tenants/{tenant_id} | A user of tenant beta asks for a tenant alpha identifier on this route; the record is not returned or changed | Proof is the case of the owner story; or the reason that none applies (platform-wide data) |
| API-TEN-05 | /api/v1/tenants/{tenant_id}/suspend | A user of tenant beta asks for a tenant alpha identifier on this route; the record is not returned or changed | Proof is the case of the owner story; or the reason that none applies (platform-wide data) |
| API-TEN-06 | /api/v1/tenants/{tenant_id}/reactivate | A user of tenant beta asks for a tenant alpha identifier on this route; the record is not returned or changed | Proof is the case of the owner story; or the reason that none applies (platform-wide data) |
| API-TEN-07 | /api/v1/tenants/{tenant_id} | A user of tenant beta asks for a tenant alpha identifier on this route; the record is not returned or changed | Proof is the case of the owner story; or the reason that none applies (platform-wide data) |
| API-TEN-08 | /api/v1/tenants/{tenant_id}/cancel-deletion | A user of tenant beta asks for a tenant alpha identifier on this route; the record is not returned or changed | Proof is the case of the owner story; or the reason that none applies (platform-wide data) |
| API-TEN-11 | /api/v1/tenants/{tenant_id}/region | A user of tenant beta asks for a tenant alpha identifier on this route; the record is not returned or changed | Proof is the case of the owner story; or the reason that none applies (platform-wide data) |
| API-TEN-12 | /api/v1/tenants/{tenant_id}/isolation-tier | A user of tenant beta asks for a tenant alpha identifier on this route; the record is not returned or changed | Proof is the case of the owner story; or the reason that none applies (platform-wide data) |
| API-TEN-13 | /api/v1/tenants/{tenant_id}/encryption-keys | A user of tenant beta asks for a tenant alpha identifier on this route; the record is not returned or changed | Proof is the case of the owner story; or the reason that none applies (platform-wide data) |
| API-TEN-16 | /api/v1/tenants/current/workspaces/{workspace_id} | A user of tenant beta asks for a tenant alpha identifier on this route; the record is not returned or changed | Proof is the case of the owner story; or the reason that none applies (platform-wide data) |
| API-TEN-17 | /api/v1/tenants/current/workspaces/{workspace_id} | A user of tenant beta asks for a tenant alpha identifier on this route; the record is not returned or changed | Proof is the case of the owner story; or the reason that none applies (platform-wide data) |

## 4. Environment and skips

0 control cases need the real environment and run there; until the environment exists each is a named skip. Owner: delivery lead. All cases are Proposed: no automated security test exists yet.

## 5. Open points

1. Abuse steps are taken from the criteria wording; exact payloads are chosen when the case is automated.
2. The sweep and the company-scope manifest add IDs (S90, S91) that are not yet in the core trace; they are listed in the security trace file.
3. Environment-bound controls wait for the first deployed environment.

## 6. Version history

| Version | Date | Change |
|---|---|---|
| 0.1 | 11 Dec 2026 | First draft from the low-level design control table and the core test cases. |
