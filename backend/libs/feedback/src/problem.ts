/**
 * @file    problem.ts
 * @module  EPIC-FBK-01 Feedback and collaboration
 *
 * @description
 * Shared small pieces of the feedback library. In plain words: the shape of a refused field, the checks of an object body and the roles that may use feedback.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-26
 *
 * @lld           LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @lld-file      docs/modules/FBK/lld/EPIC-FBK-01/LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @pseudo-source docs/modules/FBK/lld/EPIC-FBK-01/pseudo-code/backend/libs/feedback/src/problem.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-FBK01-003
 * @ac       AC-FBK-06, AC-FBK-07, AC-FBK-08, AC-FBK-09, AC-SEC-FBK-01, AC-SEC-FBK-02, AC-SEC-FBK-04
 * @contract API-FBK-08, API-FBK-09, API-FBK-10
 * @subtask  ST-FBK01-003-BE-02
 */


export interface Problem { field: string; problem: string }
export const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
export const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const shown = (key: string): string => key.replace(/[^A-Za-z0-9_.\[\]-]/g, '?').slice(0, 60);

/** The fields of an object that the contract does not know, named safely. */
export const unknownKeys = (input: Record<string, unknown>, allowed: string[], prefix = ''): Problem[] => Object.keys(input).filter((k) => !allowed.includes(k)).map((k) => ({ field: prefix + shown(k), problem: 'is not a field of this request' }));

/** Text that holds no control character except a line break and a tab. */
export const plain = (v: string): boolean => !/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(v);

/** The failure of a request: the standard validation error naming the fields. */
export const refuse = (problems: Problem[]): Error => Object.assign(new Error('VALIDATION_FAILED'), { fields: problems.map((p) => ({ field: p.field, problem: p.problem })) });

/** A1 consuming application, A2 developer, A4 tenant administrator: set up and manage feedback. A5 reviewer/publisher: also manage the feedback of documents. A6 end user: leave and read feedback. */
export const ADMIN_ROLES: ReadonlySet<string> = new Set(['A1', 'A2', 'A4']);
export const MANAGER_ROLES: ReadonlySet<string> = new Set(['A1', 'A2', 'A4', 'A5']);
export const WRITER_ROLES: ReadonlySet<string> = new Set(['A1', 'A2', 'A4', 'A5', 'A6']);
