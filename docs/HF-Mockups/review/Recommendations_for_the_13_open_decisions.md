# Recommendations for the 13 open decisions (10 Dec 2026)

Written by Deepmindz presales to sit next to the two review documents (`prefilled/`). These are our recommendations, not decisions. The team's answers (S11) decide. Effort remarks are relative; nothing here has been re-priced.

Steer: the build is API-first and the estimate has little spare capacity (+5.4%). So we favour options that add no new screen and no new shell element in Phase 1. Where the signed-off documents disagree, we follow the majority of them.

## Platform review

| # | Recommendation | Why | Alternative and its cost |
|---|---|---|---|
| P-D3 role switcher | No switcher. One account, one role. | The role comes from the sign-in service. The tenant picker (P-D4) already covers a platform administrator helping a tenant. | A header switcher adds a state to both shells. Revisit only if KCHSL has staff who hold both roles. |
| P-D4 tenant picker | One picker on WF-07, WF-08 and the "My pipelines" tab of WF-13. WF-14, WF-16 and WF-18 stay all-tenant with a filter. | WF-07 already has a picker and WF-14 a filter. This wires up what is drawn. | A header picker on every platform screen is a larger shell change. |
| P-D7 who sets retention and branding | The tenant sets branding and retention within plan limits. The platform administrator keeps modules, plan, isolation, region and the "who may change what" switches. Add a platform-set minimum and maximum for retention. | Q-024, W5, CQ-24 and WF-27 say retention is per tenant; only CQ-04 differs. Retention has legal weight, so a floor and ceiling protect the platform. | The platform keeps retention; WF-27 is read-only for the tenant. Simple, but contradicts four documents. |
| P-D8 suspended tenant | The tenant administrator can still sign in. A banner says "Suspended - no new documents or jobs". Upload and re-run are off. Viewing, restore, removal and the audit trail stay. | IBW6 and W5 need the tenant to delete, restore or purge after suspension. The HLD says suspended means no new work, data intact. One banner state. | Refusing sign-in puts the IBW6 document steps on the platform administrator and breaks the workflow as written. |
| P-D9 deletion wait | 30 days, adjustable per tenant. KCHSL confirms the number. | The build needs a number; 30 days matches the document restore period. It is our proposal and stays unconfirmed until KCHSL agrees. | Any other number costs the same. The risk is a legal or contract constraint. |
| P-D10 Onboarding to Active | Active when the first tenant administrator has signed in once. Add Onboarding to the HLD tenant life cycle, or show it as display-only. | No manual step to forget. The HLD has no Onboarding state today. | A manual "set Active" button on the row: cheap, easy to forget. |
| P-D11 workspaces | Not a Phase 1 console screen. Keep the count on WF-04 and the scope in roles, managed through the API. | FR-155 is release 2. The API-first build exposes workspaces anyway. | A workspaces tree adds new screens in both consoles (addendum item). |
| P-D22 tenant export | The tenant administrator may export only its own usage and audit records; each export is recorded in the audit trail. Change the IA wording from "View" to "View and export own". | Both screens already draw the Export button; the IA wording is the outlier. | View-only: remove the buttons. Cheaper, but the tenant loses its own usage report. |

## Tenant review

| # | Recommendation | Why | Alternative and its cost |
|---|---|---|---|
| T-D3 Document Details | A side panel on Documents with Overview, Steps, Versions and Actions. No new page. | WF-28 is in neither IA picture and is not drawn. A full page is about ten states of new work and a change against the estimate. A panel reuses the WF-24 context. | A full page is the cleaner design, but it is a priced addendum. |
| T-D5 access view | Not in Phase 1. | FR-162.4 is release 2 and no permissions are drawn on WF-24 or WF-27. It also depends on T-D3. | A read-only Access tab is small once WF-28 is a page. If T-D3 becomes a full page, take this too. |
| T-D4 lifecycle moves | Show the lifecycle state read-only. Moving between states waits for the later reviewer and publisher screens. | Q-012 puts those screens in a later stream; moving states needs the FR-021.2 transition rules. | Moving states from WF-28 adds a dialog and rule checks. |
| T-D10 retention periods | Seven years and 30 days, set by the tenant, with a confirmation when shortening. The legal adviser confirms the figures (Q-024). | Matches P-D7 and CQ-24. | Other periods cost the same. |
| T-D11 tenant analytics | No new console screen in Phase 1. Keep the Tenant Home tiles and usage figures. Expose the tenant's own analytics through the API now; the screen follows in release 2. | A new screen is new work. Q-076 and HLD 20.1 promise tenants their own figures; the API keeps that promise without a screen. | Adding Analytics to the tenant menu is cleaner for users and is an addendum. |

## Package and checks

- Taking all of the above, no new screen is added in Phase 1; the only new shell element is the tenant picker on three screens. Tenant analytics and the document access view move to release 2. T-D11 and T-D3 are the two to reopen if KCHSL treats either as a must-have; they are also the only two that would need a re-estimate.
- Worth a second look among the 25 pre-filled answers: P-D2 (strong sign-in is our suggestion), P-D14 (key method), P-D18 and P-D26 (providers and engines affect cost; Option B is unpriced), P-D23 (seven-year audit retention has legal weight).
