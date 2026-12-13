# PDF Intelligence Platform - Project Structure v1

| | |
|---|---|
| Client | KCHSL (first tenant) |
| Author | Deepmindz presales |
| Status | Agreed (S04 Done, 10 Dec 2026) |
| Basis | HLD v1 section 17, FRD v1 (modules M001 to M026, wireframes WF-01 to WF-28) |
| Checker profile | `nextjs-nestjs` of the skill `create-project-structure` v1.5 (profile files in `profile/`) |

## 1. What this document is

It fixes the folders of the code repository before any code is written, so every module looks the same and a checker can refuse a file in the wrong place. The repository does not exist yet. S14 creates it from this document and the files in `profile/`.

Rules come from the skill's rules file `rules/nextjs-nestjs.md` (IDs G1 to G8, F1 to F18, B1 to B15). This document shows how they apply here; it does not repeat them.

## 2. Decision taken

The HLD (section 17) draws a monorepo with Node.js and Python parts. The skill ships two checker profiles, both with a Next.js front end: `nextjs-nestjs` and `nextjs-fastapi`. You chose `nextjs-nestjs` for the console and the Node core. The Python AI services are therefore laid out here by the HLD and are **not covered by the checker** (section 7).

## 3. Repository layout

```text
pdf-intelligence/
├── frontend/                  administration console and developer portal (React, Next.js app router)   [checked: frontend]
├── backend/                   Node.js core                                                              [checked: backend]
│   ├── apps/
│   │   ├── platform-api/      REST API (modular core)
│   │   └── event-worker/      webhooks, mail, digests, usage counting, scheduled jobs
│   └── libs/                  one library per module, in layers (section 5)
├── ai/                        Python services                                                           [not checked by this profile]
│   ├── apps/                  pipeline-orchestrator, doc-worker, ai-worker, ai-gateway, search-service
│   └── libs/py-common/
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

PS-1 to PS-5 were accepted on 10 Dec 2026 and HLD v1.1 carries them (sections 9 and 17, difference DF-06).

## 5. Back end (Node.js)

### 5.1 Libraries in layers (rule B3)

A library imports only its own layer or a lower one. Two libraries must not import each other.

| Layer | Libraries | Purpose |
|---|---|---|
| 0 base | `common` | errors, logging, pagination, response envelope |
| 1 technical | `db`, `security`, `messaging`, `settings` | tenant-aware data access base, guards and key hashing, event publisher and outbox, typed settings |
| 2 domain | `tenancy` (M020), `identity` (M021), `documents` (M001, M003), `plans-usage` (M024), `audit-analytics` (M025), `review` (M012), `publishing` (M013), `feedback` (M014), `developer` (M019), `pipelines-api` (M018 definitions and job views), `admin-console-api` (M023 support) | one library per capability |
| 3 application core | none yet | cross-domain use cases, only if two domain libraries need to be combined |

Python-side capabilities (M002, M004 to M011, M015 to M017, M022) are in `ai/` (section 7).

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

## 7. Python AI services (outside the checker)

Laid out as HLD 17.4, under `ai/`:

- `ai/apps/ai-gateway/app/{api,adapters,routing,prompts,schemas,guard,cache,cost,exceptions}` and `tests/`.
- Each of `doc-worker`, `ai-worker`, `pipeline-orchestrator`, `search-service` has `api/ service/ tasks/ adapters/ schemas/ repository/ exceptions/ tests/`.
- `ai/libs/py-common`: config, logging, tenant context, clients. Python names are snake_case; folders are kebab-case as in the HLD.

Why not checked: neither shipped profile mixes a Node back end with a Python one. Options for later (your call, not needed before S14): run the skill's Python checker in a second tree, or add a generic mixed profile to the skill.

## 8. Names

As HLD 17.5: folders kebab-case; TypeScript files kebab-case with a role suffix (`document.service.ts`); classes and components PascalCase; constants UPPER_SNAKE_CASE; PostgreSQL tables snake_case plural; API routes kebab-case, versioned (`/api/v1/documents`); events `<module>.<entity>.<past-tense-verb>`; branches `type/short-name`, Conventional Commits.

## 9. How the structure is kept

- `make check` runs the two structure checks (`npm run lint:structure` in `frontend` and `backend`) and any lint, type or test steps that exist.
- A finding that cannot be fixed now goes to `structure-allowlist.json` with an owner and a reason; a stale entry fails the check.
- Never commit machine-made folders (G4); `.gitignore` lists them.
- At S14: `init_structure.py --root <repo> --profile nextjs-nestjs --author "Deepmindz presales" --scaffold-root`, then copy `profile/*.structure.config.json` over the generated ones, then `new_item.py lib` and `feature` for the lists above.

## 10. How this profile was checked

A scratch repository (not the project) was made with the skill and this profile: 16 libraries in 3 layers, 2 apps, 12 features, the 3 component areas and a controller. Results: back-end check PASS (0 violations), front-end check PASS (0 violations), and the skill's own 27 tests OK on that repository. An attempted import from a library into an app was not flagged by the back-end checker in my one try; I did not investigate it, so do not rely on that rule being enforced until it is looked at.

## 11. Open points

| ID | Point | Needs |
|---|---|---|
| PS-1 to PS-5 | Differences from HLD section 17 (section 4) | accepted; HLD v1.1 issued |
| PS-6 | Python services are not checked (section 7) | decision later: second checker or a mixed profile in the skill |
| PS-7 | Page-address check (F18) off until the menu is final | S14 |
