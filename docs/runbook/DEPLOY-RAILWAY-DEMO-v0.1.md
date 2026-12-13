# Deploy the demo on Railway

Version 0.1 - 13 December 2026. For: the person who runs the Railway project. Written for the demo form; production later runs on AWS (EKS, RDS). Nothing here has been run: there is no code yet. Decisions: DEC-85, DEC-86; change: ICR-03.

## What "demo" means
The demo is a full test environment: **all functionality is tested on Railway, not a subset**, as was done for FaceDetectionAPI (its runbook `Docs/runbook/DEPLOY-RAILWAY.md`). A function is not accepted until it has run on Railway.

## Services
| Railway service | What it is | How it is made |
|---|---|---|
| `postgres` | PostgreSQL 16 with pgvector, volume `postgres-volume` | `deploy/railway/postgres/Dockerfile` |
| `redis` | Railway's Redis template | template |
| `rabbitmq` | Message broker (DEC-03) | Docker image service (version to confirm) |
| `opensearch` | Search engine (DEC-04); needs memory, see DEC-86 | Docker image service (version and size to confirm) |
| `platform-api`, `event-worker` | back end | `docker/<service>/Dockerfile`, context `backend` |
| `ai-gateway`, `ai-worker`, `doc-worker`, `pipeline-orchestrator`, `search-service` | Python services | `docker/<service>/Dockerfile`, context `ai` |
| `console-web` | The console; the only public address | `docker/console-web/Dockerfile`, context `frontend` |

The list with contexts is in `deploy/railway/railway.services.json`. Services other than `console-web` have no public address; they reach each other over Railway's private network (`<service>.railway.internal`).

## Deploy or update
```
bash deploy/railway/deploy.sh <service>          # dry run: shows the command
bash deploy/railway/deploy.sh <service> --go     # deploys (Railway CLI signed in and linked)
```
Then watch `railway deployment list --service <name>` until SUCCESS. Deploy `postgres`, `redis`, `rabbitmq` and `opensearch` first. On Git Bash set `MSYS_NO_PATHCONV=1` before commands with a leading `/`.

## Secrets and settings
Railway service variables only, never in the repository. Local values are in the git-ignored `.env` (section "Demo deployment on Railway"; names only in `.env.example`). Generated secrets are new for this project. Set a value with `railway variable set NAME=value --service <service>`.

## Profile and limits
- Development profile (`ENVIRONMENT=development`): the private link between services has no TLS; the public side is HTTPS at Railway's edge. The production profile (TLS, trusted proxies) is for AWS.
- Mail: the Railway Hobby plan blocks outgoing mail ports; use an HTTPS mail service key if the demo must send mail.
- It costs money on the owner's Railway account; plan and size to confirm (DEC-86).
- Health path `/health/live` is the working default, to confirm when the services have code.
