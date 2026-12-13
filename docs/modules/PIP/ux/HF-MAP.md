# HF map - module PIP

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Written by step 1 (inventory) of `check-hf-fidelity`. Text in blue is suggested and needs confirmation.

## 1. What this is

Every high-fidelity (HF) page of the module, with each state it offers, the story that builds it, the wireframe it came from, the application route and the UX test case. No application screen exists yet, so every row says so. The HF page is the source of truth for look and wording; the UX test opens the HF page and the application at the same size and state and counts differing pixels (limit 0.5 percent of pixels, a colour channel difference over 24 counts). Sizes: desktop 1440 x 900 and mobile 390 x 844.

## 2. Map

| HF file | State | Deep link in the HF page | Application route | Story | Wireframe | UX test case | Sizes | Status |
|---|---|---|---|---|---|---|---|---|
| 02-Platform-Administrator/HF-PADM-13-pipelines-and-profiles.html | Ready-made | #ready | {blue}/platform/pipelines-and-profiles?state=ready-made{/blue} | US-PIP01-001 | wf-13-pipelines-and-profiles.html | UX-PADM-13-ready-made | 1440x900, 390x844 | No application screen yet |
| 02-Platform-Administrator/HF-PADM-13-pipelines-and-profiles.html | Edit a ready-made pipeline | #edit-ready | {blue}/platform/pipelines-and-profiles?state=edit-a-ready-made-pipeline{/blue} | US-PIP01-001 | wf-13-pipelines-and-profiles.html | UX-PADM-13-edit-a-ready-made-pipeline | 1440x900, 390x844 | No application screen yet |
| 02-Platform-Administrator/HF-PADM-13-pipelines-and-profiles.html | My pipeline (tenant, read only) | #editor | {blue}/platform/pipelines-and-profiles?state=my-pipeline-tenant-read-only{/blue} | US-PIP01-001 | wf-13-pipelines-and-profiles.html | UX-PADM-13-my-pipeline-tenant-read-only | 1440x900, 390x844 | No application screen yet |
| 02-Platform-Administrator/HF-PADM-13-pipelines-and-profiles.html | Invalid pipeline | #invalid | {blue}/platform/pipelines-and-profiles?state=invalid-pipeline{/blue} | US-PIP01-001 | wf-13-pipelines-and-profiles.html | UX-PADM-13-invalid-pipeline | 1440x900, 390x844 | No application screen yet |
| 02-Platform-Administrator/HF-PADM-13-pipelines-and-profiles.html | Routing rules | #routing | {blue}/platform/pipelines-and-profiles?state=routing-rules{/blue} | US-PIP01-001 | wf-13-pipelines-and-profiles.html | UX-PADM-13-routing-rules | 1440x900, 390x844 | No application screen yet |
| 02-Platform-Administrator/HF-PADM-13-pipelines-and-profiles.html | Step options | #step-options | {blue}/platform/pipelines-and-profiles?state=step-options{/blue} | US-PIP01-001 | wf-13-pipelines-and-profiles.html | UX-PADM-13-step-options | 1440x900, 390x844 | No application screen yet |
| 02-Platform-Administrator/HF-PADM-13-pipelines-and-profiles.html | Version history | #versions | {blue}/platform/pipelines-and-profiles?state=version-history{/blue} | US-PIP01-001 | wf-13-pipelines-and-profiles.html | UX-PADM-13-version-history | 1440x900, 390x844 | No application screen yet |
| 02-Platform-Administrator/HF-PADM-13-pipelines-and-profiles.html | No pipelines yet | #empty | {blue}/platform/pipelines-and-profiles?state=no-pipelines-yet{/blue} | US-PIP01-001 | wf-13-pipelines-and-profiles.html | UX-PADM-13-no-pipelines-yet | 1440x900, 390x844 | No application screen yet |
| 02-Platform-Administrator/HF-PADM-14-jobs-and-logs.html | Jobs | #jobs | {blue}/platform/jobs-and-logs?state=jobs{/blue} | US-PIP01-002 | wf-14-jobs-and-logs.html | UX-PADM-14-jobs | 1440x900, 390x844 | No application screen yet |
| 02-Platform-Administrator/HF-PADM-14-jobs-and-logs.html | Failed jobs | #failed | {blue}/platform/jobs-and-logs?state=failed-jobs{/blue} | US-PIP01-002 | wf-14-jobs-and-logs.html | UX-PADM-14-failed-jobs | 1440x900, 390x844 | No application screen yet |
| 02-Platform-Administrator/HF-PADM-14-jobs-and-logs.html | Processing log of a job | #detail | {blue}/platform/jobs-and-logs?state=processing-log-of-a-job{/blue} | US-PIP01-002 | wf-14-jobs-and-logs.html | UX-PADM-14-processing-log-of-a-job | 1440x900, 390x844 | No application screen yet |
| 02-Platform-Administrator/HF-PADM-14-jobs-and-logs.html | Re-run limit reached | #rerun-limit | {blue}/platform/jobs-and-logs?state=re-run-limit-reached{/blue} | US-PIP01-002 | wf-14-jobs-and-logs.html | UX-PADM-14-re-run-limit-reached | 1440x900, 390x844 | No application screen yet |
| 02-Platform-Administrator/HF-PADM-14-jobs-and-logs.html | Scheduled and off-peak jobs | #scheduled | {blue}/platform/jobs-and-logs?state=scheduled-and-off-peak-jobs{/blue} | US-PIP01-002 | wf-14-jobs-and-logs.html | UX-PADM-14-scheduled-and-off-peak-jobs | 1440x900, 390x844 | No application screen yet |
| 03-Tenant-Administrator/HF-TADM-13-pipelines-and-profiles.html | Ready-made | #ready | {blue}/tenant/pipelines-and-profiles?state=ready-made{/blue} | US-PIP01-003 | wf-13-pipelines-and-profiles.html | UX-TADM-13-ready-made | 1440x900, 390x844 | No application screen yet |
| 03-Tenant-Administrator/HF-TADM-13-pipelines-and-profiles.html | View a ready-made pipeline | #view-ready | {blue}/tenant/pipelines-and-profiles?state=view-a-ready-made-pipeline{/blue} | US-PIP01-003 | wf-13-pipelines-and-profiles.html | UX-TADM-13-view-a-ready-made-pipeline | 1440x900, 390x844 | No application screen yet |
| 03-Tenant-Administrator/HF-TADM-13-pipelines-and-profiles.html | Copy a ready-made pipeline | #copy | {blue}/tenant/pipelines-and-profiles?state=copy-a-ready-made-pipeline{/blue} | US-PIP01-003 | wf-13-pipelines-and-profiles.html | UX-TADM-13-copy-a-ready-made-pipeline | 1440x900, 390x844 | No application screen yet |
| 03-Tenant-Administrator/HF-TADM-13-pipelines-and-profiles.html | My pipeline | #editor | {blue}/tenant/pipelines-and-profiles?state=my-pipeline{/blue} | US-PIP01-003 | wf-13-pipelines-and-profiles.html | UX-TADM-13-my-pipeline | 1440x900, 390x844 | No application screen yet |
| 03-Tenant-Administrator/HF-TADM-13-pipelines-and-profiles.html | Invalid pipeline | #invalid | {blue}/tenant/pipelines-and-profiles?state=invalid-pipeline{/blue} | US-PIP01-003 | wf-13-pipelines-and-profiles.html | UX-TADM-13-invalid-pipeline | 1440x900, 390x844 | No application screen yet |
| 03-Tenant-Administrator/HF-TADM-13-pipelines-and-profiles.html | Routing rules | #routing | {blue}/tenant/pipelines-and-profiles?state=routing-rules{/blue} | US-PIP01-003 | wf-13-pipelines-and-profiles.html | UX-TADM-13-routing-rules | 1440x900, 390x844 | No application screen yet |
| 03-Tenant-Administrator/HF-TADM-13-pipelines-and-profiles.html | Test a routing rule | #rule-test | {blue}/tenant/pipelines-and-profiles?state=test-a-routing-rule{/blue} | US-PIP01-003 | wf-13-pipelines-and-profiles.html | UX-TADM-13-test-a-routing-rule | 1440x900, 390x844 | No application screen yet |
| 03-Tenant-Administrator/HF-TADM-13-pipelines-and-profiles.html | Step options | #step-options | {blue}/tenant/pipelines-and-profiles?state=step-options{/blue} | US-PIP01-003 | wf-13-pipelines-and-profiles.html | UX-TADM-13-step-options | 1440x900, 390x844 | No application screen yet |
| 03-Tenant-Administrator/HF-TADM-13-pipelines-and-profiles.html | Version history | #versions | {blue}/tenant/pipelines-and-profiles?state=version-history{/blue} | US-PIP01-003 | wf-13-pipelines-and-profiles.html | UX-TADM-13-version-history | 1440x900, 390x844 | No application screen yet |
| 03-Tenant-Administrator/HF-TADM-13-pipelines-and-profiles.html | No pipelines yet | #empty | {blue}/tenant/pipelines-and-profiles?state=no-pipelines-yet{/blue} | US-PIP01-003 | wf-13-pipelines-and-profiles.html | UX-TADM-13-no-pipelines-yet | 1440x900, 390x844 | No application screen yet |
| 03-Tenant-Administrator/HF-TADM-13-pipelines-and-profiles.html | Tenant suspended | #suspended | {blue}/tenant/pipelines-and-profiles?state=tenant-suspended{/blue} | US-PIP01-003 | wf-13-pipelines-and-profiles.html | UX-TADM-13-tenant-suspended | 1440x900, 390x844 | No application screen yet |
| 03-Tenant-Administrator/HF-TADM-14-jobs-and-logs.html | Jobs | #jobs | {blue}/tenant/jobs-and-logs?state=jobs{/blue} | US-PIP01-004 | wf-14-jobs-and-logs.html | UX-TADM-14-jobs | 1440x900, 390x844 | No application screen yet |
| 03-Tenant-Administrator/HF-TADM-14-jobs-and-logs.html | Failed jobs | #failed | {blue}/tenant/jobs-and-logs?state=failed-jobs{/blue} | US-PIP01-004 | wf-14-jobs-and-logs.html | UX-TADM-14-failed-jobs | 1440x900, 390x844 | No application screen yet |
| 03-Tenant-Administrator/HF-TADM-14-jobs-and-logs.html | Processing log of a job | #detail | {blue}/tenant/jobs-and-logs?state=processing-log-of-a-job{/blue} | US-PIP01-004 | wf-14-jobs-and-logs.html | UX-TADM-14-processing-log-of-a-job | 1440x900, 390x844 | No application screen yet |
| 03-Tenant-Administrator/HF-TADM-14-jobs-and-logs.html | Re-run limit reached | #rerun-limit | {blue}/tenant/jobs-and-logs?state=re-run-limit-reached{/blue} | US-PIP01-004 | wf-14-jobs-and-logs.html | UX-TADM-14-re-run-limit-reached | 1440x900, 390x844 | No application screen yet |
| 03-Tenant-Administrator/HF-TADM-14-jobs-and-logs.html | Scheduled and off-peak jobs | #scheduled | {blue}/tenant/jobs-and-logs?state=scheduled-and-off-peak-jobs{/blue} | US-PIP01-004 | wf-14-jobs-and-logs.html | UX-TADM-14-scheduled-and-off-peak-jobs | 1440x900, 390x844 | No application screen yet |

## 3. Coming soon register

No line. Every menu item of the information architecture opens a built screen, and this module's design shows no screen, menu item, button or bell that a later release builds.

## 4. Open points

1. The routes are suggestions; the application structure (Next.js app router, routes by shell) fixes them.
2. Dynamic text (clock, reference numbers) will be fixed or masked when the screens are built; the reason is written beside each mask.
3. The HF stylesheets are not yet ported into the front end (step 2); no front end exists.
4. UX decisions (`UX-ACC-nn`) appear only after the first comparison.

