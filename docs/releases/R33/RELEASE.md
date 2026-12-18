# Release R33

**Created 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning.**

## Scope
Damage detection and repair at intake (US-VAL01-003): a file cut short or with a wrong cross-reference pointer is repaired, the original is kept unchanged beside the repaired copy, and the history says what was repaired and what was not recovered. Opens Release R33.

| Story | Sub-tasks | Sprint |
|---|---|---|
| US-VAL01-003 Corruption detection and repair (none owned (runs inside the upload routes API-DOC-01, API-DOC-05, API-BAT-01; the repair note shows in the history of API-DOC-11)) | ST-VAL01-003-BE-01, BE-02 | S63 |
| US-VAL01-004 Encrypted and password protected files (none owned (runs inside API-DOC-01 and API-DOC-05; adds the optional field password)) | ST-VAL01-004-BE-01, BE-02 | S64 |

Next: US-VAL01-004 encrypted files, then 005 malware and active content, 006 profiling, 007 standards, 008 security pack.

## Sprints
S63 (built and closed 14 Dec 2026; see `sprints/S63/test-results/summary.md`).
S64 (built and closed 14 Dec 2026; see `sprints/S64/test-results/summary.md`).

## Regression gate
| Sprint | Baseline | Closing | Result |
|---|---|---|---|
| S63 | the previous closing run (1339 Jest, 833 pytest) | `sprints/S63/test-results/regression/2026-12-14_closing/` | check.sh PASS; 1347 Jest passed; 838 pytest passed, 24 skipped |
| S64 | the previous closing run (1347 Jest, 838 pytest) | `sprints/S64/test-results/regression/2026-12-14_closing/` | check.sh PASS; 1351 Jest passed; 845 pytest passed, 24 skipped |

## Open in this release
- Two damages can be told from the bytes and are repaired without a PDF parser: a file cut short (no %%EOF) gets its end marker, after cutting back to the last complete object when the cut is in the middle of one; and a startxref pointer that leads nowhere is rewritten to the cross-reference table when one exists. A file with no sign of either is called sound, including a small file with no cross-reference at all; the worker step reads the file in full later.
- A file with nothing complete to keep, or a wrong pointer with no table to point at, is refused with 422 on file: is damaged and cannot be repaired, the first finding and what could not be recovered. Nothing is kept, and the audit entry carries the check (corruption) and the findings.
- The original bytes are kept unchanged under storage_key; the repaired copy is a second stored file named in the new column documents.repaired_storage_key, with the sentence in documents.repair_note (migration 20261218140000_document_repair). The content hash and the duplicate check use the original. The worker is to read the repaired copy when there is one.
- The record in the processing history is the first status entry of the document (Uploaded), whose reason is the repair note, so GET /documents/{id}/status shows it with no new field. Whether to keep the original beside the repair is answered as kept (AC-VAL-13 says subject to the answer to the query; Suggested).
- One older test fixture (a PDF without an end marker) was given an end marker, because such a file is now called cut short and repaired.
- 429 rate limiting is still not wired.
- A protected file is detected from the encryption entry of the trailer. With no password the answer is 422 on file: is password protected: send the password in the field password; a wrong password gives 422 on password: does not open this file. Neither message holds the password.
- The password is an optional field named password (1 to 128 characters) on POST /documents (a text part of the form) and POST /documents/by-reference (a body field). It is an additive contract field (additive fields were approved). It is used for that request only: it is never stored, put in the audit trail, an answer, or the history; the audit entry records only the check (encryption) and the reason (no_password or wrong_password), and for an opened file the flag opened_protected_file. The key is not named password because the audit writer hides any entry with that word.
- Opening is done through a port (PdfOpenerPort). The real opener (decrypting the standard security handlers) comes with the worker; in the test environment a stand-in opens a file with the password test-pass. The original encrypted file is kept unchanged; the copy that is not protected is kept beside it in the same place as a repaired copy (documents.repaired_storage_key), and the first history entry says it was opened with the password supplied with the request. Keeping a copy that is not protected is a Suggested choice for KCHSL: the worker needs to read it, and the password cannot be kept.
- A batch has no password field: a protected file in a batch is refused by name with the reason, and the others go on; send it alone with the password.
- Where no opener is wired, a protected file is always refused, even with a password.
- 429 rate limiting is still not wired.

## Go / no-go
Open until the release closes. The decision is the product owner's.
