# HF map - module OCR

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Written by step 1 (inventory) of `check-hf-fidelity`. Text in blue is suggested and needs confirmation.

## 1. What this is

Every high-fidelity (HF) page of the module, with each state it offers, the story that builds it, the wireframe it came from, the application route and the UX test case. No application screen exists yet, so every row says so. The HF page is the source of truth for look and wording; the UX test opens the HF page and the application at the same size and state and counts differing pixels (limit 0.5 percent of pixels, a colour channel difference over 24 counts). Sizes: desktop 1440 x 900 and mobile 390 x 844.

## 2. Map

| HF file | State | Deep link in the HF page | Application route | Story | Wireframe | UX test case | Sizes | Status |
|---|---|---|---|---|---|---|---|---|
| 02-Platform-Administrator/HF-PADM-22-engines-and-storage.html | Engines | #engines | {blue}/platform/engines-and-storage?state=engines{/blue} | US-OCR01-001 | wf-22-engines-and-storage.html | UX-PADM-22-engines | 1440x900, 390x844 | No application screen yet |
| 02-Platform-Administrator/HF-PADM-22-engines-and-storage.html | Storage back ends | #storage | {blue}/platform/engines-and-storage?state=storage-back-ends{/blue} | US-OCR01-001 | wf-22-engines-and-storage.html | UX-PADM-22-storage-back-ends | 1440x900, 390x844 | No application screen yet |
| 02-Platform-Administrator/HF-PADM-22-engines-and-storage.html | Connection failed | #connection-failed | {blue}/platform/engines-and-storage?state=connection-failed{/blue} | US-OCR01-001 | wf-22-engines-and-storage.html | UX-PADM-22-connection-failed | 1440x900, 390x844 | No application screen yet |

## 3. Coming soon register

No line. Every menu item of the information architecture opens a built screen, and this module's design shows no screen, menu item, button or bell that a later release builds.

## 4. Open points

1. The routes are suggestions; the application structure (Next.js app router, routes by shell) fixes them.
2. Dynamic text (clock, reference numbers) will be fixed or masked when the screens are built; the reason is written beside each mask.
3. The HF stylesheets are not yet ported into the front end (step 2); no front end exists.
4. UX decisions (`UX-ACC-nn`) appear only after the first comparison.

