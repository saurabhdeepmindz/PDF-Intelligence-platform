# PRD - Sprint S165 (Release R68)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Theming of the viewer (VIEW-05), server side: four tenant settings, no new contract.

## 2. Goals (acceptance criteria)
AC-PUB-19 to AC-PUB-22, AC-SEC-PUB-01.

## 3. User story
As a tenant administrator, I want the viewer to carry our colours, font and logo, so that published documents look like ours and stay readable.

## 4. Architecture
LLD EPIC-PUB-01 section 6.5. libs/tenancy: tenant-settings-rules (four viewer_* keys), viewer-contrast (4.5 to 1 reading rule), the settings service checks the saved result; platform-api: settings answer shows settings.viewer.

## 5. Out of scope
Showing the theme in a page (client-side stream); the viewer read route (US-PUB01-003).

## 6. Dependencies
US-TEN01-006 (tenant settings).

## 7. Tests carried forward
2501 Jest passed; 2473 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
Suggested: defaults #1A1A1A on #FFFFFF, font list system/sans/serif/mono, https logo only, contrast 4.5 to 1.
