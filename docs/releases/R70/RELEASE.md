# Release R70

**Created 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning.**

## Scope
Redaction, signatures and compliance (module 24 RDX, epic EPIC-RDX-01): find personal and sensitive data, redact it so that it cannot be recovered, verify and apply digital signatures, mask data before it goes to an AI model, and the controls of data protection. Stories are built one by one in the order 001 detection, 002 redaction, 003 signature verification, 004 signing, 005 masking for AI, 006 data-protection controls, then the security pack 007.

| Story | Sub-tasks | Sprint |
|---|---|---|
| US-RDX01-001 PII / sensitive data detection: server rules (API-DOC-29 (updated), API-DOC-41, API-DOC-42, API-DOC-43 (new)) | ST-RDX01-001-BE-01, ST-RDX01-001-BE-02, ST-RDX01-001-BE-03, ST-RDX01-001-BE-04 | S175 |
| US-RDX01-002 Redaction: platform rules (API-DOC-44, API-DOC-45, API-DOC-46 (new); setting require_redaction_review) | ST-RDX01-002-BE-01, ST-RDX01-002-BE-02 | S176 |
| US-RDX01-003 Digital signature verification: server rules (API-DOC-30 (updated), API-DOC-47, API-DOC-48, API-DOC-49 (new)) | ST-RDX01-003-BE-01, ST-RDX01-003-BE-02, ST-RDX01-003-BE-03, ST-RDX01-003-BE-04 | S177 |
| US-RDX01-004 Digital / e-signing: server rules (API-DOC-31 (updated), API-DOC-50, API-DOC-51, API-DOC-52 (new)) | ST-RDX01-004-BE-01, ST-RDX01-004-BE-02, ST-RDX01-004-BE-03, ST-RDX01-004-BE-04 | S178 |
| US-RDX01-005 Data masking for AI: platform rules (none (a rule inside the operations that call a model; uses API-DOC-42)) | ST-RDX01-005-BE-01, ST-RDX01-005-BE-02 | S179 |
| US-RDX01-006 Consent & data-protection controls: platform rules (API-DOC-53, API-DOC-54, API-DOC-55 (new)) | ST-RDX01-006-BE-01, ST-RDX01-006-BE-02, ST-RDX01-006-BE-03, ST-RDX01-006-BE-04 | S180 |
| US-RDX01-007 Security pack of redaction, signatures and compliance (API-DOC-29, API-DOC-30, API-DOC-31, API-DOC-41 to API-DOC-52, API-DOC-53, API-DOC-54, API-DOC-55 (all routes of the epic)) | ST-RDX01-007-IN-01 | S181 |

Next: US-RDX01-002 (redaction: remove approved finds from the document and keep the result as a new version).

## Sprints
S175 (built and closed 14 Dec 2026; see `sprints/S175/test-results/summary.md`).
S176 (built and closed 14 Dec 2026; see `sprints/S176/test-results/summary.md`).
S177 (built and closed 14 Dec 2026; see `sprints/S177/test-results/summary.md`).
S178 (built and closed 14 Dec 2026; see `sprints/S178/test-results/summary.md`).
S179 (built and closed 14 Dec 2026; see `sprints/S179/test-results/summary.md`).
S180 (built and closed 14 Dec 2026; see `sprints/S180/test-results/summary.md`).
S181 (built and closed 14 Dec 2026; see `sprints/S181/test-results/summary.md`).

## Regression gate
| Sprint | Baseline | Closing | Result |
|---|---|---|---|
| S175 | the previous closing run (2651 Jest, 2658 pytest) | `sprints/S175/test-results/regression/2026-12-14_closing/` | check.sh PASS; 2678 Jest passed; 2662 pytest passed, 38 skipped |
| S176 | the previous closing run (2678 Jest, 2662 pytest) | `sprints/S176/test-results/regression/2026-12-14_closing/` | check.sh PASS; 2698 Jest passed; 2667 pytest passed, 38 skipped |
| S177 | the previous closing run (2698 Jest, 2667 pytest) | `sprints/S177/test-results/regression/2026-12-14_closing/` | check.sh PASS; 2724 Jest passed; 2673 pytest passed, 38 skipped |
| S178 | the previous closing run (2724 Jest, 2673 pytest) | `sprints/S178/test-results/regression/2026-12-14_closing/` | check.sh PASS; 2742 Jest passed; 2678 pytest passed, 38 skipped |
| S179 | the previous closing run (2742 Jest, 2678 pytest) | `sprints/S179/test-results/regression/2026-12-14_closing/` | check.sh PASS; 2753 Jest passed; 2678 pytest passed, 38 skipped |
| S180 | the previous closing run (2753 Jest, 2678 pytest) | `sprints/S180/test-results/regression/2026-12-14_closing/` | check.sh PASS; 2765 Jest passed; 2684 pytest passed, 38 skipped |
| S181 | the previous closing run (2765 Jest, 2684 pytest) | `sprints/S181/test-results/regression/2026-12-14_closing/` | check.sh PASS; 2766 Jest passed; 2838 pytest passed, 39 skipped |

## Open in this release
- The detection is done by patterns and checks (Aadhaar check digit, PAN pattern, phone, e-mail, bank account after a word naming an account, IFSC) and by masks of the tenant; {blue}Suggested: this stands in for the AI step; KCHSL to confirm the types and the confidence levels.{/blue}
- The finds are kept as a proposal (place, confidence, hidden preview); the data found is never kept, returned or recorded. A find cannot be approved or rejected yet: that is US-RDX01-002.
- The operation is made in the request (202, no job to follow); at most 2000 finds are kept for a document.
- A tenant describes its own type with a mask (digits, letters and fixed characters), not a free pattern, so that no pattern can run for long.
- Text that is only a picture (a scanned page) is read only after OCR; the detection reads the text the platform already holds.
- The Python step of the LLD (BE-05) is not built; the planned files under libs/tenancy and controllers/tenancy stay in the pseudo-code as the plan.
- The 429 rate-limit answer cannot be tested yet.
- The new version is a PDF written again from the text of the document with each taken-out part replaced by [REDACTED]; nothing taken out is in the new file, but the layout, pictures and fonts of the original are not carried over. {blue}Suggested: this stands in for the redaction of the page itself; KCHSL to confirm.{/blue}
- The earlier versions stay in the list of versions (the original is kept); who may read them and for how long is decided by the access rights and the retention rules of the tenant. Taking an earlier version out of reach after a redaction is not built here.
- The setting require_redaction_review (default true: only approved finds are taken out) is Suggested for KCHSL.
- The new version goes through the usual checks and processing of a new version; it is not marked in the list of versions as made by a redaction (its source reads upload); the proposal records the version number.
- A person chooses a find by a place in the text (block and positions); choosing a place on the page picture belongs to the client-side screens.
- The Python step of the LLD (BE-03) is not built.
- The 429 rate-limit answer cannot be tested yet.
- Whether a certificate was revoked (lists or online status) is not checked; the answer says so (revocation_checked: false). {blue}Suggested; KCHSL to confirm whether this is needed.{/blue}
- A signature is trusted only when its signer leads to an authority the tenant added (API-DOC-47); the platform carries no list of public authorities of its own. {blue}Suggested: the list is kept for each tenant; KCHSL to say which authorities its signers use.{/blue}
- RSA and elliptic curve keys with sha256, sha384 and sha512 are checked (sha1 is reported as weak); other kinds (RSA-PSS, EdDSA) are reported as unsupported_algorithm, and a time stamp inside a signature is not checked.
- The check is made in the request on the stored file; the Python step of the LLD (BE-05) is not built.
- The 429 rate-limit answer cannot be tested yet.
- The signing provider is a replaceable piece chosen for each identity; only the one that signs on the platform (builtin) is built. A provider that sends the file to an outside e-signature service (INT-11) is not built, and which service KCHSL wants is open. {blue}Suggested; KCHSL to confirm.{/blue}
- The tenant gives its certificate and private key to the platform once; the key is kept sealed with the platform key (SECRET_CIPHER_KEY) and never returned or logged. Keeping the key in a hardware module or a key service of the tenant is not built. {blue}Suggested; KCHSL to confirm.{/blue}
- The signature is not drawn on a page, carries no time stamp from an authority and no revocation data; files that keep their index in a compressed form or have forms of their own are refused.
- A signed copy is the new current version; earlier versions stay. Sending a document to several signers one after another and waiting for them is not built (each signer signs in turn by calling the operation).
- The Python step of the LLD (BE-05) is not built.
- The 429 rate-limit answer cannot be tested yet.
- No AI model outside the platform is connected yet (the models are stand-ins that run inside it), so no request is masked today; the rule is built and tested with a model that says it is external, and applies by itself when one is connected. {blue}Suggested; KCHSL to confirm which outside models, if any, it wants.{/blue}
- Masking is applied to asking a document and asking a collection (the operations that send document text to a model). The other model operations (summary, key points, translation, classification, entities, extraction) are not wrapped yet; they take the same guard when an outside model is chosen for them.
- The values detected are the ones detection finds (Aadhaar, PAN, phone, e-mail, bank account, IFSC and the types of the tenant); a value it cannot find is not masked, and a model that changes a placeholder (writes it differently) leaves it unrestored.
- The Python step of the LLD (BE-03) is not built.
- An erasure or a correction writes a new version of each document concerned and does not remove the earlier versions, the search index, the results made from the text (summaries, structure, extractions) or backups; the platform therefore does not yet remove the data from all copies and results. What an erasure must reach, and how it fits with retention and legal holds, needs KCHSL's decision.
- The value is looked for as plain text in the text of the newest 200 documents that can be used; a value split over two lines or written another way is not found; a larger tenant needs the request to be run in the background, which is not built. {blue}Suggested; KCHSL to confirm.{/blue}
- The 30 days to answer a request are a default. {blue}Suggested; KCHSL to confirm.{/blue}
- Purpose limitation is by the metadata key purpose that the application gives when it uploads; the platform does not yet refuse a use of data for another purpose. Recording consent itself (who agreed to what, withdrawal) is not built.
- Residency: the region of a tenant is the existing tenant setting; checking that every store and every outside call stays in that region is not part of this story.
- The new version is a text copy (layout and pictures are not carried), as for a redaction.
- The Python step of the LLD (BE-05) is not built.
- The 429 rate-limit answer cannot be tested yet.
- The pack found one defect: a list of decisions could name the same find twice (for example approved and then rejected) and the platform took the later one; it is now refused with 422 naming the second entry. Fixed in this sprint, with a unit test.
- A detection with no body is a good call (it looks for every type), so the empty and the null body are not refused on that route.
- Six erasures of one value made at once each got a record and an audit entry; six applications of one proposal at once made one new version: no defect.
- The 429 rate-limit answer cannot be tested yet.
- An erasure still leaves earlier versions, the search index and derived results; KCHSL decides what an erasure must reach (see S180).
- The Python steps of the RDX stories are not built; detection, signing and masking are own stand-ins; the audit chain is still one-at-a-time per tenant.

## Go / no-go
Open until the release closes. The decision is the product owner's.
