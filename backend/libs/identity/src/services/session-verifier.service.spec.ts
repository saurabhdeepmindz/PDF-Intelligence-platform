/**
 * @file    session-verifier.service.spec.ts
 * @module  EPIC-PLT-00 Security Baseline
 *
 * @description
 * Security tests of the session verifier. In plain words: a session is accepted only while it is known, not revoked, not idle or too old, not locked, and, for the most privileged role, backed by a second proof.
 *
 * @tc       TC-PLT00-003-S08, TC-PLT00-003-S09, TC-PLT00-003-S13
 * @story    US-PLT00-003
 * @ac       AC-SEC-PLT-37, AC-SEC-PLT-38, AC-SEC-PLT-42
 * @contract none
 * @subtask  ST-PLT00-003-BE-04
 */
import { SessionVerifier, SessionRecord } from './session-verifier.service';

const NOW = 10_000_000;
const CLAIMS = { sessionId: 's1', userId: 'u1', tenantId: 't1', role: 'A4', secondFactor: false };

function build(over: { session?: Partial<SessionRecord> | null; lockedUntil?: number; claims?: Partial<typeof CLAIMS> | null } = {}) {
  const ended: Array<Record<string, unknown>> = [];
  const touched: string[] = [];
  const session: SessionRecord | undefined = over.session === null ? undefined : { sessionId: 's1', userId: 'u1', createdAt: NOW - 60_000, lastSeenAt: NOW - 10_000, revoked: false, ...over.session };
  const verifier = new SessionVerifier(
    { read: async (c) => (c === 'good' && over.claims !== null ? { ...CLAIMS, ...over.claims } : undefined) },
    { get: async () => session, touch: async (id) => { touched.push(id); } },
    { lockedUntil: async () => over.lockedUntil },
    { end: async (e) => { ended.push(e as unknown as Record<string, unknown>); } },
    { idleSeconds: 900, absoluteSeconds: 28_800, privilegedRoles: ['A3'] },
    () => NOW,
  );
  return { verifier, ended, touched };
}

describe('SessionVerifier', () => {
  it('accepts a known, live session and records that it was seen', async () => {
    const { verifier, touched } = build();
    expect(await verifier.verify('good')).toEqual({ ok: true, session: { userId: 'u1', tenantId: 't1', sessionId: 's1', role: 'A4' } });
    expect(touched).toEqual(['s1']);
  });

  // In plain words: a locked account is refused even with a valid sign-in.
  it('TC-PLT00-003-S08 refuses a locked account while the lock lasts, and accepts it once the lock has passed', async () => {
    expect(await build({ lockedUntil: NOW + 1000 }).verifier.verify('good')).toEqual({ ok: false, reason: 'LOCKED' });
    expect((await build({ lockedUntil: NOW - 1 }).verifier.verify('good')).ok).toBe(true);
  });
  it.todo('TC-PLT00-003-S08 AC-SEC-PLT-37 counting failed sign-ins, locking for the stated time and unlocking: owner the sign-in story of module IDN, not built yet');
  it.todo('TC-PLT00-003-S10 AC-SEC-PLT-39 limits on repeated sign-in or reset, answer does not reveal the account: the RateLimiter is built (Sprint S02, TC-PLT00-006-S03); using it on sign-in and reset belongs to the sign-in story of module IDN, not built yet');
  it.todo('TC-PLT00-003-S11 AC-SEC-PLT-40 single sign-on identity with no account, or identity service down: owner module IDN (CQ-01 open), not built yet');
  it.todo('TC-PLT00-003-S12 AC-SEC-PLT-41 cookie flags and a new session value at sign-in: owner the sign-in story of module IDN, not built yet');

  // In plain words: an idle or old session, a signed-out session, an unknown or forged sign-in are all refused.
  it('TC-PLT00-003-S09 refuses an idle session, an over-age session, a revoked session and an unknown sign-in', async () => {
    const idle = build({ session: { lastSeenAt: NOW - 901_000 } });
    expect(await idle.verifier.verify('good')).toEqual({ ok: false, reason: 'IDLE_TIMEOUT' });
    expect(idle.ended[0]).toMatchObject({ sessionId: 's1', reason: 'idle-timeout' });
    const old = build({ session: { createdAt: NOW - 28_801_000 } });
    expect(await old.verifier.verify('good')).toEqual({ ok: false, reason: 'ABSOLUTE_TIMEOUT' });
    expect(old.ended[0]).toMatchObject({ reason: 'absolute-timeout' });
    expect(await build({ session: { revoked: true } }).verifier.verify('good')).toEqual({ ok: false, reason: 'REVOKED' });
    expect(await build({ session: null }).verifier.verify('good')).toEqual({ ok: false, reason: 'REVOKED' });
    expect(await build().verifier.verify('forged')).toEqual({ ok: false, reason: 'INVALID' });
    expect(await build().verifier.verify(undefined)).toEqual({ ok: false, reason: 'MISSING' });
  });

  // In plain words: the most privileged role needs a second proof; others do not.
  it('TC-PLT00-003-S13 requires a second proof for a privileged role and not for another role', async () => {
    expect(await build({ claims: { role: 'A3', secondFactor: false } }).verifier.verify('good')).toEqual({ ok: false, reason: 'SECOND_FACTOR_REQUIRED' });
    expect((await build({ claims: { role: 'A3', secondFactor: true } }).verifier.verify('good')).ok).toBe(true);
    expect((await build({ claims: { role: 'A4', secondFactor: false } }).verifier.verify('good')).ok).toBe(true);
  });
});
