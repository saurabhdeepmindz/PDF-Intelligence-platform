/**
 * @file    protect-rules.ts
 * @module  EPIC-OPS-01 PDF core operations
 *
 * @description
 * The rules of password protection. In plain words: the caller encrypts a document with a password, opens an encrypted one with the password, or sets what readers may do (print, copy, edit); every field is checked and nothing else is accepted.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-OPS-01-pdf-core-operations-v0.1.md
 * @lld-file      docs/modules/OPS/lld/EPIC-OPS-01/LLD-EPIC-OPS-01-pdf-core-operations-v0.1.md
 * @pseudo-source docs/modules/OPS/lld/EPIC-OPS-01/pseudo-code/backend/libs/documents/src/operations/protect-rules.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-OPS01-005
 * @ac       AC-OPS-17, AC-OPS-18, AC-OPS-19, AC-OPS-20, AC-SEC-OPS-01, AC-SEC-OPS-02, AC-SEC-OPS-04
 * @contract API-DOC-23
 * @subtask  ST-OPS01-005-BE-01
 */


import type { FieldProblem } from '@pdf/security';
import { fail } from './merge-split-rules';

export const PROTECT_ACTIONS = ['encrypt', 'decrypt', 'permissions'] as const;
export type ProtectAction = (typeof PROTECT_ACTIONS)[number];
export const RIGHTS = ['print', 'copy', 'edit'] as const;
export type Rights = Partial<Record<(typeof RIGHTS)[number], boolean>>;
export interface ProtectRequest { action: ProtectAction; userPassword?: string; ownerPassword?: string; password?: string; permissions: Required<Rights> }

const KEYS: Readonly<Record<ProtectAction, readonly string[]>> = {
  encrypt: ['action', 'user_password', 'owner_password', 'permissions'], decrypt: ['action', 'password'], permissions: ['action', 'owner_password', 'permissions'],
};
const secret = (v: unknown, min: number): v is string => typeof v === 'string' && v.length >= min && v.length <= 128 && !/[\u0000-\u001f\u007f]/.test(v);

function rights(v: unknown, p: FieldProblem[], needed: boolean): Required<Rights> {
  const out = { print: true, copy: true, edit: true };
  if (v === undefined) { if (needed) p.push({ field: 'permissions', problem: 'is needed' }); return out; }
  if (!v || typeof v !== 'object' || Array.isArray(v) || Object.keys(v).length < 1) { p.push({ field: 'permissions', problem: 'must name at least one of print, copy, edit' }); return out; }
  for (const [k, x] of Object.entries(v as Record<string, unknown>)) {
    if (!(RIGHTS as readonly string[]).includes(k)) p.push({ field: `permissions.${k}`, problem: 'is not one of print, copy, edit' });
    else if (typeof x !== 'boolean') p.push({ field: `permissions.${k}`, problem: 'must be true or false' });
    else out[k as (typeof RIGHTS)[number]] = x;
  }
  return out;
}

/** Checks the body. Messages name the field and never repeat a password. */
export function checkProtect(input: unknown): ProtectRequest {
  const b = (input && typeof input === 'object' && !Array.isArray(input) ? input : {}) as Record<string, unknown>;
  const action = b.action as ProtectAction;
  if (!PROTECT_ACTIONS.includes(action)) return fail([{ field: 'action', problem: `must be one of ${PROTECT_ACTIONS.join(', ')}` }]);
  const p: FieldProblem[] = Object.keys(b).filter((k) => !KEYS[action].includes(k)).map((k) => ({ field: k, problem: `is not used by ${action}` }));
  const out: ProtectRequest = { action, permissions: rights(b.permissions, p, action === 'permissions') };
  if (action === 'decrypt') { if (!secret(b.password, 1)) p.push({ field: 'password', problem: 'is needed (1 to 128 characters)' }); else out.password = b.password; }
  if (action === 'encrypt') { if (!secret(b.user_password, 6)) p.push({ field: 'user_password', problem: 'is needed (6 to 128 characters)' }); else out.userPassword = b.user_password; }
  if (action === 'permissions' && b.owner_password === undefined) p.push({ field: 'owner_password', problem: 'is needed to set permissions (6 to 128 characters)' });
  else if (b.owner_password !== undefined) {
    if (!secret(b.owner_password, 6)) p.push({ field: 'owner_password', problem: 'must be 6 to 128 characters' });
    else if (b.owner_password === b.user_password) p.push({ field: 'owner_password', problem: 'must differ from the user password' });
    else out.ownerPassword = b.owner_password;
  }
  if (p.length) fail(p);
  return out;
}
