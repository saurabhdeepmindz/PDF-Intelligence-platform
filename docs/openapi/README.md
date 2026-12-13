# openapi

The API contract of the PDF Intelligence Platform (step S40, skill `create-openapi-contract` v1.0). Contract-first: written before the code; after the first code exists it is compared with the code. Never served by a production server.

| File | What |
|---|---|
| `platform-api.v1.json` | The public and console API, OpenAPI 3.1: 188 operations in 16 groups plus 2 public health routes, and 8 webhook events. Version `1.0.0-draft.1` |
| `internal-ai-gateway.json` | The internal interface of the AI gateway (4 operations). Not on the page, not in the SDK |
| `CONTRACT-REGISTER.md` and `.html` | One row per operation and webhook: ID, group, method, path, status, owner story, consumers. Written by `check_contract.py --write-register` |
| `API-RULES-v0.1.md` and `.html` | Versioning, breaking changes, deprecation, order of change, contract test |
| `index.html` and `vendor/` | Offline Swagger page of the public file (swagger-ui-dist 5.36.0, Apache-2.0) |

## Status of the draft (11 Dec 2026)

- 196 contract IDs `API-<AREA>-nn`: 188 operations and 8 webhook events. Release tag from the FRD: R1 102 · R2 81 · R3+ 5 (webhooks follow their features).
- `x-status`: **184 draft**, **4 detailed** (`API-DOC-01` upload, `-06` list, `-07` get, `-11` status). The rest carry method, path, group, requirements and standard errors; their request and response detail comes with their stories (S17).
- `check_contract.py` prints RESULT: PASS for both files.

## Make them again

From the project root (on Windows Git Bash set `MSYS_NO_PATHCONV=1` first, or the shell rewrites `/api/v1`):
```
python -I <skills>/create-openapi-contract/scripts/check_contract.py --contract docs/openapi/platform-api.v1.json --base /api/v1 --allow-path /health/live /health/ready --write-register docs/openapi/CONTRACT-REGISTER.md
python -I <skills>/create-openapi-contract/scripts/check_contract.py --contract docs/openapi/internal-ai-gateway.json --base /internal/v1
python -I <skills>/create-openapi-contract/scripts/render_openapi_page.py --folder docs/openapi --files platform-api.v1.json --title "PDF Intelligence Platform API"
```

## Open points (for the product owner)

1. **Groups.** HLD section 5.5 lists **16** API groups. It has none for PDF operations (M004), comparison (M011), generation and conversion (M016) or redaction and signing (M017). The draft puts them under Documents (`/documents/operations/...`, `/comparisons`, `/redactions`, `/signatures`, `/exports`, `/convert`, `/generate`). Confirm, or give them groups of their own.
2. **Two extra areas.** `SYS` for the two public health routes (outside `/api/v1`) and `INT` for the internal file. Neither is a group of the HLD.
3. **Features with no operation of their own: 74 of 197.** They are steps inside a pipeline (validation, OCR, extraction and structuring steps), deployment and operations, UI components, SDK and CLI, or behaviour inside other operations (isolation, encryption, caching). Four may need an operation and are **not** added: connector management (FR-005, R3+), feedback visibility rules (FR-111), consent and data-protection controls (FR-134), configuration management (FR-179). Decide when their epics are written.
4. **Suggested values** (blue in the file, not stated in the HLD): the key header name `X-Api-Key`, the rate-limit header names, the list limit (default 25, maximum 100), the service token between platform services, and the 12-month support window (assumed, CQ-18).
5. **Error code list** is not defined; it is written with the first epic. Until then `error.code` is a free upper-snake-case string.
6. **Webhook payloads** carry only the event envelope; the fields follow with the webhook story. Webhook event names come from the feature list, not from a final event catalogue (FR-117).
7. **Tenant deletion** (`API-TEN-07`) returns 202 and follows the proposal that a deleted tenant waits 30 days (P-D9, KCHSL to confirm).
8. **Owner stories** are empty in the register until the stories exist (S17).
