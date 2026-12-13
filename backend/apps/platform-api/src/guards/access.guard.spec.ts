/**
 * @file    access.guard.spec.ts
 * @module  EPIC-PLT-00 Security Baseline
 *
 * @description
 * Security tests of the access guard. In plain words: these tests prove a caller is refused
 * unless the route is public or the caller's role holds the right, and that every refusal is logged.
 *
 * @tc       TC-PLT00-006-S05, TC-PLT00-001-S01, TC-PLT00-001-S02, TC-PLT00-001-S03, TC-PLT00-001-S04, TC-PLT00-001-S05
 * @story    US-PLT00-001
 * @ac       AC-SEC-PLT-01, AC-SEC-PLT-02, AC-SEC-PLT-03, AC-SEC-PLT-04, AC-SEC-PLT-05
 * @contract none
 * @subtask  ST-PLT00-001-BE-03
 */
import { ForbiddenException, UnauthorizedException } from '@nestjs/common';
import { AccessGuard, AccessRequest } from './access.guard';

const SESSION = { userId: 'u1', tenantId: 't1', sessionId: 's1', role: 'A4' };

function build(rights: string[] = ['documents:read'], verifyOk = true) {
  const log: Array<Record<string, unknown>> = [];
  let rightsReads = 0;
  let currentRights = rights;
  const guard = new AccessGuard(
    { verify: async (c) => (verifyOk && c ? { ok: true as const, session: SESSION } : { ok: false as const, reason: 'INVALID' }) },
    { rightsOf: async () => { rightsReads += 1; return currentRights; } },
    { record: async (e) => { log.push(e as unknown as Record<string, unknown>); } },
    ['GET /api/v1/health'],
  );
  return { guard, log, setRights: (r: string[]) => { currentRights = r; }, reads: () => rightsReads };
}

const req = (o: Partial<AccessRequest> = {}): AccessRequest =>
  ({ method: 'GET', path: '/api/v1/documents', credential: 'tok', permission: 'documents:read', ...o });

describe('AccessGuard', () => {
  // In plain words: a caller without the right is refused with the standard error and the refusal is logged.
  it('TC-PLT00-001-S01 refuses a caller without the permission, logs it, and lets only listed public routes through', async () => {
    const { guard, log } = build(['documents:read']);
    await expect(guard.canActivate(req({ permission: 'documents:delete' }))).rejects.toBeInstanceOf(ForbiddenException);
    expect(log).toHaveLength(1);
    expect(log[0]).toMatchObject({ reason: 'PERMISSION_DENIED', userId: 'u1', tenantId: 't1' });
    await expect(guard.canActivate(req({ credential: undefined }))).rejects.toBeInstanceOf(UnauthorizedException);
    await expect(guard.canActivate(req({ path: '/api/v1/other', permission: undefined }))).rejects.toBeInstanceOf(ForbiddenException);
    await expect(guard.canActivate(req({ path: '/api/v1/health', credential: undefined, permission: undefined }))).resolves.toEqual({ public: true });
  });

  it('TC-PLT00-001-S01 the refusal body is the standard error and shows no internal detail', async () => {
    const { guard } = build(['documents:read']);
    const err = (await guard.canActivate(req({ permission: 'documents:delete' })).then(() => null, (e: unknown) => e)) as { getResponse(): unknown };
    expect(err.getResponse()).toEqual({ error: { code: 'PERMISSION_DENIED', message: 'You are not allowed to do this.', fields: [] } });
  });

  // In plain words: changing the ID in the request to another tenant's or user's record gets nothing back.
  it('TC-PLT00-001-S02 refuses a record of another tenant or another owner', async () => {
    const { guard, log } = build(['documents:read']);
    await expect(guard.canActivate(req({ resource: { tenantId: 't2' } }))).rejects.toBeInstanceOf(ForbiddenException);
    await expect(guard.canActivate(req({ resource: { tenantId: 't1', ownerUserId: 'u9' } }))).rejects.toBeInstanceOf(ForbiddenException);
    expect(log.map((e) => e.reason)).toEqual(['OUT_OF_SCOPE', 'OUT_OF_SCOPE']);
    await expect(guard.canActivate(req({ resource: { tenantId: 't1', ownerUserId: 'u1' } }))).resolves.toMatchObject({ userId: 'u1' });
  });

  // In plain words: a button hidden in the screen does not protect the API; the same call as that role is refused.
  it('TC-PLT00-001-S03 refuses a direct call to an action the role does not hold, whatever the screen shows', async () => {
    const { guard } = build(['documents:read']);
    await expect(guard.canActivate(req({ method: 'DELETE', permission: 'documents:delete' }))).rejects.toBeInstanceOf(ForbiddenException);
  });

  // In plain words: an item that waits for a named person can be acted on only by that person.
  it('TC-PLT00-001-S04 refuses and logs an action by someone who is not the named holder', async () => {
    const { guard, log } = build(['documents:read']);
    await expect(guard.canActivate(req({ resource: { tenantId: 't1', holderUserId: 'u7' } }))).rejects.toBeInstanceOf(ForbiddenException);
    expect(log[0]).toMatchObject({ reason: 'HOLDER_ONLY' });
    await expect(guard.canActivate(req({ resource: { tenantId: 't1', holderUserId: 'u1' } }))).resolves.toMatchObject({ userId: 'u1' });
  });

  // In plain words: a change of rights applies at the very next request; nothing is kept from the earlier one.
  it('TC-PLT00-001-S05 reads the rights again on every request so a change applies at once', async () => {
    const { guard, setRights, reads } = build(['documents:read']);
    await expect(guard.canActivate(req())).resolves.toMatchObject({ userId: 'u1' });
    setRights([]);
    await expect(guard.canActivate(req())).rejects.toBeInstanceOf(ForbiddenException);
    expect(reads()).toBe(2);
  });

  it('refuses when the session check fails, with a 401 and a log line', async () => {
    const { guard, log } = build(['documents:read'], false);
    await expect(guard.canActivate(req())).rejects.toBeInstanceOf(UnauthorizedException);
    expect(log[0]).toMatchObject({ reason: 'INVALID' });
  });

  // In plain words: an error inside a security check never lets the request through; it is refused with the standard error.
  it('TC-PLT00-006-S05 refuses when the session check or the rights lookup itself fails, and logs it', async () => {
    const log: Array<Record<string, unknown>> = [];
    const boom = async (): Promise<never> => { throw new Error('identity service down: internal detail'); };
    const sec = { record: async (e: unknown) => { log.push(e as Record<string, unknown>); } };
    const g1 = new AccessGuard({ verify: boom }, { rightsOf: async () => ['documents:read'] }, sec, []);
    const e1 = (await g1.canActivate(req()).then(() => null, (e: unknown) => e)) as { getResponse(): unknown };
    expect(e1).toBeInstanceOf(ForbiddenException);
    expect(JSON.stringify(e1.getResponse())).not.toContain('internal detail');
    const g2 = new AccessGuard({ verify: async () => ({ ok: true as const, session: SESSION }) }, { rightsOf: boom }, sec, []);
    await expect(g2.canActivate(req())).rejects.toBeInstanceOf(ForbiddenException);
    expect(log.map((e) => e.reason)).toEqual(['CHECK_FAILED', 'CHECK_FAILED']);
  });
});
