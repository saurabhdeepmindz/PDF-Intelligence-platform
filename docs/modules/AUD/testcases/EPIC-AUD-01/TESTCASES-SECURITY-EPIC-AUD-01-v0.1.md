# Security test cases - EPIC-AUD-01 EPIC-AUD-01

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. The codes A01 to A10 are an internal tag of the secure coding baseline; they are not a claim of compliance or certification. Text in blue is suggested and needs confirmation.

## 1. Purpose and source

Specifies every security case (letter S) of this epic. Source: the control table of the epic's low-level design (section 7a), the security criteria of the stories, and the S cases already listed in the core test-case document and its trace. One case per applicable control. A control that needs the real environment (front-door headers, certificates, container user, dependency and image scans) is tested there; elsewhere it is a named skip with an owner. A failed security case is a defect with the severity of the defect policy; S1 and S2 stop a release.

Coverage: 36 control cases for 8 stories; core S cases without a row here: 0.

## 2. Control cases

| Case | Story | Code | Control (class.method) | Criterion | Actor and set-up | Abuse step | Expected | Where tested | Sub-task |
|---|---|---|---|---|---|---|---|---|---|
| TC-AUD01-001-S01 | US-AUD01-001 | A01 | AccessGuard.canActivate | shared control: AC-SEC-PADM-02-01 | a signed-in user whose role is not in the access list of this screen (Platform administrator (Full), Tenant administrator (View)) | they open the screen or call the same operation of the API | the server refuses with the standard error, shows no data, and writes a security-log entry. | API test (pytest or Jest) against the contract | built in ST-ADM01-005-BE-01 |
| TC-AUD01-001-S02 | US-AUD01-001 | A01 | TenantScopeFilter.apply | shared control: AC-SEC-PADM-02-02 | a user of one tenant | they change an identifier in the address or the request to one that belongs to another tenant | the record is not returned or changed. | API test (pytest or Jest) against the contract | built in ST-ADM01-005-BE-01 |
| TC-AUD01-002-S01 | US-AUD01-002 | A01 | AccessGuard.canActivate | shared control: AC-SEC-PADM-02-01 | a signed-in user whose role is not in the access list of this screen (Platform administrator (Full)) | they open the screen or call the same operation of the API | the server refuses with the standard error, shows no data, and writes a security-log entry. | API test (pytest or Jest) against the contract | built in ST-ADM01-005-BE-01 |
| TC-AUD01-002-S02 | US-AUD01-002 | A01 | TenantScopeFilter.apply | shared control: AC-SEC-PADM-02-02 | a user of one tenant | they change an identifier in the address or the request to one that belongs to another tenant | the record is not returned or changed. | API test (pytest or Jest) against the contract | built in ST-ADM01-005-BE-01 |
| TC-AUD01-003-S01 | US-AUD01-003 | A01 | AccessGuard.canActivate | shared control: AC-SEC-PADM-02-01 | a signed-in user whose role is not in the access list of this screen (Platform administrator (Full), Tenant administrator (View)) | they open the screen or call the same operation of the API | the server refuses with the standard error, shows no data, and writes a security-log entry. | API test (pytest or Jest) against the contract | built in ST-ADM01-005-BE-01 |
| TC-AUD01-003-S02 | US-AUD01-003 | A01 | TenantScopeFilter.apply | shared control: AC-SEC-PADM-02-02 | a user of one tenant | they change an identifier in the address or the request to one that belongs to another tenant | the record is not returned or changed. | API test (pytest or Jest) against the contract | built in ST-ADM01-005-BE-01 |
| TC-AUD01-004-S01 | US-AUD01-004 | A01 | AccessGuard.canActivate | AC-SEC-PADM-18-01 | a signed-in user whose role is not in the access list of this screen (Platform administrator (Full), Tenant administrator (View)) | they open the screen or call the same operation of the API | the server refuses with the standard error, shows no data, and writes a security-log entry. | API test (pytest or Jest) against the contract | ST-AUD01-004-BE-01 |
| TC-AUD01-004-S02 | US-AUD01-004 | A01 | TenantScopeFilter.apply | AC-SEC-PADM-18-02 | a user of one tenant | they change an identifier in the address or the request to one that belongs to another tenant | the record is not returned or changed. | API test (pytest or Jest) against the contract | ST-AUD01-004-BE-01 |
| TC-AUD01-004-S03 | US-AUD01-004 | A03 | RequestValidator.validate | AC-SEC-PADM-18-03 | any field or search box on this screen | text with quotes, comment marks, statement separators or script is sent | it is stored or searched as plain text, shown safely, and no query or page is altered; values outside the allowed type or length are refused by the server. | API test (pytest or Jest) against the contract | ST-AUD01-004-BE-02 |
| TC-AUD01-004-S04 | US-AUD01-004 | A09 | AuditWriter.write | AC-SEC-PADM-18-04 | a person who creates, changes, suspends, deletes, exports or otherwise changes something on this screen | the action completes or is refused | the audit trail records who, what, when, the tenant and the result. | API test (pytest or Jest) against the contract | ST-AUD01-004-BE-02 |
| TC-AUD01-004-S05 | US-AUD01-004 | A04 | IdempotencyInterceptor.intercept | AC-SEC-PADM-18-05 | the same create or change request sent twice (double click or retry) | the second request arrives | it has no second effect and the caller gets the first result. | API test (pytest or Jest) against the contract | ST-AUD01-004-BE-02 |
| TC-AUD01-004-S06 | US-AUD01-004 | A08 | FileInspector.inspect | AC-SEC-PADM-18-06 | a file that is uploaded or downloaded here | it is processed | its type and size are checked by content, it is stored outside the web path, and only a person with the right can download it. | API test (pytest or Jest) against the contract | ST-AUD01-004-BE-02 |
| TC-AUD01-004-S07 | US-AUD01-004 | A01 | AccessGuard.canActivate | AC-SEC-PADM-18-01 | a signed-in user whose role is not in the access list of this screen (Platform administrator (Full), Tenant administrator (View)) | they open the screen or call the same operation of the API | the server refuses with the standard error, shows no data, and writes a security-log entry. | API test (pytest or Jest) against the contract | ST-AUD01-004-BE-01 |
| TC-AUD01-004-S08 | US-AUD01-004 | A01 | TenantScopeFilter.apply | AC-SEC-PADM-18-02 | a user of one tenant | they change an identifier in the address or the request to one that belongs to another tenant | the record is not returned or changed. | API test (pytest or Jest) against the contract | ST-AUD01-004-BE-01 |
| TC-AUD01-004-S09 | US-AUD01-004 | A03 | RequestValidator.validate | AC-SEC-PADM-18-03 | any field or search box on this screen | text with quotes, comment marks, statement separators or script is sent | it is stored or searched as plain text, shown safely, and no query or page is altered; values outside the allowed type or length are refused by the server. | API test (pytest or Jest) against the contract | ST-AUD01-004-BE-02 |
| TC-AUD01-004-S10 | US-AUD01-004 | A09 | AuditWriter.write | AC-SEC-PADM-18-04 | a person who creates, changes, suspends, deletes, exports or otherwise changes something on this screen | the action completes or is refused | the audit trail records who, what, when, the tenant and the result. | API test (pytest or Jest) against the contract | ST-AUD01-004-BE-02 |
| TC-AUD01-004-S11 | US-AUD01-004 | A04 | IdempotencyInterceptor.intercept | AC-SEC-PADM-18-05 | the same create or change request sent twice (double click or retry) | the second request arrives | it has no second effect and the caller gets the first result. | API test (pytest or Jest) against the contract | ST-AUD01-004-BE-02 |
| TC-AUD01-004-S12 | US-AUD01-004 | A08 | FileInspector.inspect | AC-SEC-PADM-18-06 | a file that is uploaded or downloaded here | it is processed | its type and size are checked by content, it is stored outside the web path, and only a person with the right can download it. | API test (pytest or Jest) against the contract | ST-AUD01-004-BE-02 |
| TC-AUD01-005-S01 | US-AUD01-005 | A01 | AccessGuard.canActivate | AC-SEC-PADM-19-01 | a signed-in user whose role is not in the access list of this screen (Platform administrator (Full)) | they open the screen or call the same operation of the API | the server refuses with the standard error, shows no data, and writes a security-log entry. | API test (pytest or Jest) against the contract | ST-AUD01-005-BE-01 |
| TC-AUD01-005-S02 | US-AUD01-005 | A01 | TenantScopeFilter.apply | AC-SEC-PADM-19-02 | a user of one tenant | they change an identifier in the address or the request to one that belongs to another tenant | the record is not returned or changed. | API test (pytest or Jest) against the contract | ST-AUD01-005-BE-01 |
| TC-AUD01-005-S03 | US-AUD01-005 | A03 | RequestValidator.validate | AC-SEC-PADM-19-03 | any field or search box on this screen | text with quotes, comment marks, statement separators or script is sent | it is stored or searched as plain text, shown safely, and no query or page is altered; values outside the allowed type or length are refused by the server. | API test (pytest or Jest) against the contract | ST-AUD01-005-BE-02 |
| TC-AUD01-005-S04 | US-AUD01-005 | A09 | AuditWriter.write | AC-SEC-PADM-19-04 | a person who creates, changes, suspends, deletes, exports or otherwise changes something on this screen | the action completes or is refused | the audit trail records who, what, when, the tenant and the result. | API test (pytest or Jest) against the contract | ST-AUD01-005-BE-02 |
| TC-AUD01-005-S05 | US-AUD01-005 | A04 | IdempotencyInterceptor.intercept | AC-SEC-PADM-19-05 | the same create or change request sent twice (double click or retry) | the second request arrives | it has no second effect and the caller gets the first result. | API test (pytest or Jest) against the contract | ST-AUD01-005-BE-02 |
| TC-AUD01-005-S06 | US-AUD01-005 | A08 | FileInspector.inspect | AC-SEC-PADM-19-06 | a file that is uploaded or downloaded here | it is processed | its type and size are checked by content, it is stored outside the web path, and only a person with the right can download it. | API test (pytest or Jest) against the contract | ST-AUD01-005-BE-02 |
| TC-AUD01-006-S01 | US-AUD01-006 | A01 | AccessGuard.canActivate | AC-SEC-AUD-01 | a caller without the permission for an operation of this epic | it calls the operation | the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | API test (pytest or Jest) against the contract | ST-AUD01-006-BE-01 |
| TC-AUD01-006-S02 | US-AUD01-006 | A03 | RequestValidator.validate | AC-SEC-AUD-02 | any request body or query of this epic | it contains a field outside the contract (type, length, format, unknown name) | the server answers 422 with the standard error and nothing is stored. | API test (pytest or Jest) against the contract | ST-AUD01-006-BE-02 |
| TC-AUD01-006-S03 | US-AUD01-006 | A04 | RateLimiter.check | AC-SEC-AUD-03 | a caller that sends more requests than its limit or a body larger than the stated size | the limit is reached | the request is refused with 429 or 413 and the rate-limit headers. | API test (pytest or Jest) against the contract | ST-AUD01-006-BE-02 |
| TC-AUD01-006-S04 | US-AUD01-006 | A09 | AuditWriter.write | AC-SEC-AUD-04 | an operation of this epic that changes data | it succeeds or is refused | the audit trail records who, what, when, tenant and result. | API test (pytest or Jest) against the contract | ST-AUD01-006-BE-02 |
| TC-AUD01-007-S01 | US-AUD01-007 | A01 | AccessGuard.canActivate | shared control: AC-SEC-ADM-01 | a caller without the permission for an operation of this epic | it calls the operation | the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | API test (pytest or Jest) against the contract | built in ST-ADM01-010-IN-01 |
| TC-AUD01-007-S02 | US-AUD01-007 | A03 | RequestValidator.validate | shared control: AC-SEC-ADM-02 | any request body or query of this epic | it contains a field outside the contract (type, length, format, unknown name) | the server answers 422 with the standard error and nothing is stored. | API test (pytest or Jest) against the contract | built in ST-ADM01-010-IN-01 |
| TC-AUD01-007-S03 | US-AUD01-007 | A04 | RateLimiter.check | shared control: AC-SEC-ADM-03 | a caller that sends more requests than its limit or a body larger than the stated size | the limit is reached | the request is refused with 429 or 413 and the rate-limit headers. | API test (pytest or Jest) against the contract | built in ST-ADM01-010-IN-01 |
| TC-AUD01-007-S04 | US-AUD01-007 | A09 | AuditWriter.write | shared control: AC-SEC-ADM-04 | an operation of this epic that changes data | it succeeds or is refused | the audit trail records who, what, when, tenant and result. | API test (pytest or Jest) against the contract | built in ST-ADM01-010-IN-01 |
| TC-AUD01-009-S01 | US-AUD01-009 | A01 | AccessGuard.canActivate | shared control: AC-SEC-ADM-01 | a caller without the permission for an operation of this epic | it calls the operation | the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | API test (pytest or Jest) against the contract | built in ST-ADM01-010-IN-01 |
| TC-AUD01-009-S02 | US-AUD01-009 | A03 | RequestValidator.validate | shared control: AC-SEC-ADM-02 | any request body or query of this epic | it contains a field outside the contract (type, length, format, unknown name) | the server answers 422 with the standard error and nothing is stored. | API test (pytest or Jest) against the contract | built in ST-ADM01-010-IN-01 |
| TC-AUD01-009-S03 | US-AUD01-009 | A04 | RateLimiter.check | shared control: AC-SEC-ADM-03 | a caller that sends more requests than its limit or a body larger than the stated size | the limit is reached | the request is refused with 429 or 413 and the rate-limit headers. | API test (pytest or Jest) against the contract | built in ST-ADM01-010-IN-01 |
| TC-AUD01-009-S04 | US-AUD01-009 | A09 | AuditWriter.write | shared control: AC-SEC-ADM-04 | an operation of this epic that changes data | it succeeds or is refused | the audit trail records who, what, when, tenant and result. | API test (pytest or Jest) against the contract | built in ST-ADM01-010-IN-01 |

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

### TC-SEC01-AUD01-S90 Sweep over the route list

One test reads the list below and sends the same hostile strings in the path, the query and the body of each route. Routes marked yes in the last column also appear in the company-scope manifest (case TC-SEC01-AUD01-S91).

| Contract | Method | Path | Owner story | Identifier in the path |
|---|---|---|---|---|
| API-AUD-01 | GET | /api/v1/audit/events | US-AUD01-004 | no |
| API-AUD-02 | POST | /api/v1/audit/exports | US-AUD01-004 | no |
| API-AUD-03 | GET | /api/v1/audit/analytics/processing | US-AUD01-005 | no |
| API-AUD-04 | GET | /api/v1/audit/analytics/quality | US-AUD01-006 | no |
| API-AUD-05 | GET | /api/v1/audit/analytics/engagement | US-AUD01-007 | no |

### TC-SEC01-AUD01-S91 Company-scope manifest

No route of this epic carries an identifier in the path.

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
