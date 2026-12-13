# HF-Mockups review - Phase A (2026-12-10)

Phase A (per-IA gap review) of `create-high-fidelity-mockups` for the PDF Intelligence Platform. Phase B (building the HF screens) has not started. The wireframes, FRD, HLD and SOW-HTML are the S08 baseline and were not changed, so findings that need no decision are listed as gaps "No input needed - will be built in the high-fidelity screens" with what the HF build will add.

| | Platform Administrator (V05, A3, PADM, letter P) | Tenant Administrator (V06, A4, TADM, letter T) |
|---|---|---|
| Workflows checked | 18 (W19-W32, W34, IBW1, IBW5, IBW6) | 15 (W5, W15, W16, W19, W20, W21, W23, W24, W25, W30, W31, IBW1, IBW3, IBW5, IBW6) |
| Screens | 20 (WF-02, 04-22) + login set | 12 + WF-28 gap screen + login set |
| Gaps, no input needed (P-G / T-G) | 24 | 19 |
| Decisions (P-D / T-D) | 27 (19 are CQ-01..19; CQ-02 closed by CQ-13) | 13 (CQ-16, 20-25 plus 7 new) |

Documents: `PDFIntelligence_Platform-Administrator_Wireframe_Review_2026-12-10.docx`, `PDFIntelligence_Tenant-Administrator_Wireframe_Review_2026-12-10.docx`; sources in `src/` (`*_review.json`). Team answers come back with a suffix (initials) and are read with `review_doc.py answers`.

Decisions both reviews share (asked once, in the Platform review; the Tenant review refers to them): P-D1 login and landing, P-D3 role switcher, P-D4 tenant picker on shared screens, P-D5 standard roles (CQ-03), P-D7 who may change which settings and retention (CQ-04, conflicts with CQ-24), P-D8 suspended tenant, P-D9 deletion waiting period, P-D11 workspaces, P-D14 key method (CQ-06), P-D16 pipelines (CQ-08), P-D17 retries (CQ-09), P-D21 billing format (CQ-14), P-D22 tenant export, P-D23 audit retention (CQ-15). The Platform review in turn refers to T-D11 (tenant analytics), T-D5 (access check) and T-D3 (WF-28).

Tracker: no project tracker workbook with TODO / Change_Log sheets exists (only `docs/Pipeline/PDFINT_Skill-Pipeline-Tracker.xlsx`, the skill-run list, which is a different workbook). None was created; add the TODO "Platform / Tenant Administrator review - team input" (Source = P-D1..P-D27, T-D1..T-D13) when a tracker is set up.

## Pre-filled copies (2026-12-10)
`prefilled/` holds the same two reviews with the suggested ("Accepted") answer already written in the Team input cell of 25 decisions (Platform 18, Tenant 7), each marked "Pre-filled: Deepmindz presales' recommended answer, not an answer from KCHSL or the product owner". The originals above are unchanged. Sources are in `prefilled/src/`; read answers back with `review_doc.py answers`.
Left open on purpose (need a real choice): P-D3, P-D4 (shell changes), P-D7, P-D10... see list: P-D3, P-D4, P-D7, P-D8, P-D9, P-D10, P-D11, P-D22, T-D3, T-D4, T-D5, T-D10, T-D11. Reasons: they change scope or add a screen, conflict with another document (retention owner, suspended tenant, tenant export, lifecycle moves), or are our own proposals (30-day deletion wait, Active on first sign-in). P-D27 and T-D13 (the bell) have no options and stay as drafted suggestions.
