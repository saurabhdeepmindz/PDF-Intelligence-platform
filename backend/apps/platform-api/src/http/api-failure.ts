/**
 * @file    api-failure.ts
 * @module  EPIC-TEN-01 Tenant management, isolation and regions
 *
 * @description
 * The standard error answer of the tenant controllers. In plain words: turns an error thrown by a rule into the status and the
 * standard error body of the contract, so every tenant controller answers a refusal the same way.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-TEN-01-tenant-management-v0.1.md
 * @lld-file      docs/modules/TEN/lld/EPIC-TEN-01/LLD-EPIC-TEN-01-tenant-management-v0.1.md
 * @pseudo-source docs/modules/TEN/lld/EPIC-TEN-01/pseudo-code/backend/apps/platform-api/src/http/api-failure.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story   US-TEN01-004, US-TEN01-006
 * @subtask ST-TEN01-004-BE-01
 */
import { HttpException } from '@nestjs/common';

export interface ApiCall {
  method: string;
  path: string;
  credential?: string;
  params?: Record<string, string>;
  query?: Record<string, string>;
  body?: unknown;
  idempotencyKey?: string;
  /** The network address of the caller as the server sees it. */
  clientAddress?: string;
  requestId: string;
}
/** An answer is JSON, or (when `file` is set) a file: the router sends the bytes with the type and a download name, never as a page. */
export interface ApiAnswer { status: number; body: unknown; file?: { contentType: string; name: string; bytes: Buffer } }

const KNOWN: Record<string, { status: number; code: string; message: string; field?: { name: string; message: string } }> = {
  NOT_FOUND: { status: 404, code: 'NOT_FOUND', message: 'The tenant was not found.' },
  NETWORK_NOT_ALLOWED: { status: 403, code: 'NETWORK_NOT_ALLOWED', message: 'This network is not allowed to reach this tenant.' },
  PIPELINE_READ_ONLY: { status: 403, code: 'FORBIDDEN', message: 'A ready-made pipeline cannot be changed. Copy it and change the copy.' },
  PIPELINE_NAME_TAKEN: { status: 422, code: 'PIPELINE_NAME_TAKEN', message: 'Another pipeline of yours already has this name.', field: { name: 'name', message: 'is already used' } },
  PIPELINE_LIMIT_REACHED: { status: 422, code: 'PIPELINE_LIMIT_REACHED', message: 'You already keep the most pipelines allowed.', field: { name: 'name', message: 'the limit of pipelines is reached' } },
  REVIEW_CHANGED: { status: 409, code: 'CONFLICT', message: 'Someone else changed this review since you read it.' },
  REVIEW_CLAIMED: { status: 409, code: 'CONFLICT', message: 'Another reviewer holds this item.' },
  PUBLICATION_CHANGED: { status: 409, code: 'CONFLICT', message: 'The publication was changed by someone else. Read it again.' },
  DOWNLOAD_BLOCKED: { status: 403, code: 'FORBIDDEN', message: 'The publisher has blocked download of this document.' },
  NOT_APPROVED: { status: 409, code: 'CONFLICT', message: 'The review has not completed all its approvals, so the document cannot be published.' },
  REDACTION_APPLIED: { status: 409, code: 'CONFLICT', message: 'This proposal of redaction was already applied or is being applied.' },
  DOCUMENT_CHANGED: { status: 409, code: 'CONFLICT', message: 'The document changed since this proposal was made. Find the sensitive data again.' },
  REVIEW_CLOSED: { status: 409, code: 'CONFLICT', message: 'The review is approved and can no longer be changed.' },
  UNDO_BLOCKED: { status: 409, code: 'CONFLICT', message: 'This change cannot be undone.' },
  EVENT_NOT_FOUND: { status: 404, code: 'NOT_FOUND', message: 'That change was not found in the history of this review.' },
  EXTRACTION_NOT_FOUND: { status: 404, code: 'NOT_FOUND', message: 'That table, field or pair was not found in this document.' },
  APPROVER_REPEATED: { status: 409, code: 'CONFLICT', message: 'Each level of approval needs a different approver.' },
  NODE_NOT_FOUND: { status: 404, code: 'NOT_FOUND', message: 'The section was not found in this review.' },
  PIPELINE_CHANGED: { status: 409, code: 'CONFLICT', message: 'The pipeline was changed by someone else. Read it again and try again.' },
  COLLECTION_NOT_FOUND: { status: 404, code: 'NOT_FOUND', message: 'The collection was not found.' },
  DOCUMENT_NOT_FOUND: { status: 404, code: 'NOT_FOUND', message: 'The document was not found in this tenant or in this collection.' },
  COLLECTION_NAME_TAKEN: { status: 422, code: 'COLLECTION_NAME_TAKEN', message: 'Another collection of yours already has this name.', field: { name: 'name', message: 'is already used' } },
  COLLECTION_LIMIT_REACHED: { status: 422, code: 'COLLECTION_LIMIT_REACHED', message: 'You already keep the most collections allowed.', field: { name: 'name', message: 'the limit of collections is reached' } },
  COLLECTION_FULL: { status: 422, code: 'COLLECTION_FULL', message: 'This collection already holds the most documents allowed.', field: { name: 'document_id', message: 'the collection is full' } },
  JOB_NOT_FOUND: { status: 404, code: 'NOT_FOUND', message: 'The job was not found.' },
  JOB_NOT_RERUNNABLE: { status: 409, code: 'CONFLICT', message: 'Only a failed job can be run again.' },
  JOB_NOT_CANCELLABLE: { status: 409, code: 'CONFLICT', message: 'Only a queued or running job can be cancelled.' },
  PIPELINE_NOT_FOUND: { status: 404, code: 'NOT_FOUND', message: 'The pipeline was not found.' },
  GOLDEN_SET_NOT_FOUND: { status: 404, code: 'NOT_FOUND', message: 'The golden set was not found.' },
  GOLDEN_NAME_TAKEN: { status: 422, code: 'GOLDEN_NAME_TAKEN', message: 'Another golden set already has this name.', field: { name: 'name', message: 'is already used' } },
  GOLDEN_LIMIT_REACHED: { status: 422, code: 'GOLDEN_LIMIT_REACHED', message: 'The most golden sets allowed are already kept.', field: { name: 'name', message: 'the limit of golden sets is reached' } },
  RUN_IN_PROGRESS: { status: 422, code: 'RUN_IN_PROGRESS', message: 'This golden set is already being evaluated.', field: { name: 'golden_set_id', message: 'a run is still open' } },
  PRIVATE_MODELS_ONLY: { status: 422, code: 'PRIVATE_MODELS_ONLY', message: 'This tenant uses private models only.', field: { name: 'provider_id', message: 'is a cloud provider' } },
  PROVIDER_DISABLED: { status: 422, code: 'PROVIDER_DISABLED', message: 'The AI provider is switched off.', field: { name: 'provider_id', message: 'is switched off' } },
  PROMPT_NOT_FOUND: { status: 404, code: 'NOT_FOUND', message: 'The prompt was not found.' },
  PROMPT_STATE_NOT_ALLOWED: { status: 422, code: 'PROMPT_STATE_NOT_ALLOWED', message: 'This prompt version is already the active one.' },
  PROMPT_LIMIT_REACHED: { status: 422, code: 'PROMPT_LIMIT_REACHED', message: 'The library already holds the most prompt versions it allows.', field: { name: 'text', message: 'the limit of prompt versions is reached' } },
  PROVIDER_NOT_FOUND: { status: 404, code: 'NOT_FOUND', message: 'The AI provider was not found.' },
  PROVIDER_NAME_TAKEN: { status: 422, code: 'PROVIDER_NAME_TAKEN', message: 'Another AI provider already has this name.', field: { name: 'name', message: 'is already used' } },
  PROVIDER_LIMIT_REACHED: { status: 422, code: 'PROVIDER_LIMIT_REACHED', message: 'The platform already holds the most AI providers it allows.', field: { name: 'name', message: 'the limit of providers is reached' } },
  LINK_ALTERED: { status: 404, code: 'LINK_ALTERED', message: 'This link is not valid.' },
  LINK_EXPIRED: { status: 410, code: 'LINK_EXPIRED', message: 'This link has expired.' },
  BACKEND_ACTIVE: { status: 422, code: 'BACKEND_ACTIVE', message: 'This storage is in use. Choose another storage first, then change this one.', field: { name: 'backend_id', message: 'is the storage in use' } },
  BACKEND_NOT_READY: { status: 422, code: 'BACKEND_NOT_READY', message: 'A storage can be chosen only when it is switched on, its connector is built and its last test passed.', field: { name: 'active', message: 'is not ready to be chosen' } },
  OCR_CORRECTED: { status: 422, code: 'OCR_CORRECTED', message: 'This reading holds corrections made by reviewers, so a reading with other options would throw them away. Ask for the reading that was corrected.' },
  ENGINE_DEFAULT: { status: 422, code: 'ENGINE_DEFAULT', message: 'This engine is the default. Make another offline engine the default first, then change this one.', field: { name: 'engine_id', message: 'is the default engine' } },
  ENGINE_NOT_READY: { status: 422, code: 'ENGINE_NOT_READY', message: 'An engine can be made the default only when it is offline, switched on, its connector is built and its last test passed.', field: { name: 'default', message: 'is not ready to be chosen' } },
  ENGINE_NAME_TAKEN: { status: 422, code: 'ENGINE_NAME_TAKEN', message: 'Another engine already has this name.', field: { name: 'name', message: 'is already used' } },
  BACKEND_NAME_TAKEN: { status: 422, code: 'BACKEND_NAME_TAKEN', message: 'Another storage already has this name.', field: { name: 'name', message: 'is already used' } },
  RESTORE_WINDOW_OVER: { status: 422, code: 'RESTORE_WINDOW_OVER', message: 'The restore window of this document is over, so it can no longer be restored.', field: { name: 'document_id', message: 'is past its restore window' } },
  CONTENT_UNREADABLE: { status: 422, code: 'CONTENT_UNREADABLE', message: 'The text of this document cannot be read.', field: { name: 'document_id', message: 'cannot be read' } },
  LEGAL_HOLD: { status: 409, code: 'LEGAL_HOLD', message: 'This document is on legal hold and cannot be deleted. Release the hold first.' },
  LINK_CANCELLED: { status: 410, code: 'LINK_CANCELLED', message: 'This link was cancelled.' },
  FORBIDDEN: { status: 403, code: 'FORBIDDEN', message: 'You are not allowed to do this.' },
  TRANSITION_REFUSED: { status: 422, code: 'STATE_NOT_ALLOWED', message: 'This step is not allowed from the current state.', field: { name: 'status', message: 'not allowed from the current state' } },
  WAITING_PERIOD_OVER: { status: 422, code: 'WAITING_PERIOD_OVER', message: 'The waiting period is over, so the deletion cannot be cancelled.', field: { name: 'status', message: 'waiting period is over' } },
  WORKSPACE_NOT_FOUND: { status: 404, code: 'NOT_FOUND', message: 'The workspace was not found.' },
  WORKSPACE_NOT_EMPTY: { status: 422, code: 'WORKSPACE_NOT_EMPTY', message: 'The workspace still has workspaces below it.', field: { name: 'workspace_id', message: 'has workspaces below it' } },
  REGION_MOVE_NOT_ALLOWED: { status: 422, code: 'REGION_MOVE_NOT_ALLOWED', message: 'A tenant that is already in use cannot change its data region here; a planned move is needed.', field: { name: 'region', message: 'cannot change while the tenant is in use' } },
  TIER_MOVE_NOT_ALLOWED: { status: 422, code: 'TIER_MOVE_NOT_ALLOWED', message: 'A tenant that is already in use cannot change its isolation tier here; a planned move is needed.', field: { name: 'isolation_tier', message: 'cannot change while the tenant is in use' } },
  KEY_NOT_FOUND: { status: 404, code: 'NOT_FOUND', message: 'The tenant holds no key of this kind.' },
  INVALID_CREDENTIALS: { status: 401, code: 'INVALID_CREDENTIALS', message: 'The key or the secret is not valid.' },
  KEY_REVOKED: { status: 401, code: 'KEY_REVOKED', message: 'This key has been revoked.' },
  KEY_EXPIRED: { status: 401, code: 'KEY_EXPIRED', message: 'This key has expired.' },
  TENANT_UNAVAILABLE: { status: 403, code: 'TENANT_UNAVAILABLE', message: 'The tenant of this key is not open.' },
  SCOPE_NOT_ALLOWED: { status: 403, code: 'SCOPE_NOT_ALLOWED', message: 'The key does not allow a right that was asked for.', field: { name: 'scope', message: 'not allowed for this key' } },
  ROLE_NOT_FOUND: { status: 404, code: 'NOT_FOUND', message: 'The role was not found.' },
  USER_NOT_FOUND: { status: 404, code: 'NOT_FOUND', message: 'The user was not found.' },
  STANDARD_ROLE_FIXED: { status: 422, code: 'STANDARD_ROLE_FIXED', message: 'A standard role cannot be changed or deleted.', field: { name: 'role_id', message: 'is a standard role' } },
  CURSOR_INVALID: { status: 422, code: 'VALIDATION_FAILED', message: 'A field is not valid.', field: { name: 'cursor', message: 'not valid' } },
  PLAN_NOT_FOUND: { status: 404, code: 'NOT_FOUND', message: 'The plan was not found.' },
  PLAN_CODE_TAKEN: { status: 422, code: 'PLAN_CODE_TAKEN', message: 'Another plan already uses this code.', field: { name: 'code', message: 'is already used' } },
  PLAN_LIMIT_REACHED: { status: 422, code: 'PLAN_LIMIT_REACHED', message: 'The platform already holds the most plans it allows.', field: { name: 'code', message: 'the limit of plans is reached' } },
  PLAN_IN_USE: { status: 409, code: 'CONFLICT', message: 'Tenants still stand on this plan, so it cannot be retired. Move them to another plan first.' },
  LIMIT_REACHED: { status: 403, code: 'LIMIT_REACHED', message: 'A limit of your plan is reached.' },
  LICENCE_INVALID: { status: 422, code: 'LICENCE_INVALID', message: 'The licence key is not valid.', field: { name: 'licence_key', message: 'is not a valid licence key' } },
  LICENCE_EXPIRED: { status: 422, code: 'LICENCE_EXPIRED', message: 'The licence key has already expired.', field: { name: 'licence_key', message: 'has already expired' } },
  LICENCE_IN_USE: { status: 422, code: 'LICENCE_IN_USE', message: 'This licence key is already kept under another licence.', field: { name: 'licence_key', message: 'is already in use' } },
  LICENCE_UNAVAILABLE: { status: 503, code: 'LICENCE_UNAVAILABLE', message: 'Licence keys cannot be checked on this installation yet.' },
  NO_STATEMENTS: { status: 422, code: 'NO_STATEMENTS', message: 'No usage statement exists for this month yet.', field: { name: 'period', message: 'has no statements yet' } },
  UPLOAD_EXPIRED: { status: 410, code: 'UPLOAD_EXPIRED', message: 'The upload ran out of time and was cancelled; start it again.' },
  DUPLICATE_DOCUMENT: { status: 409, code: 'DUPLICATE_DOCUMENT', message: 'A document with identical content already exists for this tenant.' },
  UPLOAD_LIMIT: { status: 422, code: 'UPLOAD_LIMIT_REACHED', message: 'The tenant already has the most open uploads allowed; finish or wait for one to end.' },
  PAYLOAD_TOO_LARGE: { status: 413, code: 'PAYLOAD_TOO_LARGE', message: 'The request is too large.' },
  CLIENT_NOT_FOUND: { status: 404, code: 'NOT_FOUND', message: 'The OAuth client was not found.' },
  CREDENTIAL_LIMIT: { status: 422, code: 'CREDENTIAL_LIMIT_REACHED', message: 'The tenant already holds the most keys or clients allowed; end one first.', field: { name: 'name', message: 'the limit is reached' } },
  STATEMENT_NOT_FOUND: { status: 404, code: 'NOT_FOUND', message: 'The usage statement was not found.' },
  FEATURE_NOT_IN_PLAN: { status: 403, code: 'FEATURE_NOT_IN_PLAN', message: 'This feature is not in the plan of your tenant.' },
  IDEMPOTENT_REQUEST_IN_PROGRESS: { status: 409, code: 'REQUEST_IN_PROGRESS', message: 'The same request is still running. Try again shortly.' },
};

export function failureAnswer(e: unknown, requestId: string): ApiAnswer {
  if (e instanceof HttpException) {
    const inner = (e.getResponse() as { error?: { code: string; message: string } }).error;
    return { status: e.getStatus(), body: { error: { code: inner?.code ?? 'FORBIDDEN', message: inner?.message ?? 'You are not allowed to do this.', request_id: requestId, fields: [] } } };
  }
  const code = (e as Error)?.message;
  const fields = (e as { fields?: { field: string; problem: string }[] }).fields;
  if (code === 'VALIDATION_FAILED' && fields) {
    return { status: 422, body: { error: { code, message: 'One or more fields are not valid.', request_id: requestId, fields: fields.map((f) => ({ name: f.field, message: f.problem })) } } };
  }
  const known = KNOWN[code];
  const hint = (e as { hint?: string }).hint;
  if (known) return { status: known.status, body: { error: { code: known.code, message: hint ? `${known.message} ${hint}` : known.message, request_id: requestId, fields: known.field ? [known.field] : [] } } };
  return { status: 500, body: { error: { code: 'INTERNAL', message: 'Something went wrong. Try again later.', request_id: requestId, fields: [] } } };
}
