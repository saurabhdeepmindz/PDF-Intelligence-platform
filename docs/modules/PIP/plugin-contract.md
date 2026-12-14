# Custom processing steps: the plug-in contract

Written for: a project team that wants to add its own processing step to the PDF Intelligence Platform. (FR-140, story US-PIP01-010)

## What a plug-in is

A plug-in is one processing step that a project adds to the platform. It is placed in a pipeline like any step of the platform and runs under the same rules.

| Part | Rule |
|---|---|
| Code | `custom.` followed by a lower-case name of 2 to 31 letters, digits, `_` or `-`, starting with a letter. Example: `custom.stamp`. A code of the platform (`validate`, `ocr`, `extract`, `structure`, `review`, `publish`) is never accepted. |
| Title | A short name for people. |
| Options | The settings a pipeline may give the step, as field rules (type, length, range). Anything else is refused naming the field. |
| `run` | Receives the tenant, job and document identifiers, the options and a data door. Returns `{ ok: true, output? }` or throws. |
| Count | Up to 50 plug-ins are registered; a code is registered once. |

## What the platform guarantees

1. **Placed like any step.** A tenant adds `custom.<name>` to a pipeline with the same configure call as other steps (switch on or off, order, options). A code that is not registered is refused with the field `steps[n].step`.
2. **Same limits, retries and logs.** A custom step has a time limit (suggested 300 seconds) and retries (suggested 2) unless the tenant sets its own. A failure goes through the same retry rules as every step.
3. **Its own tenant only.** The data door given to the step refuses any other tenant. The attempt ends the step with the code `DATA_REFUSED`.
4. **No harm to others.** An error, a refusal or running too long never reaches the worker: the platform turns it into `STEP_ERROR`, `DATA_REFUSED` or `STEP_TIMEOUT`, and the job of that tenant fails or retries. Other tenants' jobs go on.

## What is not built yet

- Loading plug-ins from a project at start-up: the registry exists, the loading comes with the workers.
- Which tenants may use which plug-in (suggested: all tenants of the project that registered it).

Tested in `libs/tenancy/src/step-plugin.spec.ts`.
