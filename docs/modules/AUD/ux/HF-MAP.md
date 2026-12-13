# HF map - module AUD

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Written by step 1 (inventory) of `check-hf-fidelity`. Text in blue is suggested and needs confirmation.

## 1. What this is

Every high-fidelity (HF) page of the module, with each state it offers, the story that builds it, the wireframe it came from, the application route and the UX test case. No application screen exists yet, so every row says so. The HF page is the source of truth for look and wording; the UX test opens the HF page and the application at the same size and state and counts differing pixels (limit 0.5 percent of pixels, a colour channel difference over 24 counts). Sizes: desktop 1440 x 900 and mobile 390 x 844.

## 2. Map

| HF file | State | Deep link in the HF page | Application route | Story | Wireframe | UX test case | Sizes | Status |
|---|---|---|---|---|---|---|---|---|
| 02-Platform-Administrator/HF-PADM-18-audit-trail.html | All records | #normal | {blue}/platform/audit-trail?state=all-records{/blue} | US-AUD01-001 | wf-18-audit-trail.html | UX-PADM-18-all-records | 1440x900, 390x844 | No application screen yet |
| 02-Platform-Administrator/HF-PADM-18-audit-trail.html | Filtered | #filtered | {blue}/platform/audit-trail?state=filtered{/blue} | US-AUD01-001 | wf-18-audit-trail.html | UX-PADM-18-filtered | 1440x900, 390x844 | No application screen yet |
| 02-Platform-Administrator/HF-PADM-18-audit-trail.html | No results | #empty | {blue}/platform/audit-trail?state=no-results{/blue} | US-AUD01-001 | wf-18-audit-trail.html | UX-PADM-18-no-results | 1440x900, 390x844 | No application screen yet |
| 02-Platform-Administrator/HF-PADM-18-audit-trail.html | Loading | #loading | {blue}/platform/audit-trail?state=loading{/blue} | US-AUD01-001 | wf-18-audit-trail.html | UX-PADM-18-loading | 1440x900, 390x844 | No application screen yet |
| 02-Platform-Administrator/HF-PADM-18-audit-trail.html | Record (read-only drawer) | #record | {blue}/platform/audit-trail?state=record-read-only-drawer{/blue} | US-AUD01-001 | wf-18-audit-trail.html | UX-PADM-18-record-read-only-drawer | 1440x900, 390x844 | No application screen yet |
| 02-Platform-Administrator/HF-PADM-19-analytics.html | Processing | #processing | {blue}/platform/analytics?state=processing{/blue} | US-AUD01-002 | wf-19-analytics.html | UX-PADM-19-processing | 1440x900, 390x844 | No application screen yet |
| 02-Platform-Administrator/HF-PADM-19-analytics.html | Quality | #quality | {blue}/platform/analytics?state=quality{/blue} | US-AUD01-002 | wf-19-analytics.html | UX-PADM-19-quality | 1440x900, 390x844 | No application screen yet |
| 02-Platform-Administrator/HF-PADM-19-analytics.html | Engagement | #engagement | {blue}/platform/analytics?state=engagement{/blue} | US-AUD01-002 | wf-19-analytics.html | UX-PADM-19-engagement | 1440x900, 390x844 | No application screen yet |
| 02-Platform-Administrator/HF-PADM-19-analytics.html | Monitoring export | #export | {blue}/platform/analytics?state=monitoring-export{/blue} | US-AUD01-002 | wf-19-analytics.html | UX-PADM-19-monitoring-export | 1440x900, 390x844 | No application screen yet |
| 02-Platform-Administrator/HF-PADM-19-analytics.html | No data yet | #no-data | {blue}/platform/analytics?state=no-data-yet{/blue} | US-AUD01-002 | wf-19-analytics.html | UX-PADM-19-no-data-yet | 1440x900, 390x844 | No application screen yet |
| 03-Tenant-Administrator/HF-TADM-18-audit-trail.html | All records | #normal | {blue}/tenant/audit-trail?state=all-records{/blue} | US-AUD01-003 | wf-18-audit-trail.html | UX-TADM-18-all-records | 1440x900, 390x844 | No application screen yet |
| 03-Tenant-Administrator/HF-TADM-18-audit-trail.html | Filtered | #filtered | {blue}/tenant/audit-trail?state=filtered{/blue} | US-AUD01-003 | wf-18-audit-trail.html | UX-TADM-18-filtered | 1440x900, 390x844 | No application screen yet |
| 03-Tenant-Administrator/HF-TADM-18-audit-trail.html | No results | #empty | {blue}/tenant/audit-trail?state=no-results{/blue} | US-AUD01-003 | wf-18-audit-trail.html | UX-TADM-18-no-results | 1440x900, 390x844 | No application screen yet |
| 03-Tenant-Administrator/HF-TADM-18-audit-trail.html | Loading | #loading | {blue}/tenant/audit-trail?state=loading{/blue} | US-AUD01-003 | wf-18-audit-trail.html | UX-TADM-18-loading | 1440x900, 390x844 | No application screen yet |
| 03-Tenant-Administrator/HF-TADM-18-audit-trail.html | Record (read-only drawer) | #record | {blue}/tenant/audit-trail?state=record-read-only-drawer{/blue} | US-AUD01-003 | wf-18-audit-trail.html | UX-TADM-18-record-read-only-drawer | 1440x900, 390x844 | No application screen yet |
| 03-Tenant-Administrator/HF-TADM-18-audit-trail.html | Tenant suspended | #suspended | {blue}/tenant/audit-trail?state=tenant-suspended{/blue} | US-AUD01-003 | wf-18-audit-trail.html | UX-TADM-18-tenant-suspended | 1440x900, 390x844 | No application screen yet |

## 3. Coming soon register

No line. Every menu item of the information architecture opens a built screen, and this module's design shows no screen, menu item, button or bell that a later release builds.

## 4. Open points

1. The routes are suggestions; the application structure (Next.js app router, routes by shell) fixes them.
2. Dynamic text (clock, reference numbers) will be fixed or masked when the screens are built; the reason is written beside each mask.
3. The HF stylesheets are not yet ported into the front end (step 2); no front end exists.
4. UX decisions (`UX-ACC-nn`) appear only after the first comparison.

