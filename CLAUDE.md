# PDF Intelligence Platform: read first

Deepmindz product; KCHSL is the first tenant. Keep this file short; it is read at the start of every session. The project wiring (commands, gates) was set up in step S41 (12 Dec 2026).

**Service map** (what runs, who calls it):
- `backend/apps/platform-api`: the REST API `/api/v1` (NestJS, PostgreSQL); called by applications (access key) and the console (single sign-on token)
- `backend/apps/event-worker`: webhooks, mail, digests, usage counting, scheduled jobs
- `ai/apps/*`: Python services (ai-gateway, doc-worker, ai-worker, pipeline-orchestrator, search-service); not covered by the structure checker
- `frontend/`: administration console and developer portal (Next.js, React); roles A3 platform administrator, A4 tenant administrator

**Gate:** `make check` runs every check (structure, lint, types, tests, secret scan). Run it before saying done.

**Rules:** libraries are reached only through their `__init__.py` (or `index.ts`); dependencies run downward through the layers; routers (controllers) are thin; settings only from `config/`; no secrets in source or images (`.env.example` only).

**Contract files to read first:** `docs/openapi/` (API contract, IDs `API-<AREA>-nn`), then the FRD, HLD, `docs/standards/` (coding standard) and `docs/foundation/` (secure coding baseline).

**Structure:** `structure.profile.json` at the root; new files go where `create-project-structure` puts them.

**Commands:** `/prd <STORY-ID>`, `/dev`, `/test <MODULE>`, `/merge-fix` (files in `.claude/commands`; the skills folder is the one line in `.claude/skills-path`).
**Document gate:** `make docs-check` runs the checks of the documents (stories, sub-tasks, pseudo-code, security criteria, performance cases, RTM, completion plan). `make check` stays the code gate.
