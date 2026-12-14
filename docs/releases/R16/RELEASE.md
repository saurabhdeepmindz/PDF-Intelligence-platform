# Release R16

**Created 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning.**

## Scope
Epic AIG-01 continued: guardrails and the security pack, built on stand-ins. Two sprints to a release; this sprint opens Release R16.

| Story | Sub-tasks | Sprint |
|---|---|---|
| US-AIG01-012 Guardrails: server rules (API-AIG-15, API-AIG-16) | ST-AIG01-012-BE-01, BE-02, BE-03, BE-04 | S29 |

Next in the suggested order: US-AIG01-013 AI gateway security pack (internal tests), then the AIG console screens last.

## Sprints
S29 (built and closed 14 Dec 2026; see `sprints/S29/test-results/summary.md`).

## Regression gate
| Sprint | Baseline | Closing | Result |
|---|---|---|---|
| S29 | the previous closing run (675 Jest, 268 pytest) | `sprints/S29/test-results/regression/2026-12-14_closing/` | check.sh PASS; 714 Jest passed; 272 pytest passed, 15 skipped |

## Open in this release
- The gateway does not call `checkText` yet: the AI gateway service must check each text before it goes to a provider (input, masking applies) and each answer that comes back (output). The Python step `guardrails_step.py` is not built; it waits for the gateway service.
- Flagging the document for human review (FR-175.4) is returned as `flagForReview` and written to the audit trail; the review queue that shows it belongs to the review module (REV).
- The kinds of content and of personal details are suggestions (abusive language, personal data, credentials, unsafe content; phone, e-mail, card number, national identity number). The word list is small and fixed. KCHSL must say which kinds must be masked and for which tenants (query already raised in the FRD).
- Detection works on patterns: it catches the common shapes and will miss clever ones. Hidden instructions are caught by typical sentences; it is a safeguard, not a guarantee. A person looks at flagged documents.
- Tenants keep their own settings (suggested); the contract names the platform administrator only. A tenant can only make the platform floor stricter and cannot weaken it.
- 429 and audit read-back: as before.

## Go / no-go
Open until the release closes. The decision is the product owner's.
