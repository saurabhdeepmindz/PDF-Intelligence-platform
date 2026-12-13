# S12 preparation (10 Dec 2026)

Read-only preparation for the high-fidelity build (Phase B). Nothing was built, no kit was copied into a build folder, and no signed-off document or the design-system sources were changed. Prepared by Deepmindz presales.

## 1. Token mapping

`hf-tokens.mapped.css` (same folder) maps every variable of the kit's `hf-tokens.css` to `docs/SystemDesign/tokens/brand.json`. Colours, Noto Sans, radii and shadows map one to one, with the darkened success (#2f7a13) and warning (#8f5a16) already in. Four points need a decision or a note:

| # | Point | Proposal |
|---|---|---|
| 1 | The guide has **no Info colour**. The kit uses one for informational messages. | Use the Primary scale (50 and 600) for info. |
| 2 | The guide's own **Primary focus shadow is #613af57a (purple)**, a leftover from the framework default. | Use Primary 600 at 48% (#00646B7a), 4 px, in the mapped file. The guide source is not edited. |
| 3 | Font sizes: the kit has 12, 13, 14, 16, 18, 22, 26, 30. The guide has 11, 12, 14, 16, 20, 22, 24, 28, 32. | Use the guide sizes: 11, 12, 14, 16, 20, 24, 28, 32 for fs-1 to fs-8 (body 14). |
| 4 | Spacing names differ above 5xl (kit 7xl = 72 px = guide 8xl). | Mapped by value, noted in the file. |

Contrast (WCAG 2.1 AA wants 4.5:1 for text, 3:1 for large text and for the edge of a control):

| Pair | Ratio | Result |
|---|---|---|
| Text #212121 on white | 16.1 | Pass |
| Hint text #727272 on white | 4.81 | Pass |
| Primary 600 on white, and white on Primary 600 | 6.92 | Pass |
| Success #2f7a13 on white / on its 50 tint | 5.37 / 4.87 | Pass |
| Warning #8f5a16 on white / on its 50 tint | 5.77 / 5.20 | Pass |
| Danger #b7131a on white / on its 50 tint | 6.73 / 5.98 | Pass |
| Dark text on gold (Secondary 400) | 8.86 | Pass |
| **Primary 500 (#04939A) as text on white** | **3.72** | **Fails for body text. Use it only for large text or fills.** |
| Stroke 200 (#c6c6c6) edge of a control on white | 1.71 | Fails 3:1 for the edge of an input. Use Stroke 500 (3.64) for field borders. |

**Decision (10 Dec 2026, user): points 1, 2 and 3 are approved as proposed** (Info uses the Primary scale; teal focus ring at 48%, 4 px; guide font sizes). Point 4 is a note only. The two contrast failures stay as rules for the build: Primary 500 is not used for body text, and field borders use Stroke 500.

## 2. Component coverage

The wireframes use these control types (items on screens): Tab 33, Column 17, Note 14, Table 11, Fields 8, Button 7, Dialog 6, Tile(s) 8, Chart 4, Text field 3, Message 3, Choice 3, Filter bar 3, Panel 2, Tag 2, Switch(es) 3, and a few singles (Banner, Menu, Selector, Choice cards, Bars, Label).

| Need | Figma spec (25 PDFs) | Storybook built (9 UI + 5 layout) | HF kit CSS has it |
|---|---|---|---|
| Buttons | Buttons | Button | Yes (btn, btn-primary, outline, text, danger, neutral) |
| Input fields, search | Input Fields, search | Input | Yes (input, textarea, field, search) |
| Dropdown / selector | dropdown | Select | Not found as a separate class |
| Toggle / switch | Toggle | Switch | Partly (check) |
| Tabs | none | Tabs | Yes (tabs) |
| Modal / dialog, close button | Modal, Close Button | Modal | Yes (modal) |
| Badge, tag, chip | Badges, Chips | Badge | Badge only; no chip |
| Card, tile | Card | Card (story only) | Yes (card, kpi, tile-grid) |
| Alert, banner, message | none | Alert (story only) | Yes (alert, toast) |
| Table | Table Component | **None** | Yes (tbl, table-wrap) |
| Pagination | Pagination | **None** | **Not found** |
| Breadcrumbs | Breadcrumbs | Breadcrumbs | Yes (crumbs) |
| Stepper | stepper | **None** | Partly (stepnav) |
| Checkbox | Checkboxes | **None** | Yes (check) |
| Radio / choice cards | radio buttons | **None** | **Not found** |
| Chart / bars | Charts & Graphs | **None** | **Not found** |
| Progress bar / circle | progress bar, Progress circle | **None** | **Not found** |
| Empty state | Empty state | **None** | **Not found** |
| Date and time picker | Date Time Picker | **None** | **Not found** |
| List, avatar, comment | List, Avatars, Comment | **None** | Avatar only (av) |
| Layout shell | none | AdminShell, SideMenu, TopBar, ShellSlots, Breadcrumbs | Yes (side, topbar, menu, nav) |

Reading it: the Storybook has 9 built UI components, so for a console that is mostly tables, tabs, filters and charts it is thin. Table, pagination, chart, empty state and radio choices are the real gaps in both the Storybook and the HF kit. The Figma PDFs cover most of them, so S12 can follow those specs read-only. Charts (WF-02, WF-12, WF-19 and others) and the date range picker on usage and audit are the most visible.

## 3. Readiness for S12

| Item | State |
|---|---|
| Design system adopted (project copy, names cleaned, success and warning darkened) | Done (S37) |
| Token map for the kit | Drafted here; the three decisions are approved |
| `hf-handover.json` regenerated for the current screens | Done (S09) |
| Gap review answers from the team | **Not received (S11)** |
| Pre-filled answers confirmed or changed | Waiting |
| Components missing from the kit (table cell states, pagination, radio cards, charts, empty state, progress, date picker) | To be added to the kit's page modules during S12, per the Figma specs; Storybook not built (no front end yet) |
| Screens whose build depends on an open decision | WF-28 Document Details (T-D3), tenant Analytics (T-D11), tenant picker on WF-07, WF-08, WF-13 (P-D4), suspended-tenant banner (P-D8) |

Next when S11 is done: `new_project.py`, copy the mapped tokens into `hf-tokens.css`, fill `hf-project.json`, plan from `hf-handover.json`, then build per IA.
