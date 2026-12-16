# Release R30

**Created 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning.**

## Scope
Large file and resumable upload, server side (US-ING01-003): start an upload (API-DOC-02), send numbered parts (API-DOC-03), finish and join (API-DOC-04). First sprint of Release R30.

| Story | Sub-tasks | Sprint |
|---|---|---|
| US-ING01-003 Large file and resumable upload: server rules (API-DOC-02, API-DOC-03, API-DOC-04) | ST-ING01-003-BE-01, BE-02, BE-03, BE-04 | S57 |
| US-ING01-007 Processing profile selection: server rules and tenant ingestion settings (API-PIP-06) | ST-ING01-007-BE-01, BE-02, BE-03, BE-04 | S58 |

Next: S58 ING ingest by reference, processing profiles and duplicate detection (US-ING01-004, 007, 008), closing Release R30.

## Sprints
S57 (built and closed 14 Dec 2026; see `sprints/S57/test-results/summary.md`).
S58 (built and closed 14 Dec 2026; see `sprints/S58/test-results/summary.md`).

## Regression gate
| Sprint | Baseline | Closing | Result |
|---|---|---|---|
| S57 | the previous closing run (1224 Jest, 681 pytest) | `sprints/S57/test-results/regression/2026-12-14_closing/` | check.sh PASS; 1257 Jest passed; 689 pytest passed, 23 skipped |
| S58 | the previous closing run (1257 Jest, 689 pytest) | `sprints/S58/test-results/regression/2026-12-14_closing/` | check.sh PASS; 1270 Jest passed; 697 pytest passed, 23 skipped |

## Open in this release
- New tables document_uploads and document_upload_parts (migration 20261217120000); the parts are kept by the storage port and removed when the upload completes, is cancelled or runs out of time.
- The platform maximum file size is 500 MB (Suggested). The per-tenant maximum (AC-ING-15) needs a tenant setting that does not exist yet: a port gives every tenant the platform maximum for now.
- Parts are 256 KB to 8 MB (8 MB default, Suggested); an upload stays open 24 hours; at most 20 uploads may be open per tenant (all Suggested).
- An upload that runs out of time is cancelled the next time someone calls it (answer 410 UPLOAD_EXPIRED) and by expireStale(), which the scheduler will call once it is built; there is no scheduler yet.
- The sender learns which parts arrived from the answer of every part (parts_received, next_part); the contract has no separate route to list the parts, so none was added.
- The first part must start with the PDF marker; the joined file is checked for the size and, when given at the start, the SHA-256 checksum.
- Same rights as the single upload (documents:create); the platform administrator is refused.
- The single upload now uses the same field checks as the start of a resumable upload (shared function checkFields); its behaviour is unchanged.
- After a 413 the HTTP adapter now reads and drops the rest of the request (for at most 10 seconds) so the caller gets the answer and not a connection reset; the older security tests 'a body above the limit is refused' failed now and then without this. No test was changed.
- Story US-ING01-007 owns API-PIP-06 (GET /pipelines/profiles); it was first thought to belong to the pipelines module and was corrected before building.
- Six profiles are offered (extract only; extract and AI structure; scanned, extract only; scanned, extract and AI structure; reviewed; scanned and reviewed). Two new ready-made pipelines were added for the extract-only profiles (migration 20261217130000). The set of profiles is Suggested; KCHSL to confirm.
- The two reviewed profiles need the workflows module; a tenant without it is refused at upload with the field profile and the reason 'is not available for this tenant'.
- New tenant settings in the ingestion group: default_profile (extract_and_structure), max_upload_mb (1 to 500, default 100, Suggested), duplicate_policy (allow, refuse, new_version, link; default allow) and reuse_duplicate_results (false). The two duplicate settings are stored now and applied in S59.
- The upload profile names changed from pipeline names to profile codes (extract_only and so on); the earlier S55 unit and contract tests were updated.
- The contract of API-PIP-06 gives no field detail yet; the answer fields (profile_id, name, description, pipeline_id, steps, allowed, is_default) are additive and were covered by the approval of additive fields. The list is not paged (six items); meta.next_cursor is null.
- The platform administrator sees the list with allowed null (no tenant).

## Go / no-go
Open until the release closes. The decision is the product owner's.
