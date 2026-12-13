# HF map - module ADM

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Written by step 1 (inventory) of `check-hf-fidelity`. Text in blue is suggested and needs confirmation.

## 1. What this is

Every high-fidelity (HF) page of the module, with each state it offers, the story that builds it, the wireframe it came from, the application route and the UX test case. No application screen exists yet, so every row says so. The HF page is the source of truth for look and wording; the UX test opens the HF page and the application at the same size and state and counts differing pixels (limit 0.5 percent of pixels, a colour channel difference over 24 counts). Sizes: desktop 1440 x 900 and mobile 390 x 844.

## 2. Map

| HF file | State | Deep link in the HF page | Application route | Story | Wireframe | UX test case | Sizes | Status |
|---|---|---|---|---|---|---|---|---|
| 02-Platform-Administrator/HF-PADM-02-platform-dashboard.html | Normal | #normal | {blue}/platform/platform-dashboard?state=normal{/blue} | US-ADM01-001 | wf-02-platform-dashboard.html | UX-PADM-02-normal | 1440x900, 390x844 | No application screen yet |
| 02-Platform-Administrator/HF-PADM-02-platform-dashboard.html | With an open alert | #alert | {blue}/platform/platform-dashboard?state=with-an-open-alert{/blue} | US-ADM01-001 | wf-02-platform-dashboard.html | UX-PADM-02-with-an-open-alert | 1440x900, 390x844 | No application screen yet |
| 02-Platform-Administrator/HF-PADM-02-platform-dashboard.html | No tenants yet | #empty | {blue}/platform/platform-dashboard?state=no-tenants-yet{/blue} | US-ADM01-001 | wf-02-platform-dashboard.html | UX-PADM-02-no-tenants-yet | 1440x900, 390x844 | No application screen yet |
| 02-Platform-Administrator/HF-PADM-02-platform-dashboard.html | Loading | #loading | {blue}/platform/platform-dashboard?state=loading{/blue} | US-ADM01-001 | wf-02-platform-dashboard.html | UX-PADM-02-loading | 1440x900, 390x844 | No application screen yet |
| 02-Platform-Administrator/HF-PADM-02-platform-dashboard.html | Access denied | #denied | {blue}/platform/platform-dashboard?state=access-denied{/blue} | US-ADM01-001 | wf-02-platform-dashboard.html | UX-PADM-02-access-denied | 1440x900, 390x844 | No application screen yet |
| 02-Platform-Administrator/HF-PADM-17-health-and-status.html | Normal | #normal | {blue}/platform/health-and-status?state=normal{/blue} | US-ADM01-002 | wf-17-health-and-status.html | UX-PADM-17-normal | 1440x900, 390x844 | No application screen yet |
| 02-Platform-Administrator/HF-PADM-17-health-and-status.html | Alert | #alert | {blue}/platform/health-and-status?state=alert{/blue} | US-ADM01-002 | wf-17-health-and-status.html | UX-PADM-17-alert | 1440x900, 390x844 | No application screen yet |
| 02-Platform-Administrator/HF-PADM-17-health-and-status.html | Alert limits | #thresholds | {blue}/platform/health-and-status?state=alert-limits{/blue} | US-ADM01-002 | wf-17-health-and-status.html | UX-PADM-17-alert-limits | 1440x900, 390x844 | No application screen yet |
| 02-Platform-Administrator/HF-PADM-17-health-and-status.html | Service down | #service-down | {blue}/platform/health-and-status?state=service-down{/blue} | US-ADM01-002 | wf-17-health-and-status.html | UX-PADM-17-service-down | 1440x900, 390x844 | No application screen yet |
| 02-Platform-Administrator/HF-PADM-17-health-and-status.html | Loading | #loading | {blue}/platform/health-and-status?state=loading{/blue} | US-ADM01-002 | wf-17-health-and-status.html | UX-PADM-17-loading | 1440x900, 390x844 | No application screen yet |
| 03-Tenant-Administrator/HF-TADM-03-tenant-home.html | Normal | #normal | {blue}/tenant/tenant-home?state=normal{/blue} | US-ADM01-003 | wf-03-tenant-home.html | UX-TADM-03-normal | 1440x900, 390x844 | No application screen yet |
| 03-Tenant-Administrator/HF-TADM-03-tenant-home.html | New tenant, nothing yet | #empty | {blue}/tenant/tenant-home?state=new-tenant-nothing-yet{/blue} | US-ADM01-003 | wf-03-tenant-home.html | UX-TADM-03-new-tenant-nothing-yet | 1440x900, 390x844 | No application screen yet |
| 03-Tenant-Administrator/HF-TADM-03-tenant-home.html | Loading | #loading | {blue}/tenant/tenant-home?state=loading{/blue} | US-ADM01-003 | wf-03-tenant-home.html | UX-TADM-03-loading | 1440x900, 390x844 | No application screen yet |
| 03-Tenant-Administrator/HF-TADM-03-tenant-home.html | Access denied | #denied | {blue}/tenant/tenant-home?state=access-denied{/blue} | US-ADM01-003 | wf-03-tenant-home.html | UX-TADM-03-access-denied | 1440x900, 390x844 | No application screen yet |
| 03-Tenant-Administrator/HF-TADM-03-tenant-home.html | Tenant suspended | #suspended | {blue}/tenant/tenant-home?state=tenant-suspended{/blue} | US-ADM01-003 | wf-03-tenant-home.html | UX-TADM-03-tenant-suspended | 1440x900, 390x844 | No application screen yet |
| 03-Tenant-Administrator/HF-TADM-23-tenant-settings-and-branding.html | Branding | #branding | {blue}/tenant/tenant-settings-and-branding?state=branding{/blue} | US-ADM01-004 | wf-23-tenant-settings-and-branding.html | UX-TADM-23-branding | 1440x900, 390x844 | No application screen yet |
| 03-Tenant-Administrator/HF-TADM-23-tenant-settings-and-branding.html | Limits | #limits | {blue}/tenant/tenant-settings-and-branding?state=limits{/blue} | US-ADM01-004 | wf-23-tenant-settings-and-branding.html | UX-TADM-23-limits | 1440x900, 390x844 | No application screen yet |
| 03-Tenant-Administrator/HF-TADM-23-tenant-settings-and-branding.html | Feedback types | #types | {blue}/tenant/tenant-settings-and-branding?state=feedback-types{/blue} | US-ADM01-004 | wf-23-tenant-settings-and-branding.html | UX-TADM-23-feedback-types | 1440x900, 390x844 | No application screen yet |
| 03-Tenant-Administrator/HF-TADM-23-tenant-settings-and-branding.html | Feedback statuses | #statuses | {blue}/tenant/tenant-settings-and-branding?state=feedback-statuses{/blue} | US-ADM01-004 | wf-23-tenant-settings-and-branding.html | UX-TADM-23-feedback-statuses | 1440x900, 390x844 | No application screen yet |
| 03-Tenant-Administrator/HF-TADM-23-tenant-settings-and-branding.html | Unsaved changes warning | #unsaved | {blue}/tenant/tenant-settings-and-branding?state=unsaved-changes-warning{/blue} | US-ADM01-004 | wf-23-tenant-settings-and-branding.html | UX-TADM-23-unsaved-changes-warning | 1440x900, 390x844 | No application screen yet |
| 03-Tenant-Administrator/HF-TADM-23-tenant-settings-and-branding.html | Logo file too large | #file-too-large | {blue}/tenant/tenant-settings-and-branding?state=logo-file-too-large{/blue} | US-ADM01-004 | wf-23-tenant-settings-and-branding.html | UX-TADM-23-logo-file-too-large | 1440x900, 390x844 | No application screen yet |
| 03-Tenant-Administrator/HF-TADM-23-tenant-settings-and-branding.html | Limit above the plan | #limit-above-plan | {blue}/tenant/tenant-settings-and-branding?state=limit-above-the-plan{/blue} | US-ADM01-004 | wf-23-tenant-settings-and-branding.html | UX-TADM-23-limit-above-the-plan | 1440x900, 390x844 | No application screen yet |
| 03-Tenant-Administrator/HF-TADM-23-tenant-settings-and-branding.html | Tenant suspended | #suspended | {blue}/tenant/tenant-settings-and-branding?state=tenant-suspended{/blue} | US-ADM01-004 | wf-23-tenant-settings-and-branding.html | UX-TADM-23-tenant-suspended | 1440x900, 390x844 | No application screen yet |

## 3. Coming soon register

No line. Every menu item of the information architecture opens a built screen, and this module's design shows no screen, menu item, button or bell that a later release builds.

## 4. Open points

1. The routes are suggestions; the application structure (Next.js app router, routes by shell) fixes them.
2. Dynamic text (clock, reference numbers) will be fixed or masked when the screens are built; the reason is written beside each mask.
3. The HF stylesheets are not yet ported into the front end (step 2); no front end exists.
4. UX decisions (`UX-ACC-nn`) appear only after the first comparison.

