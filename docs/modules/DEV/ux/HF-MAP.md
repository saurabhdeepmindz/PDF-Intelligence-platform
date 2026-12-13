# HF map - module DEV

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Written by step 1 (inventory) of `check-hf-fidelity`. Text in blue is suggested and needs confirmation.

## 1. What this is

Every high-fidelity (HF) page of the module, with each state it offers, the story that builds it, the wireframe it came from, the application route and the UX test case. No application screen exists yet, so every row says so. The HF page is the source of truth for look and wording; the UX test opens the HF page and the application at the same size and state and counts differing pixels (limit 0.5 percent of pixels, a colour channel difference over 24 counts). Sizes: desktop 1440 x 900 and mobile 390 x 844.

## 2. Map

| HF file | State | Deep link in the HF page | Application route | Story | Wireframe | UX test case | Sizes | Status |
|---|---|---|---|---|---|---|---|---|
| 02-Platform-Administrator/HF-PADM-20-developer-portal.html | Guides | #guides | {blue}/platform/developer-portal?state=guides{/blue} | US-DEV01-001 | wf-20-developer-portal.html | UX-PADM-20-guides | 1440x900, 390x844 | No application screen yet |
| 02-Platform-Administrator/HF-PADM-20-developer-portal.html | Sandbox | #sandbox | {blue}/platform/developer-portal?state=sandbox{/blue} | US-DEV01-001 | wf-20-developer-portal.html | UX-PADM-20-sandbox | 1440x900, 390x844 | No application screen yet |
| 02-Platform-Administrator/HF-PADM-20-developer-portal.html | Empty guides list | #empty | {blue}/platform/developer-portal?state=empty-guides-list{/blue} | US-DEV01-001 | wf-20-developer-portal.html | UX-PADM-20-empty-guides-list | 1440x900, 390x844 | No application screen yet |
| 02-Platform-Administrator/HF-PADM-20-developer-portal.html | Reset a practice tenant | #reset-confirm | {blue}/platform/developer-portal?state=reset-a-practice-tenant{/blue} | US-DEV01-001 | wf-20-developer-portal.html | UX-PADM-20-reset-a-practice-tenant | 1440x900, 390x844 | No application screen yet |
| 02-Platform-Administrator/HF-PADM-21-api-versions-and-limits.html | Versions | #versions | {blue}/platform/api-versions-and-limits?state=versions{/blue} | US-DEV01-002 | wf-21-api-versions-and-limits.html | UX-PADM-21-versions | 1440x900, 390x844 | No application screen yet |
| 02-Platform-Administrator/HF-PADM-21-api-versions-and-limits.html | Rate limits | #limits | {blue}/platform/api-versions-and-limits?state=rate-limits{/blue} | US-DEV01-002 | wf-21-api-versions-and-limits.html | UX-PADM-21-rate-limits | 1440x900, 390x844 | No application screen yet |
| 02-Platform-Administrator/HF-PADM-21-api-versions-and-limits.html | Version ending soon | #ending-soon | {blue}/platform/api-versions-and-limits?state=version-ending-soon{/blue} | US-DEV01-002 | wf-21-api-versions-and-limits.html | UX-PADM-21-version-ending-soon | 1440x900, 390x844 | No application screen yet |

## 3. Coming soon register

No line. Every menu item of the information architecture opens a built screen, and this module's design shows no screen, menu item, button or bell that a later release builds.

## 4. Open points

1. The routes are suggestions; the application structure (Next.js app router, routes by shell) fixes them.
2. Dynamic text (clock, reference numbers) will be fixed or masked when the screens are built; the reason is written beside each mask.
3. The HF stylesheets are not yet ported into the front end (step 2); no front end exists.
4. UX decisions (`UX-ACC-nn`) appear only after the first comparison.

