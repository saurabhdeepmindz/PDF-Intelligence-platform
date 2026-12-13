# HF map - module TEN

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Written by step 1 (inventory) of `check-hf-fidelity`. Text in blue is suggested and needs confirmation.

## 1. What this is

Every high-fidelity (HF) page of the module, with each state it offers, the story that builds it, the wireframe it came from, the application route and the UX test case. No application screen exists yet, so every row says so. The HF page is the source of truth for look and wording; the UX test opens the HF page and the application at the same size and state and counts differing pixels (limit 0.5 percent of pixels, a colour channel difference over 24 counts). Sizes: desktop 1440 x 900 and mobile 390 x 844.

## 2. Map

| HF file | State | Deep link in the HF page | Application route | Story | Wireframe | UX test case | Sizes | Status |
|---|---|---|---|---|---|---|---|---|
| 02-Platform-Administrator/HF-PADM-04-tenants.html | Tenant list | #list | {blue}/platform/tenants?state=tenant-list{/blue} | US-TEN01-001 | wf-04-tenants.html | UX-PADM-04-tenant-list | 1440x900, 390x844 | No application screen yet |
| 02-Platform-Administrator/HF-PADM-04-tenants.html | New tenant | #create | {blue}/platform/tenants?state=new-tenant{/blue} | US-TEN01-001 | wf-04-tenants.html | UX-PADM-04-new-tenant | 1440x900, 390x844 | No application screen yet |
| 02-Platform-Administrator/HF-PADM-04-tenants.html | Suspend a tenant | #suspend | {blue}/platform/tenants?state=suspend-a-tenant{/blue} | US-TEN01-001 | wf-04-tenants.html | UX-PADM-04-suspend-a-tenant | 1440x900, 390x844 | No application screen yet |
| 02-Platform-Administrator/HF-PADM-04-tenants.html | Delete a tenant | #delete | {blue}/platform/tenants?state=delete-a-tenant{/blue} | US-TEN01-001 | wf-04-tenants.html | UX-PADM-04-delete-a-tenant | 1440x900, 390x844 | No application screen yet |
| 02-Platform-Administrator/HF-PADM-04-tenants.html | Name already exists | #create-duplicate | {blue}/platform/tenants?state=name-already-exists{/blue} | US-TEN01-001 | wf-04-tenants.html | UX-PADM-04-name-already-exists | 1440x900, 390x844 | No application screen yet |
| 02-Platform-Administrator/HF-PADM-04-tenants.html | Tier or region not available | #create-unavailable | {blue}/platform/tenants?state=tier-or-region-not-available{/blue} | US-TEN01-001 | wf-04-tenants.html | UX-PADM-04-tier-or-region-not-available | 1440x900, 390x844 | No application screen yet |
| 02-Platform-Administrator/HF-PADM-04-tenants.html | Resume a tenant | #resume | {blue}/platform/tenants?state=resume-a-tenant{/blue} | US-TEN01-001 | wf-04-tenants.html | UX-PADM-04-resume-a-tenant | 1440x900, 390x844 | No application screen yet |
| 02-Platform-Administrator/HF-PADM-04-tenants.html | Tenant created | #created | {blue}/platform/tenants?state=tenant-created{/blue} | US-TEN01-001 | wf-04-tenants.html | UX-PADM-04-tenant-created | 1440x900, 390x844 | No application screen yet |
| 02-Platform-Administrator/HF-PADM-04-tenants.html | Invitation sent again | #invite-sent | {blue}/platform/tenants?state=invitation-sent-again{/blue} | US-TEN01-001 | wf-04-tenants.html | UX-PADM-04-invitation-sent-again | 1440x900, 390x844 | No application screen yet |
| 02-Platform-Administrator/HF-PADM-04-tenants.html | Tenant being deleted (waiting period) | #deleting | {blue}/platform/tenants?state=tenant-being-deleted-waiting-period{/blue} | US-TEN01-001 | wf-04-tenants.html | UX-PADM-04-tenant-being-deleted-waiting-period | 1440x900, 390x844 | No application screen yet |
| 02-Platform-Administrator/HF-PADM-04-tenants.html | Cancel a deletion | #cancel-delete | {blue}/platform/tenants?state=cancel-a-deletion{/blue} | US-TEN01-001 | wf-04-tenants.html | UX-PADM-04-cancel-a-deletion | 1440x900, 390x844 | No application screen yet |
| 02-Platform-Administrator/HF-PADM-04-tenants.html | No tenants yet | #empty | {blue}/platform/tenants?state=no-tenants-yet{/blue} | US-TEN01-001 | wf-04-tenants.html | UX-PADM-04-no-tenants-yet | 1440x900, 390x844 | No application screen yet |
| 02-Platform-Administrator/HF-PADM-05-tenant-configuration.html | Settings | #settings | {blue}/platform/tenant-configuration?state=settings{/blue} | US-TEN01-002 | wf-05-tenant-configuration.html | UX-PADM-05-settings | 1440x900, 390x844 | No application screen yet |
| 02-Platform-Administrator/HF-PADM-05-tenant-configuration.html | Change history | #history | {blue}/platform/tenant-configuration?state=change-history{/blue} | US-TEN01-002 | wf-05-tenant-configuration.html | UX-PADM-05-change-history | 1440x900, 390x844 | No application screen yet |
| 02-Platform-Administrator/HF-PADM-05-tenant-configuration.html | Unsaved changes | #unsaved | {blue}/platform/tenant-configuration?state=unsaved-changes{/blue} | US-TEN01-002 | wf-05-tenant-configuration.html | UX-PADM-05-unsaved-changes | 1440x900, 390x844 | No application screen yet |
| 02-Platform-Administrator/HF-PADM-05-tenant-configuration.html | Values need a correction | #invalid | {blue}/platform/tenant-configuration?state=values-need-a-correction{/blue} | US-TEN01-002 | wf-05-tenant-configuration.html | UX-PADM-05-values-need-a-correction | 1440x900, 390x844 | No application screen yet |
| 02-Platform-Administrator/HF-PADM-05-tenant-configuration.html | Tenant being deleted (read only) | #read-only | {blue}/platform/tenant-configuration?state=tenant-being-deleted-read-only{/blue} | US-TEN01-002 | wf-05-tenant-configuration.html | UX-PADM-05-tenant-being-deleted-read-only | 1440x900, 390x844 | No application screen yet |
| 02-Platform-Administrator/HF-PADM-06-isolation-keys-and-region.html | Overview | #overview | {blue}/platform/isolation-keys-and-region?state=overview{/blue} | US-TEN01-003 | wf-06-isolation-keys-and-region.html | UX-PADM-06-overview | 1440x900, 390x844 | No application screen yet |
| 02-Platform-Administrator/HF-PADM-06-isolation-keys-and-region.html | Withdraw a key | #withdraw | {blue}/platform/isolation-keys-and-region?state=withdraw-a-key{/blue} | US-TEN01-003 | wf-06-isolation-keys-and-region.html | UX-PADM-06-withdraw-a-key | 1440x900, 390x844 | No application screen yet |
| 02-Platform-Administrator/HF-PADM-06-isolation-keys-and-region.html | Add a key | #add-key | {blue}/platform/isolation-keys-and-region?state=add-a-key{/blue} | US-TEN01-003 | wf-06-isolation-keys-and-region.html | UX-PADM-06-add-a-key | 1440x900, 390x844 | No application screen yet |
| 02-Platform-Administrator/HF-PADM-06-isolation-keys-and-region.html | Key test failed | #key-test-failed | {blue}/platform/isolation-keys-and-region?state=key-test-failed{/blue} | US-TEN01-003 | wf-06-isolation-keys-and-region.html | UX-PADM-06-key-test-failed | 1440x900, 390x844 | No application screen yet |
| 02-Platform-Administrator/HF-PADM-06-isolation-keys-and-region.html | Plan a tier move | #plan-move | {blue}/platform/isolation-keys-and-region?state=plan-a-tier-move{/blue} | US-TEN01-003 | wf-06-isolation-keys-and-region.html | UX-PADM-06-plan-a-tier-move | 1440x900, 390x844 | No application screen yet |
| 02-Platform-Administrator/HF-PADM-06-isolation-keys-and-region.html | Change region | #region-change | {blue}/platform/isolation-keys-and-region?state=change-region{/blue} | US-TEN01-003 | wf-06-isolation-keys-and-region.html | UX-PADM-06-change-region | 1440x900, 390x844 | No application screen yet |

## 3. Coming soon register

No line. Every menu item of the information architecture opens a built screen, and this module's design shows no screen, menu item, button or bell that a later release builds.

## 4. Open points

1. The routes are suggestions; the application structure (Next.js app router, routes by shell) fixes them.
2. Dynamic text (clock, reference numbers) will be fixed or masked when the screens are built; the reason is written beside each mask.
3. The HF stylesheets are not yet ported into the front end (step 2); no front end exists.
4. UX decisions (`UX-ACC-nn`) appear only after the first comparison.

