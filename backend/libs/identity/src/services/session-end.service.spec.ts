/**
 * @file    session-end.service.spec.ts
 * @module  EPIC-PLT-00 Security Baseline
 *
 * @description
 * Security test of the session-end function. In plain words: whatever the reason, a session that ends is revoked, removed from the user's active list and audited, all by one function.
 *
 * @tc       TC-PLT00-003-S16
 * @story    US-PLT00-003
 * @ac       AC-SEC-PLT-60
 * @contract none
 * @subtask  ST-PLT00-003-BE-06
 */
import { SessionEndService, SessionStore } from './session-end.service';

const REASONS = ['sign-out', 'idle-timeout', 'absolute-timeout', 'reuse', 'account-lock', 'role-removal', 'admin-action'] as const;

function build(auditFails = false) {
  const revoked: string[] = [];
  const active = new Map<string, Set<string>>([['u1', new Set(['s1', 's2'])]]);
  const familiesRevoked: string[] = [];
  const audit: Array<Record<string, unknown>> = [];
  const store: SessionStore = {
    revoke: async (id) => { if (revoked.includes(id)) return false; revoked.push(id); return true; },
    removeFromActive: async (u, id) => { active.get(u)?.delete(id); },
    activeSessionIds: async (u) => [...(active.get(u) ?? [])],
    revokeFamily: async (f) => { familiesRevoked.push(f); },
  };
  const svc = new SessionEndService(store, { write: async (e) => { if (auditFails) throw new Error('down'); audit.push(e as unknown as Record<string, unknown>); } });
  return { svc, revoked, active, audit, familiesRevoked };
}

describe('SessionEndService', () => {
  // In plain words: for every way a session can end, it is revoked, taken off the active list and audited.
  it.each(REASONS)('TC-PLT00-003-S16 ends a session for reason %s: revoked, removed from the list, audited', async (reason) => {
    const { svc, revoked, active, audit } = build();
    await svc.end({ sessionId: 's1', userId: 'u1', tenantId: 't1', reason });
    expect(revoked).toEqual(['s1']);
    expect([...(active.get('u1') as Set<string>)]).toEqual(['s2']);
    expect(audit).toHaveLength(1);
    expect(audit[0]).toMatchObject({ actorId: 'u1', action: `session-end:${reason}`, tenantId: 't1', result: 'success', targetId: 's1' });
  });

  it('TC-PLT00-003-S16 a second ending of the same session does not write a second audit entry', async () => {
    const { svc, audit } = build();
    await svc.end({ sessionId: 's1', userId: 'u1', tenantId: 't1', reason: 'sign-out' });
    await svc.end({ sessionId: 's1', userId: 'u1', tenantId: 't1', reason: 'sign-out' });
    expect(audit).toHaveLength(1);
  });

  // In plain words: removing a role ends every session of the user at once, through the same function.
  it('TC-PLT00-003-S16 ends every active session of a user when a role is removed', async () => {
    const { svc, revoked, active, audit } = build();
    await svc.endAllForUser({ userId: 'u1', tenantId: 't1', reason: 'role-removal', actorId: 'admin-1' });
    expect(revoked.sort()).toEqual(['s1', 's2']);
    expect((active.get('u1') as Set<string>).size).toBe(0);
    expect(audit.map((a) => a.actorId)).toEqual(['admin-1', 'admin-1']);
  });

  it('TC-PLT00-003-S16 a reuse ends the whole refresh family', async () => {
    const { svc, familiesRevoked } = build();
    await svc.end({ sessionId: 's1', userId: 'u1', tenantId: 't1', reason: 'reuse', familyId: 'f1' });
    expect(familiesRevoked).toEqual(['f1']);
  });

  it('TC-PLT00-003-S16 the session is revoked even when the audit store is down, and the error is passed on', async () => {
    const { svc, revoked } = build(true);
    await expect(svc.end({ sessionId: 's1', userId: 'u1', tenantId: 't1', reason: 'sign-out' })).rejects.toThrow('down');
    expect(revoked).toEqual(['s1']);
  });
});
