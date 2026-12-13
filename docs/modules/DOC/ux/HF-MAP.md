# HF map - module DOC

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Written by step 1 (inventory) of `check-hf-fidelity`. Text in blue is suggested and needs confirmation.

## 1. What this is

Every high-fidelity (HF) page of the module, with each state it offers, the story that builds it, the wireframe it came from, the application route and the UX test case. No application screen exists yet, so every row says so. The HF page is the source of truth for look and wording; the UX test opens the HF page and the application at the same size and state and counts differing pixels (limit 0.5 percent of pixels, a colour channel difference over 24 counts). Sizes: desktop 1440 x 900 and mobile 390 x 844.

## 2. Map

| HF file | State | Deep link in the HF page | Application route | Story | Wireframe | UX test case | Sizes | Status |
|---|---|---|---|---|---|---|---|---|
| 03-Tenant-Administrator/HF-TADM-24-documents.html | Documents | #list | {blue}/tenant/documents?state=documents{/blue} | US-DOC01-001 | wf-24-documents.html | UX-TADM-24-documents | 1440x900, 390x844 | No application screen yet |
| 03-Tenant-Administrator/HF-TADM-24-documents.html | Failed only | #failed | {blue}/tenant/documents?state=failed-only{/blue} | US-DOC01-001 | wf-24-documents.html | UX-TADM-24-failed-only | 1440x900, 390x844 | No application screen yet |
| 03-Tenant-Administrator/HF-TADM-24-documents.html | Move to recycle bin | #delete | {blue}/tenant/documents?state=move-to-recycle-bin{/blue} | US-DOC01-001 | wf-24-documents.html | UX-TADM-24-move-to-recycle-bin | 1440x900, 390x844 | No application screen yet |
| 03-Tenant-Administrator/HF-TADM-24-documents.html | Upload a document | #upload | {blue}/tenant/documents?state=upload-a-document{/blue} | US-DOC01-001 | wf-24-documents.html | UX-TADM-24-upload-a-document | 1440x900, 390x844 | No application screen yet |
| 03-Tenant-Administrator/HF-TADM-24-documents.html | No documents yet | #empty | {blue}/tenant/documents?state=no-documents-yet{/blue} | US-DOC01-001 | wf-24-documents.html | UX-TADM-24-no-documents-yet | 1440x900, 390x844 | No application screen yet |
| 03-Tenant-Administrator/HF-TADM-24-documents.html | Loading | #loading | {blue}/tenant/documents?state=loading{/blue} | US-DOC01-001 | wf-24-documents.html | UX-TADM-24-loading | 1440x900, 390x844 | No application screen yet |
| 03-Tenant-Administrator/HF-TADM-24-documents.html | Delete refused (legal hold) | #hold-refused | {blue}/tenant/documents?state=delete-refused-legal-hold{/blue} | US-DOC01-001 | wf-24-documents.html | UX-TADM-24-delete-refused-legal-hold | 1440x900, 390x844 | No application screen yet |
| 03-Tenant-Administrator/HF-TADM-24-documents.html | Re-run limit reached | #rerun-limit | {blue}/tenant/documents?state=re-run-limit-reached{/blue} | US-DOC01-001 | wf-24-documents.html | UX-TADM-24-re-run-limit-reached | 1440x900, 390x844 | No application screen yet |
| 03-Tenant-Administrator/HF-TADM-24-documents.html | Tenant suspended | #suspended | {blue}/tenant/documents?state=tenant-suspended{/blue} | US-DOC01-001 | wf-24-documents.html | UX-TADM-24-tenant-suspended | 1440x900, 390x844 | No application screen yet |
| 03-Tenant-Administrator/HF-TADM-24-documents.html | Panel - details | #doc-details | {blue}/tenant/documents?state=panel-details{/blue} | US-DOC01-001 | wf-24-documents.html | UX-TADM-24-panel-details | 1440x900, 390x844 | No application screen yet |
| 03-Tenant-Administrator/HF-TADM-24-documents.html | Panel - processing | #doc-processing | {blue}/tenant/documents?state=panel-processing{/blue} | US-DOC01-001 | wf-24-documents.html | UX-TADM-24-panel-processing | 1440x900, 390x844 | No application screen yet |
| 03-Tenant-Administrator/HF-TADM-24-documents.html | Panel - failed | #doc-failed | {blue}/tenant/documents?state=panel-failed{/blue} | US-DOC01-001 | wf-24-documents.html | UX-TADM-24-panel-failed | 1440x900, 390x844 | No application screen yet |
| 03-Tenant-Administrator/HF-TADM-24-documents.html | Panel - re-run limit reached | #doc-rerun-limit | {blue}/tenant/documents?state=panel-re-run-limit-reached{/blue} | US-DOC01-001 | wf-24-documents.html | UX-TADM-24-panel-re-run-limit-reached | 1440x900, 390x844 | No application screen yet |
| 03-Tenant-Administrator/HF-TADM-24-documents.html | Panel - versions | #doc-versions | {blue}/tenant/documents?state=panel-versions{/blue} | US-DOC01-001 | wf-24-documents.html | UX-TADM-24-panel-versions | 1440x900, 390x844 | No application screen yet |
| 03-Tenant-Administrator/HF-TADM-24-documents.html | Panel - on legal hold | #doc-on-hold | {blue}/tenant/documents?state=panel-on-legal-hold{/blue} | US-DOC01-001 | wf-24-documents.html | UX-TADM-24-panel-on-legal-hold | 1440x900, 390x844 | No application screen yet |
| 03-Tenant-Administrator/HF-TADM-24-documents.html | Panel - in the recycle bin | #doc-in-bin | {blue}/tenant/documents?state=panel-in-the-recycle-bin{/blue} | US-DOC01-001 | wf-24-documents.html | UX-TADM-24-panel-in-the-recycle-bin | 1440x900, 390x844 | No application screen yet |
| 03-Tenant-Administrator/HF-TADM-24-documents.html | Panel - not found | #doc-not-found | {blue}/tenant/documents?state=panel-not-found{/blue} | US-DOC01-001 | wf-24-documents.html | UX-TADM-24-panel-not-found | 1440x900, 390x844 | No application screen yet |
| 03-Tenant-Administrator/HF-TADM-24-documents.html | Confirm re-run | #doc-confirm-rerun | {blue}/tenant/documents?state=confirm-re-run{/blue} | US-DOC01-001 | wf-24-documents.html | UX-TADM-24-confirm-re-run | 1440x900, 390x844 | No application screen yet |
| 03-Tenant-Administrator/HF-TADM-24-documents.html | Confirm legal hold | #doc-confirm-hold | {blue}/tenant/documents?state=confirm-legal-hold{/blue} | US-DOC01-001 | wf-24-documents.html | UX-TADM-24-confirm-legal-hold | 1440x900, 390x844 | No application screen yet |
| 03-Tenant-Administrator/HF-TADM-24-documents.html | Confirm move to recycle bin | #doc-confirm-delete | {blue}/tenant/documents?state=confirm-move-to-recycle-bin{/blue} | US-DOC01-001 | wf-24-documents.html | UX-TADM-24-confirm-move-to-recycle-bin | 1440x900, 390x844 | No application screen yet |
| 03-Tenant-Administrator/HF-TADM-27-retention-and-recycle-bin.html | Policy | #policy | {blue}/tenant/retention-and-recycle-bin?state=policy{/blue} | US-DOC01-002 | wf-27-retention-and-recycle-bin.html | UX-TADM-27-policy | 1440x900, 390x844 | No application screen yet |
| 03-Tenant-Administrator/HF-TADM-27-retention-and-recycle-bin.html | Due to be removed | #due | {blue}/tenant/retention-and-recycle-bin?state=due-to-be-removed{/blue} | US-DOC01-002 | wf-27-retention-and-recycle-bin.html | UX-TADM-27-due-to-be-removed | 1440x900, 390x844 | No application screen yet |
| 03-Tenant-Administrator/HF-TADM-27-retention-and-recycle-bin.html | Recycle bin | #bin | {blue}/tenant/retention-and-recycle-bin?state=recycle-bin{/blue} | US-DOC01-002 | wf-27-retention-and-recycle-bin.html | UX-TADM-27-recycle-bin | 1440x900, 390x844 | No application screen yet |
| 03-Tenant-Administrator/HF-TADM-27-retention-and-recycle-bin.html | Shorten the period | #shorten-confirm | {blue}/tenant/retention-and-recycle-bin?state=shorten-the-period{/blue} | US-DOC01-002 | wf-27-retention-and-recycle-bin.html | UX-TADM-27-shorten-the-period | 1440x900, 390x844 | No application screen yet |
| 03-Tenant-Administrator/HF-TADM-27-retention-and-recycle-bin.html | Restore confirmation | #restore-confirm | {blue}/tenant/retention-and-recycle-bin?state=restore-confirmation{/blue} | US-DOC01-002 | wf-27-retention-and-recycle-bin.html | UX-TADM-27-restore-confirmation | 1440x900, 390x844 | No application screen yet |
| 03-Tenant-Administrator/HF-TADM-27-retention-and-recycle-bin.html | Restore no longer possible | #restore-expired | {blue}/tenant/retention-and-recycle-bin?state=restore-no-longer-possible{/blue} | US-DOC01-002 | wf-27-retention-and-recycle-bin.html | UX-TADM-27-restore-no-longer-possible | 1440x900, 390x844 | No application screen yet |
| 03-Tenant-Administrator/HF-TADM-27-retention-and-recycle-bin.html | Removal refused (legal hold) | #hold-refused | {blue}/tenant/retention-and-recycle-bin?state=removal-refused-legal-hold{/blue} | US-DOC01-002 | wf-27-retention-and-recycle-bin.html | UX-TADM-27-removal-refused-legal-hold | 1440x900, 390x844 | No application screen yet |
| 03-Tenant-Administrator/HF-TADM-27-retention-and-recycle-bin.html | Remove for good | #purge-confirm | {blue}/tenant/retention-and-recycle-bin?state=remove-for-good{/blue} | US-DOC01-002 | wf-27-retention-and-recycle-bin.html | UX-TADM-27-remove-for-good | 1440x900, 390x844 | No application screen yet |
| 03-Tenant-Administrator/HF-TADM-27-retention-and-recycle-bin.html | Nothing due to be removed | #due-empty | {blue}/tenant/retention-and-recycle-bin?state=nothing-due-to-be-removed{/blue} | US-DOC01-002 | wf-27-retention-and-recycle-bin.html | UX-TADM-27-nothing-due-to-be-removed | 1440x900, 390x844 | No application screen yet |
| 03-Tenant-Administrator/HF-TADM-27-retention-and-recycle-bin.html | Recycle bin empty | #bin-empty | {blue}/tenant/retention-and-recycle-bin?state=recycle-bin-empty{/blue} | US-DOC01-002 | wf-27-retention-and-recycle-bin.html | UX-TADM-27-recycle-bin-empty | 1440x900, 390x844 | No application screen yet |
| 03-Tenant-Administrator/HF-TADM-27-retention-and-recycle-bin.html | Tenant suspended | #suspended | {blue}/tenant/retention-and-recycle-bin?state=tenant-suspended{/blue} | US-DOC01-002 | wf-27-retention-and-recycle-bin.html | UX-TADM-27-tenant-suspended | 1440x900, 390x844 | No application screen yet |

## 3. Coming soon register

| Feature | HF page | Linked from | Built by | Status |
|---|---|---|---|---|
| Document Details (WF-28; customer query CQ-25 open) | none yet (a placeholder wireframe exists) | Documents, row action Open | {blue}A later release; the design has no HF page for it{/blue} | Open |

The application shows the Coming soon page at `/coming-soon?feature=document-details` with a button back to Documents until the real page replaces it. A journey proves that the placeholder opens and leads back.

## 4. Open points

1. The routes are suggestions; the application structure (Next.js app router, routes by shell) fixes them.
2. Dynamic text (clock, reference numbers) will be fixed or masked when the screens are built; the reason is written beside each mask.
3. The HF stylesheets are not yet ported into the front end (step 2); no front end exists.
4. UX decisions (`UX-ACC-nn`) appear only after the first comparison.

