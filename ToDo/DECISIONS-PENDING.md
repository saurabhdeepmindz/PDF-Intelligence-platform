# Decisions pending - PDF-Intelligence-platform

Made from `ToDo/decisions.json`. Pending = open, no answer yet. {blue}Suggested = we decided on the client's behalf; the text in blue needs the client's confirmation.{/blue} 219 rows (97 pending, 122 suggested).

## Design decisions

| ID | Item | Status | Suggested or decided by | Date | Source | Owner | Needed by |
|---|---|---|---|---|---|---|---|
| DEC-01 | Hosting form for the first tenant's release | Pending |  |  | G1-01 | Deepmindz product owner with KCHSL | Before estimate sign-off |
| DEC-05 | PDF and OCR libraries after a licence review | Pending |  |  | G1-05 | Deepmindz engineering and legal | Before build |
| DEC-06 | First cloud AI provider and first private model | Pending |  |  | G1-06 | Deepmindz with KCHSL (OI-007, CQ-10) | Before AI steps are built |
| DEC-11 | Delegation of approvals during absence | Pending |  |  | G1-11 | Deepmindz presales | Before stream 3 |
| DEC-12 | Information architecture of A5, A6, A7 (OI-001) | Pending |  |  | G1-12 | Deepmindz presales | Start of stream 3 |
| DEC-13 | Sign-in screens of the developer portal (OI-002) | Pending |  |  | G1-13 | Deepmindz presales | Stream 2 start |
| DEC-14 | Dashboards list after the information architecture is approved (OI-003) | Pending |  |  | G1-14 | Deepmindz presales | After IA approval |
| DEC-15 | Reviewer, viewer and feedback screens (OI-004) | Pending |  |  | G1-15 | Deepmindz presales | Start of stream 3 |
| DEC-77 | {blue}Performance thresholds with no HLD target accepted: gateway overhead under 100 ms, search under 1 s, file check 5 s for 5 MB and 60 s for 1,000 pages, security overhead under 20 ms, rate-limit refusal under 100 ms{/blue} | Suggested | Product owner | 13 Dec 2026 | PERF-THR | KCHSL |  |
| DEC-78 | {blue}Launch workload for performance tests: 5 tenants, 50 console users, 20 requests per second, 100 documents a day{/blue} | Suggested | Product owner | 13 Dec 2026 | PERF-WRK | KCHSL |  |
| DEC-107 | {blue}{blue}Platform default values and ranges of tenant settings: 50 console users, 5,000 documents a month, retention 7 and 7 years, restore window 30 days, time zone Asia/Kolkata, modules documents, search and AI; retention 1 to 10 years, restore window 1 to 90 days{/blue}{/blue} | Suggested | Product owner | 14 Dec 2026 | C-26 | KCHSL |  |
| DEC-110 | {blue}{blue}Workspace hierarchy: organisation, then department directly under it, then project directly under a department; rename only, no move; delete only when empty{/blue}{/blue} | Suggested | Product owner | 14 Dec 2026 | C-26 | Product owner |  |
| DEC-113 | {blue}{blue}Isolation tier is set by the platform administrator; changing it is allowed only while the tenant is being set up; descriptions of the three tiers as written in the API{/blue}{/blue} | Suggested | Product owner | 14 Dec 2026 | G1-09 | Product owner |  |
| DEC-117 | {blue}Keys API design: platform administrator sets or withdraws a tenant's keys (right tenant:keys); body purpose, action, provider, key; test check is form only (data key = base64 of 32 bytes, provider key 20+ characters); keys shown only masked{/blue} | Suggested |  |  | G1-09 | Product owner |  |
| DEC-118 | {blue}tenant_keys table holds references only plus a provider column (one key per AI provider); key material goes to a key service{/blue} | Suggested |  |  | G1-09 | Product owner |  |
| DEC-121 | {blue}Region API design: platform administrator pins a tenant (right tenant:region); only an installation-offered region or on-premise; storage, processing and AI services share one place; change allowed only while the tenant is onboarding, audited with old and new value{/blue} | Suggested |  |  | G1-09 | Product owner |  |
| DEC-126 | {blue}Token call design: public POST /access/token; secret only in the body and never logged, audited or returned; wrong secret and unknown key give one answer; reasons named only after the secret is proved; token life 900 seconds; secret kept as a salted scrypt hash; a stopped tenant gets no token; Idempotency-Key not applied{/blue} | Suggested |  |  | G1-09 | Product owner |  |
| DEC-127 | {blue}application_keys table columns (key_id, name, secret_hash, allowed_operations, expires_at, revoked_at, last_used_at) and test-mode stand-in key test-client-<tenant id>{/blue} | Suggested |  |  | G1-09 | Product owner |  |
| DEC-130 | {blue}Access control design: catalogue of 15 rights, rights of the six standard roles, join table user_roles instead of a JSON list, rights access:read and access:manage, nobody gives rights they do not hold, a tenant keeps one active Tenant Admin, Platform Admin role not assignable by tenant administrators{/blue} | Suggested |  |  | G1-09 | KCHSL |  |
| DEC-133 | {blue}Permissions list answer: right, resource, action, standard_roles, can_give (caller holds the right); a platform administrator has no own tenant and is refused{/blue} | Suggested |  |  | G1-09 | Product owner |  |
| DEC-136 | {blue}Host role map design: whole map replaced in one write; body {entries:[{host_role, role_ids}]}; an unmapped host role gets no rights (the defined minimum) and is audited; same-name host roles in another letter case are one; 50 entries, 5 roles each; table host_role_mappings{/blue} | Suggested |  |  | G1-09 | KCHSL |  |
| DEC-139 | {blue}Sign-in settings and token check design: OIDC with RS256 first; fields sso_method, issuer, audience, jwks_uri, access_token_minutes 5 to 60 (15), session_max_hours 1 to 24 (8); outside addresses must be https and public; 60 seconds of clock slack; new right session:read; table security_settings{/blue} | Suggested |  |  | G1-09 | KCHSL |  |
| DEC-142 | {blue}Encryption design: AES-256-GCM with a 32-byte key, a label of tenant and purpose bound into the seal, one active key and earlier keys that still open, rotation by sealing again, one plain failure when opening fails{/blue} | Suggested |  |  | G1-09 | Product owner |  |
| DEC-145 | {blue}Network allow-list design: allowed_networks in the sign-in settings (50 at most, empty means off), a list excluding the saver needs confirm_lockout, platform administrator not limited, refusals audited with the address, the gate fails closed{/blue} | Suggested |  |  | G1-09 | KCHSL |  |
| DEC-148 | {blue}Secure link design: signed text v1.key.payload.signature (HMAC-SHA-256), 15 minute default and 1440 minute limit, purposes download and preview, a refused link names its reason (altered 404, expired 410, cancelled 410), each use counted and audited without the link text{/blue} | Suggested |  |  | G1-09 | KCHSL |  |
| DEC-159 | {blue}AI provider design: platform-wide providers managed by the platform administrator; connectors openai, anthropic, openai_compatible; 50 providers at most; cloud address https on a public host; local address may be private; key kept only as a reference; test reports ok, unreachable or refused within 10 seconds{/blue} | Suggested |  |  | G1-09 | KCHSL |  |
| DEC-162 | {blue}Private models design: tenant setting ai_private_models_only (default no, set by the tenant or the platform administrator); a private-only tenant uses local models only; unreadable setting means private-only; refusals audited; four capability notes for a private model{/blue} | Suggested |  |  | G1-09 | KCHSL |  |
| DEC-164 | {blue}Routing design: rules by task (structure, summarise, extract, classify, answer) and cost tier (economy, standard, premium) with a chain of up to 4 providers and a time limit (5 to 120 s, 30 default); the platform administrator owns the rules, a tenant administrator owns only its list of forbidden providers; every answer is recorded with provider and model{/blue} | Suggested |  |  | G1-09 | KCHSL |  |
| DEC-166 | {blue}Prompt library design: a version per change (draft), approving makes it the only active version of its task and document type and retires the previous one; switching back is approving an earlier version; the platform administrator keeps platform prompts and a tenant administrator keeps overrides for its own tenant; a tenant sees only active platform prompts; at most 500 versions per scope{/blue} | Suggested |  |  | G1-09 | KCHSL |  |
| DEC-168 | {blue}Structured output: a built-in structure for each of the five tasks, one JSON object per answer, extra fields refused, at most 2 repairs then failed with no value, repair notes name fields and never repeat the answer{/blue} | Suggested |  |  | G1-09 | KCHSL |  |
| DEC-170 | {blue}Cost design: each call recorded once per tenant and request with tokens and cost in whole micro-rupees from the price valid on the day of the call; a call with no price is marked unpriced; reused results cost nothing; rupee only; the platform administrator alone reads the figures; at most a 366-day range{/blue} | Suggested |  |  | G1-09 | KCHSL |  |
| DEC-172 | {blue}Caching design: key from tenant, task, prompt version, model and input; reuse period per tenant (default 24 hours, 0 to 720, 0 = off); only valid, non-empty results up to 1 MB are kept; the entry holds the result, not the input{/blue} | Suggested |  |  | G1-09 | KCHSL |  |
| DEC-174 | {blue}Golden set design: sets owned by the platform or one tenant (the tenant keeps its own), test text only, 1 to 100 documents; a run is queued once at a time and finished by the AI gateway; accuracy is the average share of expected values found, in thousandths; a document is worse when it scores lower than in the last finished run{/blue} | Suggested |  |  | G1-09 | KCHSL |  |
| DEC-176 | {blue}Guardrail design: the platform sets a floor, a tenant can only make it stricter (block beats flag); four kinds of content and four kinds of personal detail; hidden instructions flag the document by default; masking and the instruction search apply to text going to the AI, filters both ways; the audit trail holds kinds and counts, never the text{/blue} | Suggested |  |  | G1-09 | KCHSL |  |
| DEC-179 | {blue}Pipeline design: four ready-made pipelines (standard, scanned, reviewed, scanned-reviewed) over six steps with order rules; a job keeps the pipeline version it started on; a run takes 1 to 50 documents and makes one job per document; a platform administrator cannot run (no tenant){/blue} | Suggested |  |  | G1-09 | KCHSL |  |
| DEC-181 | {blue}Configuration design: only a tenant copies and changes pipelines (a platform administrator has no tenant, ready-made pipelines change with a release); steps are saved as settings (step, enabled, options) in run order; a change of the steps is a new version, a rename is not; a small list of step options{/blue} | Suggested |  |  | G1-09 | KCHSL |  |
| DEC-182 | {blue}Job reading design: progress is the share of steps done, suggested default time limit per step, a platform administrator reads all tenants' jobs (read only){/blue} | Suggested |  |  | G1-09 | KCHSL |  |
| DEC-183 | {blue}Retry design: suggested retries per step, waits 30 s doubling to 15 min, reasons from a short list, a platform administrator may also run a failed job again, run again resets the same job{/blue} | Suggested |  |  | G1-09 | KCHSL |  |
| DEC-184 | {blue}Scheduling design: lanes by plan (enterprise high, standard normal, trial low), a waiting job gains a rank every 10 minutes, off-peak 20:00 to 06:00 UTC until set, run_at and off_peak added to the run request, a platform administrator may cancel any job{/blue} | Suggested |  |  | G1-09 | KCHSL |  |
| DEC-185 | {blue}Plug-in design: code form custom.<name>, registry of up to 50, default limit 300 s and 2 retries, all tenants of the registering project may use its plug-ins{/blue} | Suggested |  |  | G1-09 | KCHSL |  |
| DEC-186 | {blue}Routing design: rule fields (type, language, confidence, page count), actions (send to review, skip a step, reject), low confidence below 0.6 goes to review, up to 20 rules with the first fit deciding, only tenant administrators change rules, `if_version` and `dry_run` added to the change{/blue} | Suggested |  |  | G1-09 | KCHSL |  |
| DEC-187 | {blue}Log design: keeping time 90 days by default (7 to 3650), platform support is the platform administrator role, lines carry a short code and a plain reason, never document text{/blue} | Suggested |  |  | G1-09 | KCHSL |  |
| DEC-189 | {blue}Health design: alert at 500 waiting jobs, 15 minutes oldest wait, 20 percent failures (from 10 jobs); 7 days of history; the tenant view shows only own counts; queue and worker state unknown until built{/blue} | Suggested |  |  | G1-09 | Product owner |  |
| DEC-190 | {blue}Plan design: 10 features and 4 default limits, up to 50 plans, a change can wait for the first of next month, a plan with tenants cannot be retired, a tenant administrator reads only its own plan{/blue} | Suggested |  |  | G1-09 | KCHSL |  |
| DEC-191 | {blue}Quota design: hard and soft limit per measure, soft default 80 percent of hard, the tenant value wins over the plan, only the platform administrator writes, a tenant administrator reads its own, a hard limit stops new use only{/blue} | Suggested |  |  | G1-09 | KCHSL |  |
| DEC-192 | {blue}Metering design: six measures, each count names its source and a source is counted once, storage shows the monthly peak, a tenant administrator reads only its own tenant{/blue} | Suggested |  |  | G1-09 | KCHSL |  |
| DEC-193 | {blue}Licence design: a signed key checked offline with the public key of the solution provider, only a digest kept, warning from 30 days, read-only after the last date, PUT with a caller-chosen identifier creates or replaces{/blue} | Suggested |  |  | G1-09 | KCHSL |  |
| DEC-194 | {blue}Usage statements: one fixed statement for each tenant and closed month, corrections as separate adjustments, export as csv or json through a job{/blue} | Suggested |  |  | G1-09 | KCHSL |  |
| DEC-196 | {blue}Audit trail kept in the database as one chain per tenant, never changed or deleted; search by person, item, action, result and time; export as csv or json through a job; searches are themselves recorded{/blue} | Suggested |  |  | G1-09 | KCHSL |  |
| DEC-197 | {blue}Processing analytics: rates over ended work only, usage counts taken from metering, grouping by step and day, platform administrator only, quality and engagement analytics held back until their source modules exist{/blue} | Suggested |  |  | G1-09 | KCHSL |  |
| DEC-200 | {blue}S51 = US-DEV01-007: credential limits (20 keys, 20 OAuth clients per tenant, key life up to 730 days) and seven OAuth scopes are Suggested values{/blue} | Suggested |  |  | G1-09 | KCHSL |  |
| DEC-201 | {blue}S52 = US-DEV01-009 and US-DEV01-011: notice period 12 months, repeat window 24 hours, per-minute window 60 seconds are Suggested values{/blue} | Suggested |  |  | G1-09 | KCHSL |  |
| DEC-202 | {blue}S53 = US-DEV01-008: only the platform administrator edits the developer portal pages; five first pages are made by the migration{/blue} | Suggested |  |  | G1-09 | KCHSL |  |
| DEC-204 | {blue}S55 = US-ING01-001: single upload limit 25 MB, 20 tags, 20 metadata entries; files kept in a folder behind a storage port until object storage is built{/blue} | Suggested |  |  | G1-09 | KCHSL |  |
| DEC-205 | {blue}S56 = US-ING01-009 and US-ING01-006: status read from the job; metadata merged key by key with the same limits for every tenant{/blue} | Suggested |  |  | G1-09 | KCHSL |  |
| DEC-206 | {blue}S57 = US-ING01-003: platform maximum 500 MB, parts 256 KB to 8 MB, upload open 24 hours, 20 open uploads per tenant{/blue} | Suggested |  |  | G1-09 | KCHSL |  |
| DEC-207 | {blue}S58 = US-ING01-007: six processing profiles, default extract and AI structure, tenant size limit default 100 MB (1 to 500), review profiles need the workflows module{/blue} | Suggested |  |  | G1-09 | KCHSL |  |
| DEC-208 | {blue}S59 = US-ING01-008 and US-ING01-004: duplicate default allow, link answers with the first document, tenant list of allowed fetch hosts, web addresses only, 20 second fetch limit{/blue} | Suggested |  |  | G1-09 | KCHSL |  |
| DEC-209 | {blue}S60 = US-ING01-002: batch limits 20 files and 50 MB by default (tenant settings, up to 100), ZIP accepted with strict limits, each file independent{/blue} | Suggested |  |  | G1-09 | KCHSL |  |
| DEC-210 | {blue}S62 = US-VAL01-001/002: page limit default 2000 pages per document (tenant setting max_pages 1 to 10000), accepted type list is PDF only{/blue} | Suggested |  |  | G1-09 | KCHSL |  |
| DEC-211 | {blue}S63 = US-VAL01-003: the original file is kept unchanged beside the repaired copy{/blue} | Suggested |  |  | G1-09 | KCHSL |  |
| DEC-212 | {blue}S64 = US-VAL01-004: a copy that is not protected is kept beside the original after the password opens a file; the password itself is never kept{/blue} | Suggested |  |  | G1-09 | KCHSL |  |
| DEC-213 | S65 = US-VAL01-005: a quarantined document is released by a tenant administrator through a new route (POST /documents/{id}/release), which the API contract does not have yet | Pending |  |  | G1-09 | Product owner |  |
| DEC-214 | {blue}S65 = US-VAL01-005: any script, launch action, embedded file or rich media quarantines a file; no tenant choice{/blue} | Suggested |  |  | G1-09 | KCHSL |  |
| DEC-215 | {blue}S66 = US-VAL01-006: a page counts as scanned when it holds one picture of at least 800 by 800 points and no visible text; the class names text layer, OCR, per page or form fields as the extraction path{/blue} | Suggested |  |  | G1-09 | KCHSL |  |
| DEC-216 | {blue}S67 = US-VAL01-007: PDF/A and PDF/UA are both checked by default and a failure never blocks unless the tenant sets conformance_block{/blue} | Suggested |  |  | G1-09 | KCHSL |  |
| DEC-217 | {blue}S69 = US-OPS01-001: merge takes 2 to 50 sources, split makes up to 100 parts, split modes are ranges, every_pages and max_mb; right documents:update{/blue} | Suggested |  |  | G1-09 | KCHSL |  |
| DEC-220 | {blue}S70 = US-OPS01-002: up to 20 steps per request, a result of at most 10000 pages, crop in points up to 2000; the history of page changes is the audit trail and the operation record{/blue} | Suggested |  |  | G1-09 | KCHSL |  |
| DEC-222 | {blue}S71 = US-OPS01-003: three quality levels (low, medium, high), fast web view on by default, original kept unless the caller sets replace_original (then the result is the next version){/blue} | Suggested |  |  | G1-09 | KCHSL |  |
| DEC-223 | {blue}S72 = US-OPS01-004: up to 10 stamps per request; image watermark PNG or JPEG up to 512 KB sent as base64; stamped file is a new document{/blue} | Suggested |  |  | G1-09 | KCHSL |  |
| DEC-224 | {blue}S73 = US-OPS01-005: passwords are sealed (AES-256-GCM, SECRET_CIPHER_KEY) in the operation record until the worker uses and removes them; never in logs, audit, errors or answers{/blue} | Suggested |  |  | G1-09 | Product owner |  |
| DEC-225 | {blue}S74 = US-OPS01-006: API-DOC-25 answers 202 with a job; limits 500 bookmarks, 6 levels, 200-character titles; generated bookmarks marked generated{/blue} | Suggested |  |  | G1-09 | KCHSL |  |
| DEC-226 | {blue}S75 = US-OPS01-007: API-DOC-24 takes a list of clean-up actions (flatten forms, flatten annotations, remove metadata, scripts, hidden content); whole document; 202 with a job{/blue} | Suggested |  |  | G1-09 | KCHSL |  |
| DEC-228 | {blue}S76 = US-OPS01-008: PDF/A levels 1b, 2b and 3b; whole document; 202 with a job{/blue} | Suggested |  |  | G1-09 | KCHSL |  |
| DEC-229 | {blue}S77 = US-OPS01-009: page pictures answer 202 with a job (200 when ready) instead of 404; dpi 36 to 300, thumbnail 256 pixels; an identical request is answered from the first{/blue} | Suggested |  |  | G1-09 | Product owner |  |
| DEC-230 | {blue}S78 = US-OPS01-010 finding: a watermark image above about 48 KB is refused with 413 by the 64 KB JSON body limit; raise the limit for the watermark route (for example 1 MB) or send the image as an upload{/blue} | Suggested |  |  | G1-09 | Product owner |  |
| DEC-231 | {blue}S79 = US-DOC01-003: stored files are locked with AES-256-GCM under a per-tenant key derived from the platform key (DOCUMENT_STORAGE_KEY) until KCHSL answers the key-ownership query; every write, read and removal is audited{/blue} | Suggested |  |  | G1-09 | KCHSL |  |
| DEC-232 | {blue}S80 = US-DOC01-004: query q added to API-DOC-06 for the search; page size 25 by default and 100 at most; six sorts; history shown on the single entry only{/blue} | Suggested |  |  | G1-09 | KCHSL |  |
| DEC-233 | {blue}S81 = US-DOC01-005: versions kept in a new table from the second version on; the version number is the version identifier; a file identical to the current version is refused; right documents:create to add a version{/blue} | Suggested |  |  | G1-09 | KCHSL |  |
| DEC-234 | {blue}S82 = US-DOC01-006: dependent data tied to a version number; default current; carry-over off until the customer agrees{/blue} | Suggested |  |  | G1-09 | KCHSL |  |
| DEC-235 | {blue}S83 = US-DOC01-007: six lifecycle states with default moves and roles (A4 publishes and archives; A2/A4 approve; deleted has no way out here){/blue} | Suggested |  |  | G1-09 | KCHSL |  |
| DEC-236 | S83: routes to move a document between review, approved, published and archived are not in the contract | Pending |  |  | G1-09 | Product owner |  |
| DEC-237 | {blue}S84 = US-DOC01-008: retention counts from first storage using the tenant setting document_retention_years (default 7); hold roles A2 and A4; a held document is never deleted or purged{/blue} | Suggested |  |  | G1-09 | KCHSL |  |
| DEC-238 | S84: a route for the list of documents due for purge and the schedule of the purge run are not in the contract | Pending |  |  | G1-09 | Product owner |  |
| DEC-239 | {blue}S84: new error code LEGAL_HOLD (409) on the delete route{/blue} | Suggested |  |  | G1-09 | Product owner |  |
| DEC-240 | {blue}S85 = US-DOC01-009: restore window is the tenant setting restore_window_days (default 30); a restored document returns to its earlier state; restore needs documents:delete (A1, A2, A4){/blue} | Suggested |  |  | G1-09 | KCHSL |  |
| DEC-241 | S85: a route for the recycle-bin list and for 'Remove for good', and the schedule of the clean-up, are not in the contract | Pending |  |  | G1-09 | Product owner |  |
| DEC-242 | {blue}S86 = US-DOC01-010: built now = local disk and NFS; S3-compatible, Azure and Google Cloud are configurable but their connectors come later; a storage can be chosen only after a passing test{/blue} | Suggested |  |  | G1-09 | Product owner |  |
| DEC-243 | S86: moving existing files to another storage (stored_files table) is not part of this story | Pending |  |  | G1-09 | Product owner |  |
| DEC-245 | S87: the 429 rate-limit answer cannot be tested until rate limiting is wired | Pending |  |  | G1-09 | Product owner |  |
| DEC-246 | S88 = US-EXT01-001: the first release reads native PDFs with a light in-house reader behind a replaceable port; the engine for fonts with their own glyph names and composite fonts is to be chosen | Pending |  |  | G1-09 | Product owner |  |
| DEC-247 | {blue}S88: the text is read on first request and kept per version (stand-in for the extraction step of the pipeline); role A4 may read the content; positions are in points from the top left corner{/blue} | Suggested |  |  | G1-09 | Product owner |  |
| DEC-248 | {blue}S89 = US-EXT01-003: bold and italic come from the font name, the descriptor flags and the weight; the body size is the size with most characters; a larger block is one at least 1.15 times the body{/blue} | Suggested |  |  | G1-09 | Product owner |  |
| DEC-249 | {blue}S90 = US-EXT01-002: block types are decided by size, weight, position, repetition and patterns; thresholds (6 percent page strips, 1.15 and 1.5 times the body size, review under 0.7) are to be checked on real documents{/blue} | Suggested |  |  | G1-09 | Product owner |  |
| DEC-250 | S91 = US-EXT01-004: the switch to keep headers and footers is per request (remove_noise=false); a switch kept per document is not built | Pending |  |  | G1-09 | Product owner |  |
| DEC-251 | {blue}S92 = US-EXT01-005: the outline is shown on the layout route; a bookmark with no page target shows page 0; tagged headings show their text only when the file gives it{/blue} | Suggested |  |  | G1-09 | Product owner |  |
| DEC-252 | {blue}S93 = US-EXT01-006: links are listed with their scheme and never opened; unsafe schemes are flagged, not removed{/blue} | Suggested |  |  | G1-09 | Product owner |  |
| DEC-253 | {blue}S94 = US-EXT01-007: properties shown on the layout route, 'not available' when missing; saving them into the document metadata catalogue awaits the product owner{/blue} | Suggested |  |  | G1-09 | Product owner |  |
| DEC-254 | {blue}S95 = US-EXT01-008: language is named only when the script alone says it; a language detection engine is a later choice{/blue} | Suggested |  |  | G1-09 | Product owner |  |
| DEC-255 | {blue}S96 = US-EXT01-009: formulae on the layout route in a LaTeX-style form; review below 0.7 confidence with no guessed form{/blue} | Suggested |  |  | G1-09 | Product owner |  |
| DEC-256 | S97: the 429 rate-limit answer of the content routes cannot be tested until rate limiting is wired | Pending |  |  | G1-09 | Product owner |  |
| DEC-257 | {blue}S98 = US-OCR01-002: a clearly named stand-in OCR engine (reads only the project test typeface) now; the real engine is chosen after the licence review{/blue} | Suggested |  |  | G1-09 | Product owner |  |
| DEC-258 | S98: which real OCR engine replaces the stand-in (open-source or cloud), with its licence and languages | Pending |  |  | G1-09 | Product owner |  |
| DEC-259 | {blue}S99 = US-OCR01-003: usable text means at least 3 letters or digits and no undecoded part; routing off recognises every picture page (or only the named pages){/blue} | Suggested |  |  | G1-09 | Product owner |  |
| DEC-260 | {blue}S100 = US-OCR01-004: clean-up profile by request (default every step); orientation found by trying quarter turns; tilt searched within 8 degrees{/blue} | Suggested |  |  | G1-09 | Product owner |  |
| DEC-261 | {blue}S101 = US-OCR01-005: tenant setting ocr_languages (default en); a request can override; a language with no active pack is refused with the available list{/blue} | Suggested |  |  | G1-09 | Product owner |  |
| DEC-262 | {blue}S102 = US-OCR01-006: the searchable copy is stored as a new version of the same document (original kept); written as an update at the end of the file so the original bytes stay untouched{/blue} | Suggested |  |  | G1-09 | Product owner |  |
| DEC-263 | S102: which route starts the searchable PDF (suggested POST /documents/{id}/operations/searchable-pdf, queued like the other document operations) | Pending |  |  | G1-09 | Product owner |  |
| DEC-264 | {blue}S103 = US-OCR01-007: handwriting is off unless the request says handwriting=on; handwritten words are marked kind=handwritten; signatures are reported by place only{/blue} | Suggested |  |  | G1-09 | Product owner |  |
| DEC-265 | {blue}S104 = US-OCR01-008: a cloud engine is used only for a tenant that set ocr_allow_cloud (default false); the platform default engine is always offline and cannot be switched off{/blue} | Suggested |  |  | G1-09 | Product owner |  |
| DEC-266 | {blue}S104: new tenant settings ocr_engine (default: the platform default) and ocr_allow_cloud (default false); new rights engines:read and engines:manage for the platform administrator{/blue} | Suggested |  |  | G1-09 | Product owner |  |
| DEC-267 | S104: the real text-recognition engine (open-source or cloud), its licence and languages; the open-source and cloud engines are placeholders until then | Pending |  |  | G1-09 | Product owner |  |
| DEC-268 | {blue}S105 = US-OCR01-009: threshold = tenant setting ocr_flag_below (default 85 percent), request option flag_below; a reading with reviewer corrections is never replaced by another reading{/blue} | Suggested |  |  | G1-09 | Product owner |  |
| DEC-269 | S105: which route lets a reviewer correct a flagged word (suggested PUT /documents/{id}/content/ocr/corrections) and who may use it | Pending |  |  | G1-09 | Product owner |  |
| DEC-270 | S106: the 429 rate-limit answer of the OCR and engine routes cannot be tested until rate limiting is wired | Pending |  |  | G1-09 | Product owner |  |
| DEC-271 | {blue}S107 = US-STR01-001: the level of a heading comes from the bookmarks or tags of the file, else its number, else its looks; a document with no headings is one section with a note{/blue} | Suggested |  |  | G1-09 | Product owner |  |
| DEC-272 | {blue}S108 = US-STR01-002: content before the first heading goes to an opening section; content is flagged as doubtful below confidence 0.6{/blue} | Suggested |  |  | G1-09 | Product owner |  |
| DEC-273 | {blue}S109 = US-STR01-003: numbering is kept as found; gaps, repeats and steps back are only listed{/blue} | Suggested |  |  | G1-09 | Product owner |  |
| DEC-274 | {blue}S110 = US-STR01-004: the model is asked only about doubtful blocks (heading under 0.7, paragraph under 0.6), up to 20 per document by default{/blue} | Suggested |  |  | G1-09 | Product owner |  |
| DEC-275 | {blue}S111 = US-STR01-005: chunks of 50 pages overlapping by 2, 2 retries per chunk, settings per profile{/blue} | Suggested |  |  | G1-09 | Product owner |  |
| DEC-276 | {blue}S112 = US-STR01-006: schema 1.0 of document, sections and blocks; Markdown and HTML on request; older schema versions stay on offer 12 months; five structuring tenant settings (AI limit 20, chunks 50/2/2, flag below 60 percent){/blue} | Suggested |  |  | G1-09 | Product owner |  |
| DEC-277 | {blue}S113 = US-STR01-007: 3 attempts per structure, later ones without the model; a structure that never passes is needs_review with the reason{/blue} | Suggested |  |  | G1-09 | Product owner |  |
| DEC-278 | {blue}S114 = US-STR01-008: more than 25 percent of nodes flagged (at least 3 flags) or failed checks send the document to review; the score below which a node is flagged is the tenant setting structure_flag_below (default 60){/blue} | Suggested |  |  | G1-09 | Product owner |  |
| DEC-279 | {blue}S115 = US-STR01-009: every build is kept as a numbered version; the platform does the build at once until workers exist; a range keeps the headings outside it as they were{/blue} | Suggested |  |  | G1-09 | Product owner |  |
| DEC-280 | S115: routes and rights to compare two builds and to restore an earlier build (suggested GET .../content/structure/versions and POST .../content/structure/restore) | Pending |  |  | G1-09 | Product owner |  |
| DEC-281 | {blue}S116 = US-STR01-010: a profile is plain heading words with levels (no patterns), versioned per tenant, eight kinds of document{/blue} | Suggested |  |  | G1-09 | Product owner |  |
| DEC-282 | S116: route and rights to define, change and read document type profiles (suggested PUT/GET /api/v1/structure/profiles/{code}, tenant administrator) and the console screen for them | Pending |  |  | G1-09 | Product owner |  |
| DEC-283 | {blue}S117 = US-STR01-011: a lesson is the shape of the corrected text, per tenant (and kind of document), learning on by default and switchable{/blue} | Suggested |  |  | G1-09 | Product owner |  |
| DEC-284 | S117: route and rights to teach a correction and to list and remove lessons (suggested POST/GET/DELETE /api/v1/structure/lessons, tenant administrator and reviewers) and the console screen | Pending |  |  | G1-09 | Product owner |  |
| DEC-285 | S118: the 429 rate-limit answer of the structuring routes cannot be tested until rate limiting is wired | Pending |  |  | G1-09 | Product owner |  |
| DEC-286 | {blue}S119 = US-RCH01-001: tables are found from the alignment of the text (no drawn lines), a guessed merged cell or many empty cells flags the table, flag level 70 percent as a query value{/blue} | Suggested |  |  | G1-09 | Product owner |  |
| DEC-287 | S119: the 429 rate-limit answer of the tables route cannot be tested until rate limiting is wired | Pending |  |  | G1-09 | Product owner |  |
| DEC-288 | {blue}S120 = US-RCH01-002: pictures are read from the page each time, a JPEG is given as the very file, plain pictures as lossless PNG, previews of 96 pixels{/blue} | Suggested |  |  | G1-09 | Product owner |  |
| DEC-289 | S120: previews of larger JPEG, CMYK and CCITT pictures need an image library (not in the project) | Pending |  |  | G1-09 | Product owner |  |
| DEC-290 | {blue}S121 = US-RCH01-003: empty fields are listed and marked empty; password values and signature bytes are never returned; scripts never run{/blue} | Suggested |  |  | G1-09 | Product owner |  |
| DEC-291 | {blue}S122 = US-RCH01-004: pairs are on the fields route; labels are named in each request, flag below 70%{/blue} | Suggested |  |  | G1-09 | Product owner |  |
| DEC-292 | {blue}S123 = US-RCH01-007: annotations are given on the fields route, marked text as whole blocks, source always 'file'{/blue} | Suggested |  |  | G1-09 | Product owner |  |
| DEC-294 | S124: a real model for charts (and the picture sent to it) is not chosen | Pending |  |  | G1-09 | Product owner |  |
| DEC-296 | S125: other code kinds (QR version 11 and above, Data Matrix, PDF417, Code 39) and codes in JPEG pictures are not read | Pending |  |  | G1-09 | Product owner |  |
| DEC-297 | S126: the 429 rate-limit answer of the extraction routes cannot be tested until rate limiting is wired | Pending |  |  | G1-09 | Product owner |  |
| DEC-299 | S127: right documents:update for the insight request, 60% default limit, and the worker that keeps results (ai_results) stay Suggested | Pending |  |  | G1-09 | Product owner |  |
| DEC-303 | S130: right documents:read for the extraction and a flat schema (no lists or nested objects) stay Suggested | Pending |  |  | G1-09 | Product owner |  |
| DEC-304 | S131 = US-INS01-005: right documents:read, answer at once (200), and the question and answer audited as digests (not text) stay Suggested | Pending |  |  | G1-09 | Product owner |  |
| DEC-305 | S132 = US-INS01-006: human review of a translation is only requested (for_review kept with the job) until the review module exists; limits of 500 pieces and 60000 characters stay Suggested | Pending |  |  | G1-09 | Product owner |  |
| DEC-306 | S133 = US-INS01-007: the wording of the statement 'a reading of the text and not legal advice', 200 items at most and no comparison of deadlines with today's date stay Suggested | Pending |  |  | G1-09 | Product owner |  |
| DEC-307 | S134 = US-INS01-008: the three reading levels (simple, standard, professional) and the reading measure (words per sentence) stay Suggested | Pending |  |  | G1-09 | Product owner |  |
| DEC-308 | S135 = US-INS01-010: an untied statement is left out and counted (not shown as 'unsupported'); keeping citations with saved results waits for the result store | Pending |  |  | G1-09 | Product owner |  |
| DEC-309 | S136 = US-INS01-009: feedback analytics gets a route (API-CNT-13) that takes the comments in the body; right documents:read and the 500-comment limit stay Suggested; stored comments wait for the FBK module | Pending |  |  | G1-09 | Product owner |  |
| DEC-310 | S137: the 429 rate-limit answer of the INS routes cannot be tested until rate limiting is wired | Pending |  |  | G1-09 | Product owner |  |
| DEC-311 | S138 = US-SRC01-001: right documents:read, answer at once (200), fixed limits (50 results, 200 characters, 200 documents) and an in-memory stand-in engine stay Suggested; a stored index and per-tenant limits are open | Pending |  |  | G1-09 | Product owner |  |
| DEC-312 | S139 = US-SRC01-002: the 0.2 closeness floor, numbers kept in memory and the model chosen when the service is built stay Suggested; a vector store and a per-tenant model setting are open | Pending |  |  | G1-09 | Product owner |  |
| DEC-313 | S140 = US-SRC01-003: hybrid ranking as a weighted sum with default weights 0.5/0.5 set in the service; a tenant setting for the weights is open | Pending |  |  | G1-09 | Product owner |  |
| DEC-314 | S141 = US-SRC01-004: rights documents:read / documents:update, fixed limits (100 collections, 1000 documents each) and no Idempotency-Key on collection routes stay Suggested | Pending |  |  | G1-09 | Product owner |  |
| DEC-315 | S142 = US-SRC01-005: right documents:read for the ask route, 8 passages and a conversation sent by the application stay Suggested | Pending |  |  | G1-09 | Product owner |  |
| DEC-316 | S143 = US-SRC01-006: usable statuses stand for visible and rights by section/collection/sharing are not built; both stay Suggested | Pending |  |  | G1-09 | Product owner |  |
| DEC-317 | S144 = US-SRC01-007: the 429 rate limit of the search routes cannot be tested until rate limiting is wired | Pending |  |  | G1-09 | Product owner |  |
| DEC-318 | S145 = US-CMP01-001: right documents:read, 201 at once (no job) and the limit of 2000 blocks stay Suggested | Pending |  |  | G1-09 | Product owner |  |
| DEC-319 | S146 = US-CMP01-002: the match rule, the doubtful limit 0.8 and the limit of 500 sections stay Suggested | Pending |  |  | G1-09 | Product owner |  |
| DEC-320 | S147 = US-CMP01-003: 12 statements at most and the right documents:read stay Suggested; no approve route yet | Pending |  |  | G1-09 | Product owner |  |
| DEC-321 | S148 = US-CMP01-004: feedback is sent with the request until module 25 stores it; limits stay Suggested | Pending |  |  | G1-09 | Product owner |  |
| DEC-322 | S149 = US-CMP01-005: page pictures only for the current version; pages paired by number stay Suggested | Pending |  |  | G1-09 | Product owner |  |
| DEC-323 | S150 = US-CMP01-006: the 429 rate limit of the comparison routes cannot be tested until rate limiting is wired | Pending |  |  | G1-09 | Product owner |  |
| DEC-324 | S151 = US-REV01-001: one review per document, with the document identifier as review_id, is Suggested | Pending |  |  | G1-09 | Product owner |  |
| DEC-325 | S152 = US-REV01-002: review:approve is the right to edit and an item is held for 30 minutes | Pending |  |  | G1-09 | Product owner |  |
| DEC-326 | S153 = US-REV01-003: renumbering by place, merge within one parent and a split that keeps the whole source region stay Suggested | Pending |  |  | G1-09 | Product owner |  |
| DEC-327 | S154 = US-REV01-004: queue order, the meaning of waiting and done, the 30 minute hold and the threshold from the structure setting stay Suggested | Pending |  |  | G1-09 | Product owner |  |
| DEC-328 | S155 = US-REV01-005: 1 to 3 approval levels per tenant, a different approver at each level and a restart after an edit or a return stay Suggested | Pending |  |  | G1-09 | Product owner |  |
| DEC-329 | S156 = US-REV01-006: undo as an operation of API-REV-04, only when no later change touched the same sections, stays Suggested | Pending |  |  | G1-09 | Product owner |  |
| DEC-330 | S157 = US-REV01-007: a split part keeping the region of the whole old section stays Suggested | Pending |  |  | G1-09 | Product owner |  |
| DEC-331 | S158 = US-REV01-008: which corrections of a table are allowed (cell text, deleting rows and columns) stays Suggested | Pending |  |  | G1-09 | Product owner |  |
| DEC-332 | S159 = US-REV01-009: the 429 rate limit cannot be tested until rate limiting is wired, and the 64 KB body limit is below the 200000 characters of a section text | Pending |  |  | G1-09 | Product owner |  |
| DEC-333 | S160 = US-PUB01-001: right publish:publish, note up to 500 characters, repeat answers 200 with changed false and a newer version replaces the published one stay Suggested | Pending |  |  | G1-09 | Product owner |  |
| DEC-334 | S161 = US-PUB01-002: names compared exactly, all users until set, and a selected audience needing at least one name stay Suggested | Pending |  |  | G1-09 | Product owner |  |
| DEC-335 | S162 = US-PUB01-008: who runs the schedule every minute (the event worker has no scheduler yet) stays open | Pending |  |  | G1-09 | Product owner |  |

## Assumptions

| ID | Item | Status | Suggested or decided by | Date | Source | Owner | Needed by |
|---|---|---|---|---|---|---|---|
| DEC-29 | {blue}One cloud AI provider and one private model are enough for the first release{/blue} | Suggested |  |  | G2-07 |  |  |
| DEC-33 | {blue}English is the only language in the first release for screens, messages, OCR and AI (Q-006){/blue} | Suggested |  |  | G2-11 |  |  |

## Confirmations needed from the client

| ID | Item | Status | Suggested or decided by | Date | Source | Owner | Needed by |
|---|---|---|---|---|---|---|---|
| DEC-49 | {blue}Availability: 99.9 percent a month, hosted{/blue} | Suggested |  |  | C-04 | Client |  |
| DEC-50 | {blue}Response times: API reads p95 under 300 ms, writes under 800 ms; page load under 2.5 s{/blue} | Suggested |  |  | C-05 | Client |  |
| DEC-51 | {blue}RPO and RTO: 1 hour and 4 hours, hosted{/blue} | Suggested |  |  | C-06 | Client |  |
| DEC-54 | {blue}Retention: Documents and audit seven years; restore window 30 days; all per tenant{/blue} | Suggested |  |  | C-09 | Client |  |
| DEC-55 | {blue}Security testing: A vulnerability assessment and penetration test before go-live, arranged by Deepmindz and not priced here{/blue} | Suggested |  |  | C-10 | Client |  |
| DEC-57 | {blue}Environments: Development, UAT, production{/blue} | Suggested |  |  | C-12 | Client |  |
| DEC-58 | {blue}Code hosting and hand-over: Deepmindz's Git repository; source hand-over only by agreement{/blue} | Suggested |  |  | C-13 | Client |  |
| DEC-59 | {blue}Backups: Point-in-time 35 days, monthly snapshots, quarterly restore test{/blue} | Suggested |  |  | C-14 | Client |  |
| DEC-61 | {blue}Who bears AI provider cost: Charged through the tenant's plan from recorded usage{/blue} | Suggested |  |  | C-16 | Client |  |
| DEC-62 | {blue}Message channels: E-mail and in-app first; cost of other channels to the tenant{/blue} | Suggested |  |  | C-17 | Client |  |
| DEC-66 | {blue}Support model: Business-hours support after go-live; no 24x7 desk{/blue} | Suggested |  |  | C-21 | Client |  |
| DEC-100 | Confirm the three extra tenants columns (previous_status, deletion_requested_at, deletion_due_at) and the plans stub table | Pending |  |  | ICR-03 | Product owner |  |
| DEC-101 | Confirm role names A3 and A4 and the rights tenant:create, read, suspend, reactivate, delete | Pending |  |  | ICR-03 | Product owner |  |
| DEC-102 | Waiting period of 30 days before a deleted tenant's data is removed (HLD C-27) | Pending |  |  | ICR-03 | KCHSL |  |

## Other open points

| ID | Item | Status | Suggested or decided by | Date | Source | Owner | Needed by |
|---|---|---|---|---|---|---|---|
| DEC-80 | Accuracy benchmarks: left open; need an accuracy target and a golden set from KCHSL (FRD Q-010, risk R1); no target will be invented | Pending |  |  | PERF-ACC | KCHSL |  |
| DEC-95 | Mark steps S28 (prd-from-lld) and S29 (dev-from-lld) Done or keep them In progress | Pending |  |  | ICR-03 | Product owner |  |
| DEC-99 | Railway plan, size and cost; OpenSearch size | Pending |  |  | ICR-03 | Product owner |  |
| DEC-103 | A search or document result that holds a record of another tenant: refuse the whole result, or filter it out | Pending |  |  | ICR-03 | Product owner |  |
| DEC-104 | Remove the test-mode sign-in stand-in when the identity library is built | Pending |  |  | ICR-03 | Product owner |  |
| DEC-105 | Update the skills copy_pseudo, create-project-wiring, create-ci-cd and dev/prd-from-lld for the source-code/ folder | Pending |  |  | ICR-03 | Product owner |  |
| DEC-106 | Two gaps have no epic: GAP-001 (SDK stream) and GAP-002 (CI/CD step) | Pending |  |  | ICR-03 | Product owner |  |
| DEC-108 | Tenant settings left out of S06: pipelines and AI models (FR-154.1) and plan limits as a ceiling on tenant limits | Pending |  |  | C-26 | Product owner |  |
| DEC-111 | Workspace content rules left open: documents and members in one place (AC-TEN-09), settings inherited and overridden (AC-TEN-10), usage per level (AC-TEN-11), moving a workspace, and a limit on workspaces per tenant | Pending |  |  | C-26 | Product owner |  |
| DEC-114 | How a tenant that already holds data moves to another isolation tier (planned, tested move with no loss of data, AC-TEN-13), who approves it, and proof that features behave the same in every tier (AC-TEN-14) | Pending |  |  | G1-09 | Product owner |  |
| DEC-119 | Real key service (KMS), live check of a provider key, re-encryption after a key change, tenant-administrator self-service for keys; and whether customer keys are in the first release (HLD says later) | Pending |  |  | G1-09 | Product owner; KCHSL for first release |  |
| DEC-122 | Moving a tenant that already holds data to another region, who approves it; and making storage, processing and AI services obey the pin (AC-TEN-17); the real list of regions for KCHSL | Pending |  |  | G1-09 | Product owner; KCHSL for the region list |  |
| DEC-124 | Wire the rate limiter to the routes (429 and rate-limit headers) and add an audit and security-log read operation, so the last two skipped tests of the security pack can run | Pending |  |  | G1-09 | Product owner |  |
| DEC-128 | Real token signing and the guard check of a token; signed requests; rate limit and lock after repeated failed key attempts | Pending |  |  | G1-09 | Product owner |  |
| DEC-131 | Real ending of sessions after a role change and making of users (federation story) are stand-ins in test mode; correction: application key endpoints API-ACC-09 to 12 belong to epic DEV-01, not US-IDN01-009 | Pending |  |  | G1-09 | Product owner |  |
| DEC-134 | Permissions on collections, documents, versions and sections, narrowing and widening, and search and export respecting them (AC-IDN-09 to 11, and who can reach an item and why) wait for the document module | Pending |  |  | G1-09 | Product owner |  |
| DEC-137 | The host role map is applied at sign-in only when the federation story (US-IDN01-008) calls resolve | Pending |  |  | G1-09 | Product owner |  |
| DEC-140 | Identity token check has no route: the session story must call IdentityTokenService, the host role map resolve and open the session; real key-set fetch with a time limit and allow list; SAML | Pending |  |  | G1-09 | Product owner |  |
| DEC-143 | The storing modules must call DataEncryptor for documents, outputs and records; the real key store and rotation schedule come with deployment; isSecureTransport is called by no route yet | Pending |  |  | G1-09 | Product owner |  |
| DEC-146 | Network allow-list needs a trusted proxy setting to read the real address behind Railway or AWS, and an operator recovery for a tenant that locked itself out | Pending |  |  | G1-09 | Product owner |  |
| DEC-149 | Secure links: the contract has no route to cancel a link, the document lookup is a test-mode stand-in until the DOC module, and the signing key is made at start-up (links die on restart) until the key store decision | Pending |  |  | G1-09 | Product owner |  |
| DEC-165 | Routing points at providers with an optional model name until the model catalogue (models, capabilities, cost tier, rank) is built; then rules should point at models | Pending |  |  | G1-09 | Product owner |  |
| DEC-167 | Whether a second person must approve a prompt version before it becomes active (table has an `approved` state ready) | Pending |  |  | G1-09 | KCHSL |  |
| DEC-169 | Structures of the tasks are built in; whether the platform administrator should edit them through the API (needs a table and routes) | Pending |  |  | G1-09 | Product owner |  |
| DEC-171 | How prices are maintained: the contract has no route to add a price (HLD names GET /api/v1/ai/prices, not in the register); a library method exists | Pending |  |  | G1-09 | Product owner |  |
| DEC-173 | Whether a result given by a fall-back model may be reused for a request that would first go to another model | Pending |  |  | G1-09 | Product owner |  |
| DEC-175 | How a run is followed and executed: the gateway must call completeRun with the answers; no route follows a run | Pending |  |  | G1-09 | Product owner |  |
| DEC-177 | Which kinds of personal data must be masked and for which tenants (FRD query), and the review queue that shows flagged documents | Pending |  |  | G1-09 | KCHSL |  |
| DEC-180 | Document check at run time and the queue: until the document modules and the queue exist any valid document identifier is accepted and the jobs wait queued | Pending |  |  | G1-09 | Product owner |  |

