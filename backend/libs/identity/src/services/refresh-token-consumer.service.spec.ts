/**
 * @file    refresh-token-consumer.service.spec.ts
 * @module  EPIC-PLT-00 Security Baseline
 *
 * @description
 * Security test of the refresh-token consumer. In plain words: two requests with the same refresh value at the same moment give one new session; the other is refused and treated as a reuse.
 *
 * @tc       TC-PLT00-003-S15
 * @story    US-PLT00-003
 * @ac       AC-SEC-PLT-59
 * @contract none
 * @subtask  ST-PLT00-003-BE-05
 */
import { ClaimResult, RefreshRecord, RefreshTokenConsumer, RefreshTokenStore } from './refresh-token-consumer.service';

function build() {
  const rows = new Map<string, RefreshRecord & { used: boolean }>();
  const issued: RefreshRecord[] = [];
  const ended: Array<Record<string, unknown>> = [];
  const store: RefreshTokenStore = {
    // one conditional update: only the first claim of an unused, unexpired value wins
    claim: async (hash, now): Promise<ClaimResult> => {
      const r = rows.get(hash);
      if (!r) return { status: 'unknown' };
      if (r.used) return { status: 'already-used', record: r };
      if (r.expiresAt <= now) return { status: 'expired' };
      r.used = true;
      return { status: 'claimed', record: r };
    },
    insert: async (rec) => { issued.push(rec); rows.set(rec.tokenHash, { ...rec, used: false }); },
  };
  const consumer = new RefreshTokenConsumer(store, { end: async (e) => { ended.push(e as unknown as Record<string, unknown>); } }, { ttlSeconds: 3600 }, () => 1_000_000);
  return { consumer, rows, issued, ended };
}

async function seed(c: ReturnType<typeof build>, token = 'old-refresh-value-0123456789abcdef') {
  const rec = { tokenHash: c.consumer.hashOf(token), sessionId: 's1', userId: 'u1', tenantId: 't1', familyId: 'f1', issuedAt: 0, expiresAt: 5_000_000 };
  c.rows.set(rec.tokenHash, { ...rec, used: false });
  return token;
}

describe('RefreshTokenConsumer', () => {
  // In plain words: a refresh value works once; a second use is refused and treated as a theft.
  it('TC-PLT00-003-S15 accepts a refresh value once and issues a new one; a second use is refused as a reuse', async () => {
    const c = build();
    const token = await seed(c);
    const first = await c.consumer.consume(token);
    expect(first.ok).toBe(true);
    expect(first.ok && first.refreshToken).not.toEqual(token);
    const second = await c.consumer.consume(token);
    expect(second).toEqual({ ok: false, reason: 'REUSE' });
    expect(c.ended).toEqual([{ sessionId: 's1', userId: 'u1', tenantId: 't1', reason: 'reuse', familyId: 'f1' }]);
  });

  // In plain words: two requests at the same moment with the same value: exactly one new session.
  it('TC-PLT00-003-S15 with two requests at the same moment only one succeeds and one new session is issued', async () => {
    const c = build();
    const token = await seed(c);
    const results = await Promise.all([c.consumer.consume(token), c.consumer.consume(token)]);
    expect(results.filter((r) => r.ok)).toHaveLength(1);
    expect(results.filter((r) => !r.ok)).toEqual([{ ok: false, reason: 'REUSE' }]);
    expect(c.issued).toHaveLength(1);
  });

  it('TC-PLT00-003-S15 refuses an unknown or expired value and stores only the hash of a new value', async () => {
    const c = build();
    expect(await c.consumer.consume('never-issued-value-0123456789abcdef')).toEqual({ ok: false, reason: 'INVALID' });
    const token = await seed(c, 'expired-value-0123456789abcdefgh');
    c.rows.get(c.consumer.hashOf(token))!.expiresAt = 1;
    expect(await c.consumer.consume(token)).toEqual({ ok: false, reason: 'EXPIRED' });
    const t2 = await seed(c, 'good-value-0123456789abcdefghijk');
    const r = await c.consumer.consume(t2);
    expect(JSON.stringify(c.issued)).not.toContain(r.ok ? r.refreshToken : 'x');
    expect(c.issued[0]).toMatchObject({ familyId: 'f1', sessionId: 's1', expiresAt: 1_000_000 + 3_600_000 });
  });
});
