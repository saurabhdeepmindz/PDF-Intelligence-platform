# S12 progress note: high-fidelity screens, first part (10 Dec 2026)

Prepared by Deepmindz presales for the project record and the team. Status: S12 (high-fidelity build, Phase B) is **In progress**. This is a first part, built before the team's answers (S11) arrived. It is not final.

## 1. What is built

| Set | Screens built | States | Where |
|---|---|---|---|
| Sign-in (WF-01) | 1 | 5 | `docs/HF-Mockups/HighFidelity/01-Login/` |
| Platform administrator | 13 (WF-02, 06, 09, 10, 11, 12, 14, 15, 17, 19, 20, 21, 22) plus 1 shared placeholder page | 72 | `.../02-Platform-Administrator/` |
| Tenant administrator | 5 (WF-03, 14, 23, 25, 26) plus 1 shared placeholder page | 42 | `.../03-Tenant-Administrator/` |

Total: 19 screens. Each state opens by its id, with the same ids and labels as the wireframes. Each set has a review page (screens, states, decisions, notes) and a wireframe mapping page. The overall viewer is `HighFidelity/index.html`. The set is also on the password-gated review site: https://pdf-intelligence-sow.vercel.app/HighFidelity/index.html.

## 2. What is not built, and why

Screens that depend on a decision still open, built only after the team's answers (S11): WF-04 Tenants, WF-05 Tenant Configuration, WF-07 Users and Roles, WF-08 Sign-in and Application Keys, WF-13 Pipelines and Profiles, WF-16 Usage and Billing Export, WF-18 Audit Trail, WF-24 Documents, WF-27 Retention and Recycle Bin, WF-28 Document Details. Also not drawn: tenant Analytics, workspaces, the tenant picker and the role switcher. Their menu items are in the menus and open a placeholder page that names the decision ids. Nothing was invented for them.

## 3. Assumptions on the screens

Every rule that comes from a decision shows its id in the help text, with a tag:
- **open - assumption**: the decision is still open and the recommended option is drawn (for example the fixed "Role" box in the header, P-D3; the suspended-tenant banner, P-D8; the tenant seeing only its own jobs, P-D4; CQ-09 retries).
- **suggested - assumption**: a pre-filled Deepmindz suggestion that the team has not confirmed (for example P-D1, P-D2, P-D17, P-D20, P-D27, T-D8, T-D12, T-D13).

None of these is an answer from KCHSL or the product owner. The full list is on each review page. If the team answers differently, the affected screens are changed.

## 4. Design system

The adopted system guide was mapped into the kit's tokens (draft in `docs/HF-Mockups/prep/`). Three decisions were approved: Info colour from the Primary scale, teal focus ring, guide font sizes. Rules kept: Primary 500 is not used for body text, and field borders use Stroke 500. Noto Sans is self-hosted. Components the kit lacked were added inside the build folder, following the Figma specs read-only: table footer with pagination, empty state, progress bars, radio cards, switch, chips, date range, bar, line and horizontal-bar charts, key-value lists, banners and sub-tabs.

## 5. Checks

- Every state at 1440x900 and 390x844 was screenshotted (10 sign-in, 144 platform, 84 tenant). Page errors: 0. Horizontal overflow: 0 (by script).
- Broken links across the four folders: 0.
- Contrast of new colour pairs passes (two failures found early were fixed).
- No forbidden words in the output.
- Defects found and fixed in review: the disabled Re-run on a job at its limit (tenant Jobs and Logs and Tenant Home), the pagination that drew 36 numbers on two lines (now collapsed), the CQ-09 tag (now open).

## 6. What was not verified

- Only a small share of the roughly 240 state screenshots was looked at by a person. The rest was checked by script.
- No click-through of the sign-in redirect, the bell or Sign out was run in a browser, and keyboard behaviour was not tested. Only headless Chromium was used.
- Page numbers beyond the first are not clickable (demo behaviour). Re-run buttons on other rows show a toast only.
- The screens were not reviewed by the team or the client.

## 7. Defects found in the build skill (reported, not fixed)

The skill was not changed.
1. The planning script skips login screens, so the sign-in page was written by hand.
2. The build folder path is resolved relative to the build folder.
3. The builder does not copy fonts, IA pictures or extra assets.
4. The review-page colour rule shows "suggested" rows in green.
5. The shell has no menu-group support (added in the project copy).
6. The screenshot script cannot find Playwright from the skill folder.

## 8. Next

1. The team answers the two review documents (S11), using the pre-filled copies and this site.
2. We read the answers, resolve conflicts and confirm S11 with the product owner.
3. We build the held screens and re-check the others for knock-on changes.
4. S12 is marked Done only after that and a final check.
