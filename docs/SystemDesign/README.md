# SystemDesign - project system guide (step S37)

Adopted on 10 Dec 2026 from the default system guide (`Project-Skills/reference/default-system-guide`), kept as the project's own copy. Never edit the reference copy; change this one.

| Item | State |
|---|---|
| Source | Default system guide v1 (visual style guide, brand tokens, Storybook sources) |
| Brand | Default teal and gold kept; no client or tenant brand supplied. Token names unchanged (`tokens/brand.json`, `storybook/src/styles/brand-tokens.css`) |
| Changed in this copy only | Product name "PDF Intelligence" in the shell and the guide title; the reference project's name and sample company codes removed |
| Storybook | Sources kept in `storybook/`. **Not built**: there is no front end yet (back end first). Build it when `frontend/` is scaffolded (S14): copy `storybook/.storybook` and `storybook/stories` beside its `src/` and run `npm run build-storybook` |
| Published | `visual-style-guide.html` at `SOW-HTML/system-design/` (password-gated review site). The built Storybook is not published (not built) |
| Handed to | `create-high-fidelity-mockups` and `check-hf-fidelity` (map into `hf-tokens.css`); `docs/FRD/wireframes/hf-handover.json` field `design_system` points here |

## Contrast check (WCAG AA, normal text 4.5:1), computed 10 Dec 2026
| Pair | Ratio | Result |
|---|---|---|
| Primary teal #00646B on white, and white on primary | 6.92 | pass |
| Body text #212121 on white | 16.10 | pass |
| Hint text #727272 on white | 4.81 | pass |
| Error #b7131a on white | 6.73 | pass |
| Success on white | 3.73 as inherited (#3c9718) | **darkened to #2f7a13: 5.37** (4.84 on the #f3f3f3 page background) |
| Warning on white | 3.86 as inherited (#b77224) | **darkened to #8f5a16: 5.77** (5.20 on the #f3f3f3 page background) |

Decision (user, 10 Dec 2026): success and warning darkened in this project's copy, token names unchanged (`tokens/brand.json`, `brand-tokens.css`, `hf-admin.css`, `hf-auth.css`, the token comparison story, and the same colour with transparency). The default guide is untouched. The published style guide page shows no hex for these two colours, so it needs no change.

## Inputs for the high-fidelity build (user decision, 10 Dec 2026)
The IPL reference project's Figma component specs (`IndiaPotash-Sanjeev/opportunity-01/SystemDesign/11-Nov-2026/Naresh/Design system Components/*.pdf`, 25 components: table, pagination, date-time picker, charts, empty state, stepper, dropdown, search, chips and others), its Figma token exports and the IPL brand guidelines are **read-only inputs to S12**. They are referenced in place, not copied here. The user confirmed that using the IPL guide material is fine and that the IPL guide was the one suggested to the client. Components the console needs that the Storybook sources lack (the source has 7 built UI components) are specified from those PDFs when the mock-up styles are mapped.
