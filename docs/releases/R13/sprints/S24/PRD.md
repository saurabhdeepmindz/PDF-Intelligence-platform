# PRD - Sprint S24 (Release R13)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Prompt library and versioning, server rules (FR-170): prompts are kept per task and document type, every change creates a new version, earlier versions stay available, a tenant may override a platform prompt for its own use, and a version can be switched back in a single step. Second sprint of Release R13.

## 2. Goals (acceptance criteria)
AC-AIG-08 (versions kept, switch back in one step, tenant override, version recorded for each result) and the security criteria AC-SEC-AIG-01 to 04 (own scope only, text treated as data, no text in the audit trail).

## 3. User story
As a platform administrator, I want the platform to provide a prompt library and versioning, so that prompts are kept per task and document type and every change is a new version.

## 4. Architecture
LLD section 13.4 of AIG. New table `prompts` (migration `20261214230000_prompts`): one row per version; `scope_key` is `platform` or the tenant; `active_slot` is unique so the database allows only one active version per slot and scope; checks on state, version, scope, text length. New in `libs/tenancy`: `prompt-rules.ts`, `PromptLibraryVersioningService`, `repositories/prompt-library-versioning/*`, in-memory fake. In the app: controller, DTO, `GET` and `POST /api/v1/ai/prompts`, `POST /api/v1/ai/prompts/{prompt_id}/approve`, rights `prompts:read` and `prompts:write` for both administrators.

## 5. Out of scope
The AI gateway that uses the prompt and records the version on each result, structured output rules, evaluation of prompts, console screens.

## 6. Dependencies
AI routing tasks (S23), audit and idempotency (R1), tenant status (S04).

## 7. Tests carried forward
569 Jest passed; 246 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
- Tasks are the five routing tasks; a document type is a short lower-case name; text of 10 to 20,000 characters; at most 500 versions per scope are suggestions.\n- Approving makes the version active at once (one person approves); a second approver is not required yet.\n- A tenant sees only the active platform prompts, never platform drafts.
