# Ready-made pipelines

**Version 0.1 · 14 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Text in blue is suggested and needs confirmation.

A pipeline is an ordered chain of steps that the platform runs on a document. The platform offers six ready-made pipelines. They belong to the platform, every tenant can use them, and no tenant can change them; a tenant that needs a different chain works on a copy.

{blue}The list of ready-made pipelines is a suggestion; KCHSL is asked to confirm it (query in the FRD).{/blue}

## The steps

| Step | What it does |
|---|---|
| `validate` | Checks the file: type, size, readable, not damaged. Always the first step. |
| `ocr` | Recognises the text of a scanned page. Comes before `extract`. |
| `extract` | Reads the text, tables and fields out of the document. |
| `structure` | Gives the extracted result a fixed shape (needs `extract`). |
| `review` | A person checks the result (needs `structure`). |
| `publish` | Makes the checked result available to the application (needs `structure`; comes after `review` when both are used). |

## The ready-made pipelines

| Name | Steps in order | Use it for |
|---|---|---|
| `standard` | validate, extract, structure | Digital documents. |
| `scanned` | validate, ocr, extract, structure | Scanned documents. |
| `reviewed` | validate, extract, structure, review, publish | Digital documents that a person checks before publishing. |
| `scanned-reviewed` | validate, ocr, extract, structure, review, publish | Scanned documents that a person checks before publishing. |
| `extract-only` | validate, extract | Digital documents read without a fixed structure (processing profile "extract only"). |
| `scanned-extract-only` | validate, ocr, extract | Scanned documents read without a fixed structure. |

## How to use them

1. `GET /api/v1/pipelines` lists the ready-made pipelines and the caller's own, with their steps in order.
2. `GET /api/v1/pipelines/{pipeline_id}` reads one.
3. `POST /api/v1/pipelines/{pipeline_id}/runs` with `{"document_ids": [...]}` (1 to 50 documents) starts one job for each document and answers 202. Each job carries its steps and the version of the pipeline it started on, and finishes on that version even if the pipeline is changed later.
4. `POST /api/v1/pipelines/{pipeline_id}/copy` with `{"name": "..."}` makes a copy that belongs to the tenant (a ready-made pipeline or one of its own can be copied). The copy starts at version 1 and remembers what it was copied from.
5. `PUT /api/v1/pipelines/{pipeline_id}` changes a copy: its name, its description and the whole list of steps. Each step can be switched on or off, the order is the order of the list, and each step may carry options. A ready-made pipeline cannot be changed (answer 403). The platform refuses steps that cannot work together and says why (for example, a publish step before extraction). Each change of the steps makes a new version; a job that is already running finishes on the version it started on.

### Options of the steps {blue}(suggested){/blue}

| Step | Option | Values |
|---|---|---|
| `validate` | `max_pages` | a whole number from 1 to 2000 |
| `validate` | `max_size_mb` | a whole number from 1 to 200 |
| `ocr` | `language` | `en`, `hi` or `mixed` |
| `extract` | `include_tables` | `true` or `false` |
