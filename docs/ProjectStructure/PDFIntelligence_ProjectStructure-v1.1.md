# PDF Intelligence Platform - Project Structure v1.1

| | |
|---|---|
| Client | KCHSL (first tenant) |
| Author | Deepmindz presales |
| Status | v1 agreed (S04 Done, 10 Dec 2026); v1.1 issued 11 Dec 2026 after S14, for confirmation |
| Basis | HLD v1.5 sections 9, 17 and 19, FRD v1.3 (modules M001 to M026, wireframes WF-01 to WF-28), the scaffold built in S14 |
| Checker profiles | `nextjs-nestjs` for `frontend/` and `backend/`; `nextjs-fastapi` (back end only) for `ai/` (skill `create-project-structure` v1.5; profile files in `profile/`) |
| Version history | v1 (10 Dec 2026) first issue. v1.1 (11 Dec 2026): scaffold as built (S14); Python services now checked in a second tree; Python does not touch the database; library names aligned across documents; PostgreSQL with Prisma; section 10 replaced by the real S14 results |

## 1. What this document is

It fixes the folders of the code repository so every module looks the same and a checker can refuse a file in the wrong place. The repository was created in S14 from v1 and the files in `profile/`; this version (v1.1) describes it as built.

Rules come from the skill's rules file `rules/nextjs-nestjs.md` (IDs G1 to G8, F1 to F18, B1 to B15). This document shows how they apply here; it does not repeat them.

## 2. Decision taken

The HLD (section 17) draws a monorepo with Node.js and Python parts. The skill ships two checker profiles: `nextjs-nestjs` and `nextjs-fastapi`. `nextjs-nestjs` checks `frontend/` and `backend/`. In v1.1 the Python AI services in `ai/` are also checked, by a second tree that uses the `nextjs-fastapi` profile with no front end (section 7). The product owner approved this on 11 Dec 2026 (decision A), with the rule that Python does not touch the database (decision B) and one set of library names across documents (decision C).

## 3. Repository layout

```text
pdf-intelligence/
├── frontend/                  administration console and developer portal (React, Next.js app router)   [checked: frontend]
├── backend/                   Node.js core                                                              [checked: backend]
│   ├── apps/
│   │   ├── platform-api/      REST API (modular core)
│   │   └── event-worker/      webhooks, mail, digests, usage counting, scheduled jobs
│   └── libs/                  one library per module, in layers (section 5)
├── ai/                        Python services; its own checked tree (section 7)                          [checked: ai]
│   ├── apps/                  pipeline_orchestrator, doc_worker, ai_worker, ai_gateway, search_service
│   ├── libs/                  22 libraries in 4 layers
│   └── models/                local model files (not committed; ignored by git)
├── packages/                  api-contract, sdk-python, sdk-js, ui-components   (streams 2 and 3)
├── database/                  Prisma migrations and seeds
├── deploy/                    helm/ and terraform/
├── docker/                    Dockerfiles and developer compose
├── scripts/                   developer and CI helpers (check.sh)
├── tests/                     end-to-end and contract tests
├── structure.profile.json
├── Jenkinsfile and .github/workflows/
└── Makefile, CLAUDE.md, .env.example, .gitignore, .dockerignore
```

## 4. Differences from HLD section 17 (for your confirmation)

| ID | HLD section 17 says | This document does | Why |
|---|---|---|---|
| PS-1 | `apps/` and `libs/` at the repository root, `apps/console-web` | `frontend/` and `backend/{apps,libs}` | The checker expects one front-end folder and one back-end folder with `apps` and `libs` inside. |
| PS-2 | Console is "React", routes in `src/routes` | Next.js app router, `src/app` (rule F1) | The profile is built for Next.js. It is still React. The HLD tech stack row for the console needs the word Next.js added. |
| PS-3 | Each module in `platform-api/src/modules/<m>/` with folders `interface/ controller/ service/ workflow/ policy/ repository/ entity/ dto/ mapper/ event/ exception/ guard/` | Each module is a library `backend/libs/<m>/src/` (rule B14); its controllers sit in `apps/platform-api/src/controllers/<m>/` (rule B15). Folder names follow the profile (section 5.2). | The checker enforces the profile layout. The idea (one place per kind of file, public door, thin controller) is the same. |
| PS-4 | Python services at `apps/` beside Node apps | Python under `ai/apps` and `ai/libs` | Keeps the checked Node tree clean. |
| PS-5 | Shared components area `components/shared` | Areas `ui`, `layout`, `shared` set in `profile/frontend.structure.config.json` | The profile default is `common`; the HLD word is kept. |
| PS-8 | Python services at `ai/apps/<service>` with folders `api service tasks adapters schemas repository`, kebab-case names (v1) | `ai/apps/<app>` and `ai/libs/<lib>` in snake_case, libraries in layers, checked (section 7) | Python packages cannot have a hyphen in the name; the checker enforces layers, one door per library and no database import. |
| PS-9 | HLD 5.3 and 7 show the Python services using the database | Python services do not touch the database; they read and write records through `platform-api` (HLD 17.4 already says results are written through platform-api data access) | One owner of the data model and the tenant filter; HLD v1.5 changes the tables for the Python services. |

PS-1 to PS-5 were accepted on 10 Dec 2026 and HLD v1.1 carries them (sections 9 and 17, difference DF-06). PS-8 and PS-9 are new in v1.1 (decisions A and B, 11 Dec 2026); HLD v1.5 carries them.

## 5. Back end (Node.js)

### 5.1 Libraries in layers (rule B3)

A library imports only its own layer or a lower one. Two libraries must not import each other.

| Layer | Libraries | Purpose |
|---|---|---|
| 0 base | `common` | errors, logging, pagination, response envelope |
| 1 technical | `db`, `security`, `messaging`, `mail`, `settings` | tenant-aware data access base, guards and key hashing, event publisher and outbox, e-mail templates and sending (SMTP or Amazon SES behind one port, M015), typed settings |
| 2 domain | `tenancy` (M020), `identity` (M021), `documents` (M001, M003), `plans-usage` (M024), `audit-analytics` (M025), `review` (M012), `publishing` (M013), `feedback` (M014), `developer` (M019), `pipelines-api` (M018 definitions and job views), `admin-console-api` (M023 support) | one library per capability |
| 3 application core | none yet | cross-domain use cases, only if two domain libraries need to be combined |

Python-side capabilities (M002, M004 to M011, M016, M017, M018 execution, M022) are in `ai/` (section 7). `backend/libs/db` holds the Prisma client and the tenant-aware base repository; the tenant filter is applied once there. Security helpers (hashing, masking, idempotency, rate limit) are in `security`; the audit writer is in `audit-analytics`; the outside-call client is in `common`.

### 5.2 Inside a library

```text
backend/libs/documents/src/
├── index.ts            public door: the only file other libraries and apps import
├── module.ts
├── services/           use cases: upload.service.ts, version.service.ts
├── repositories/<entity>/   contract.ts, database.ts, index.ts   (the only code that touches PostgreSQL, rule B5)
├── errors/             <reason>.exception.ts, one per file
└── (policies, events, workflow as the module needs them; names from the rules file)
```

The skill creates the starting folders (`new_item.py lib <name> --layer N`).

### 5.3 Inside an app

```text
backend/apps/platform-api/src/
├── main.ts   module.ts
├── controllers/<module>/<thing>.controller.ts    thin: route, guard, DTO, one service call (B4)
├── dtos/<area>/<thing>.dto.ts   transformers/   guards/   interceptors/
└── config/   typed settings; no process.env outside it (B12)
```

`event-worker` has `main.ts`, `module.ts` and `processors/` for queue consumers (rule B11).

## 6. Front end (console)

Features are named by module, not by role (F17). Mapping from the HLD:

| Feature folder | Wireframes |
|---|---|
| `tenants` | WF-04, WF-05, WF-06 |
| `access` | WF-01, WF-07, WF-08, WF-09 |
| `ai-models` | WF-10, WF-11, WF-12 |
| `pipelines` | WF-13, WF-14 |
| `usage` | WF-15, WF-16 |
| `monitoring` | WF-02, WF-03, WF-17, WF-19 |
| `audit` | WF-18 |
| `developer` | WF-20, WF-21 |
| `engines` | WF-22 |
| `documents` | WF-24, WF-27, WF-28 |
| `feedback` | WF-25 |
| `settings` | WF-23, WF-26 |

```text
frontend/src/
├── app/                    routes only; a page.tsx is a thin wrapper (F1); route groups by shell: public, signed-in (F16)
├── features/<feature>/     components/ hooks/ services/ schemas/ types/  (+ utils/ constants/ store/), index.ts is the door (F6, F7)
├── components/{ui,layout,shared}/<Name>/   Name.tsx, index.ts, Name.test.tsx (F2, F5)
├── constants/addressMap.ts page addresses in one place (F18)
├── lib/                    generated API client, auth, utils
└── styles/
```

Page addresses follow the menu groups of the information architecture. The check for typed addresses (F18) is switched on at S14, when the menu is final.

## 7. Python AI services (checked tree `ai/`)

`ai/` is its own checked tree: `ai/structure.profile.json` (profile `nextjs-fastapi`, no front end), `ai/structure.config.json`, `ai/scripts/check_structure.py`, `ai/Makefile` (`make lint-structure`). Rules are the skill's `rules/nextjs-fastapi.md` (B1 to B20). Names are `lower_snake_case`. Apps import libraries (`libs.<lib>`); a library never imports an app; libraries are in layers and are used only through their `__init__.py`.

### 7.1 Apps (`ai/apps`)

| App | Kind | Runs | Modules |
|---|---|---|---|
| `ai_gateway` | rest | One controlled layer for every AI call: routing, cache, cost, guardrails | M022 |
| `doc_worker` | worker | Validation, scan, PDF operations, extraction, OCR, generation, redaction | M002, M004 to M007, M016, M017 |
| `ai_worker` | worker | Structuring, understanding, comparison, sensitive-data detection | M008, M009, M011 |
| `pipeline_orchestrator` | worker | Runs a pipeline step by step with retry and timers | M018 |
| `search_service` | rest | Indexing, keyword and vector search, chat retrieval | M010 |

### 7.2 Libraries in layers (`ai/libs`)

| Layer | Libraries |
|---|---|
| 0 base | `common` (errors, logging, outside-call client) |
| 1 technical | `platform_client` (the only way to read and write records: platform-api over its internal interface), `queues`, `cache`, `storage`, `search_index`, `observability`, `document_runtime` and `llm_runtime` (runtime libraries, B16: PDF and OCR tools, and model-provider clients, imported only there, behind ports) |
| 2 domain | `validation` (M002), `pdf_operations` (M004), `extraction` (M005), `ocr` (M006), `elements` (M007), `structuring` (M008), `insights` (M009), `search` (M010), `comparison` (M011), `generation` (M016), `redaction` (M017), `model_gateway` (M022) |
| 3 application core | `pipeline` (M018 execution: steps, retry, one step failed alone) |

### 7.3 Python and the database (decision B)

Python code does not touch the database. The checker has no `database` library and refuses any import of the database tools (rule B5), which I tested with a deliberate import. Records go through `platform_client`; files through `storage`; the search index through `search_index`; jobs through `queues`. PostgreSQL, Prisma and the tenant filter therefore live only in `backend/`. The cost is one more internal call per write; the gain is one owner of the data model.

### 7.4 Rest of `ai/`

`ai/models/` holds local model files (not committed; `.gitignore` ignores its contents). Python tests sit beside the code (`test_*.py`) and in `ai/tests/{api,e2e,security,accuracy}` when they exist (rule B13).

## 8. Names

As HLD 17.5: folders kebab-case; TypeScript files kebab-case with a role suffix (`document.service.ts`); classes and components PascalCase; constants UPPER_SNAKE_CASE; PostgreSQL tables snake_case plural; API routes kebab-case, versioned (`/api/v1/documents`); events `<module>.<entity>.<past-tense-verb>`; branches `type/short-name`, Conventional Commits.

## 9. How the structure is kept

- `make check` runs the three structure checks (`npm run lint:structure` in `frontend` and `backend`, and `make lint-structure` in `ai`), the header check (`scripts/check_headers.py`, coding standard section 3) and any lint, type or test steps that exist.
- A finding that cannot be fixed now goes to `structure-allowlist.json` with an owner and a reason; a stale entry fails the check.
- Never commit machine-made folders (G4); `.gitignore` lists them.
- S14 built the repository with `init_structure.py --root . --profile nextjs-nestjs --author "Deepmindz presales" --scaffold-root`, copied `profile/*.structure.config.json` over the generated ones, and made the lists above with `new_item.py`. In v1.1 the `ai/` tree was made with `init_structure.py --root ai --profile nextjs-fastapi --frontend none --backend . --runtime documents,llm`.
- New work: `new_item.py lib|feature|app|controller|component`; never create a folder by hand.

## 10. How the structure was checked (S14 and v1.1)

| Check | Result |
|---|---|
| `backend` structure check | PASS, 0 violations: 17 libraries in layers 0 / 1 / 5 / 11, 2 apps, 11 controllers |
| `frontend` structure check | 0 violations: 12 features, 3 component areas |
| `ai` structure check | PASS, 0 violations: 22 libraries in 4 layers, 5 apps; a deliberate database import in `libs/ocr` was refused (B5) and removed |
| Header and length check (`check_headers.py`, scaffold phase) | 0 findings over 89 files |
| Skill's own tests (`test_skill.py --project .`) | OK, 27 tests (run for the Node tree before the `ai/` tree was added) |
| `scripts/check.sh` | RESULT: PASS |

Added in v1.1 after review of the team's library layout: the `mail` library (layer 1); roles and users stay together in `identity` (M021). Changes to v1 made while building: the profile listed every back-end library twice; the duplicates were removed (`profile/backend.structure.config.json`). Limits: no application code exists yet, so the import rules are proven only on the empty skeleton and one probe; a probe that imported from a library into an app was not flagged by the back-end checker in one earlier try and has not been investigated.

## 11. Open points

| ID | Point | Needs |
|---|---|---|
| PS-1 to PS-5 | Differences from HLD section 17 (section 4) | accepted; HLD v1.1 issued |
| PS-6 | Python services were not checked | resolved in v1.1 (section 7) |
| PS-7 | Page-address check (F18) off until the menu is final | still off; switch on when the menu is final |
| PS-8, PS-9 | Python tree and no database access from Python (section 4) | carried by HLD v1.5 (sections 5.1, 5.3, 17.1, 17.2, 17.4) |
| PS-11 | `mail` library added to the back end (decided 11 Dec 2026); HLD v1.5 carries it | done |
| PS-10 | Python library list is a proposal made from the module list; names may change when the LLD is written | review at S16 to S27 |
