/**
 * @file    prompt-rules.ts
 * @module  EPIC-AIG-01 AI providers, routing, prompts, cost and quality
 *
 * @description
 * The rules of the prompt library. In plain words: what a prompt version may hold, how its slot (task and document type) is named, and which fields a request may carry.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-AIG01-007
 * @ac       AC-AIG-08, AC-SEC-AIG-01, AC-SEC-AIG-02, AC-SEC-AIG-03, AC-SEC-AIG-04
 * @contract API-AIG-08, API-AIG-09, API-AIG-10
 * @subtask  ST-AIG01-007-BE-02
 */


import type { FieldRule, RequestValidator } from '@pdf/security';
import { ROUTING_TASKS } from './ai-routing-rules';
import type { RoutingTask } from './ai-routing-rules';

export const PROMPT_STATES = ['draft', 'approved', 'active', 'retired'] as const;
export type PromptState = (typeof PROMPT_STATES)[number];
/** {blue}At most 500 versions per scope (platform or one tenant); KCHSL to confirm.{/blue} */
export const MAX_PROMPT_VERSIONS = 500;
export const DEFAULT_LIMIT = 50;
export const PLATFORM_SCOPE = 'platform';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const DOC_TYPE = /^[a-z][a-z0-9_-]{1,39}$/;
/** Prompt text may have line breaks and tabs but no other control characters. */
const TEXT = /^[^\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]+$/;

export const PROMPT_FIELD_RULES: Readonly<Record<string, Readonly<Record<string, FieldRule>>>> = {
  /** API-AIG-09 body. */
  create: {
    task: { type: 'enum', values: [...ROUTING_TASKS] },
    document_type: { type: 'string', min: 2, max: 40, pattern: DOC_TYPE, optional: true },
    text: { type: 'string', min: 10, max: 20000, pattern: TEXT },
  },
  /** API-AIG-10 takes no body field. */
  approve: {},
  id: { prompt_id: { type: 'string', min: 36, max: 36, pattern: UUID } },
  /** API-AIG-08 query. */
  list: {
    task: { type: 'enum', values: [...ROUTING_TASKS], optional: true },
    document_type: { type: 'string', min: 2, max: 40, pattern: DOC_TYPE, optional: true },
    state: { type: 'enum', values: [...PROMPT_STATES], optional: true },
    limit: { type: 'int', min: 1, max: 100, optional: true },
    cursor: { type: 'string', min: 1, max: 200, optional: true },
  },
};

export interface PromptInput { task: RoutingTask; document_type?: string; text: string }
export interface PromptQuery { task?: RoutingTask; document_type?: string; state?: PromptState; limit?: number; cursor?: string }

/** The slot a prompt belongs to: its task, and its document type when it has one. */
export const slotOf = (task: string, documentType?: string): string => (documentType ? `${task}:${documentType}` : task);
export const checkPromptBody = (v: RequestValidator, input: unknown): PromptInput => v.validate(PROMPT_FIELD_RULES.create, input) as unknown as PromptInput;
export const checkPromptQuery = (v: RequestValidator, input: unknown): PromptQuery => v.validate(PROMPT_FIELD_RULES.list, input ?? {}) as PromptQuery;
export const checkPromptId = (v: RequestValidator, input: unknown): string => (v.validate(PROMPT_FIELD_RULES.id, input) as { prompt_id: string }).prompt_id;
export const checkApproveBody = (v: RequestValidator, input: unknown): void => { v.validate(PROMPT_FIELD_RULES.approve, input ?? {}); };
