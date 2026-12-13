# HF map - module NOT

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Written by step 1 (inventory) of `check-hf-fidelity`. Text in blue is suggested and needs confirmation.

## 1. What this is

Every high-fidelity (HF) page of the module, with each state it offers, the story that builds it, the wireframe it came from, the application route and the UX test case. No application screen exists yet, so every row says so. The HF page is the source of truth for look and wording; the UX test opens the HF page and the application at the same size and state and counts differing pixels (limit 0.5 percent of pixels, a colour channel difference over 24 counts). Sizes: desktop 1440 x 900 and mobile 390 x 844.

## 2. Map

| HF file | State | Deep link in the HF page | Application route | Story | Wireframe | UX test case | Sizes | Status |
|---|---|---|---|---|---|---|---|---|
| 03-Tenant-Administrator/HF-TADM-26-notifications-and-webhooks.html | Webhooks | #webhooks | {blue}/tenant/notifications-and-webhooks?state=webhooks{/blue} | US-NOT01-001 | wf-26-notifications-and-webhooks.html | UX-TADM-26-webhooks | 1440x900, 390x844 | No application screen yet |
| 03-Tenant-Administrator/HF-TADM-26-notifications-and-webhooks.html | Channels | #channels | {blue}/tenant/notifications-and-webhooks?state=channels{/blue} | US-NOT01-001 | wf-26-notifications-and-webhooks.html | UX-TADM-26-channels | 1440x900, 390x844 | No application screen yet |
| 03-Tenant-Administrator/HF-TADM-26-notifications-and-webhooks.html | Wording | #templates | {blue}/tenant/notifications-and-webhooks?state=wording{/blue} | US-NOT01-001 | wf-26-notifications-and-webhooks.html | UX-TADM-26-wording | 1440x900, 390x844 | No application screen yet |
| 03-Tenant-Administrator/HF-TADM-26-notifications-and-webhooks.html | Add a webhook | #add-webhook | {blue}/tenant/notifications-and-webhooks?state=add-a-webhook{/blue} | US-NOT01-001 | wf-26-notifications-and-webhooks.html | UX-TADM-26-add-a-webhook | 1440x900, 390x844 | No application screen yet |
| 03-Tenant-Administrator/HF-TADM-26-notifications-and-webhooks.html | Signing secret shown once | #secret-once | {blue}/tenant/notifications-and-webhooks?state=signing-secret-shown-once{/blue} | US-NOT01-001 | wf-26-notifications-and-webhooks.html | UX-TADM-26-signing-secret-shown-once | 1440x900, 390x844 | No application screen yet |
| 03-Tenant-Administrator/HF-TADM-26-notifications-and-webhooks.html | Test event result | #test-result | {blue}/tenant/notifications-and-webhooks?state=test-event-result{/blue} | US-NOT01-001 | wf-26-notifications-and-webhooks.html | UX-TADM-26-test-event-result | 1440x900, 390x844 | No application screen yet |
| 03-Tenant-Administrator/HF-TADM-26-notifications-and-webhooks.html | Deliveries | #delivery-failed | {blue}/tenant/notifications-and-webhooks?state=deliveries{/blue} | US-NOT01-001 | wf-26-notifications-and-webhooks.html | UX-TADM-26-deliveries | 1440x900, 390x844 | No application screen yet |
| 03-Tenant-Administrator/HF-TADM-26-notifications-and-webhooks.html | Webhook paused | #paused | {blue}/tenant/notifications-and-webhooks?state=webhook-paused{/blue} | US-NOT01-001 | wf-26-notifications-and-webhooks.html | UX-TADM-26-webhook-paused | 1440x900, 390x844 | No application screen yet |
| 03-Tenant-Administrator/HF-TADM-26-notifications-and-webhooks.html | Tenant suspended | #suspended | {blue}/tenant/notifications-and-webhooks?state=tenant-suspended{/blue} | US-NOT01-001 | wf-26-notifications-and-webhooks.html | UX-TADM-26-tenant-suspended | 1440x900, 390x844 | No application screen yet |

## 3. Coming soon register

No line. Every menu item of the information architecture opens a built screen, and this module's design shows no screen, menu item, button or bell that a later release builds.

## 4. Open points

1. The routes are suggestions; the application structure (Next.js app router, routes by shell) fixes them.
2. Dynamic text (clock, reference numbers) will be fixed or masked when the screens are built; the reason is written beside each mask.
3. The HF stylesheets are not yet ported into the front end (step 2); no front end exists.
4. UX decisions (`UX-ACC-nn`) appear only after the first comparison.

