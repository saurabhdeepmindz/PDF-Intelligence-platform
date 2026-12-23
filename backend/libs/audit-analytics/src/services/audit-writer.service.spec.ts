/**
 * @file    audit-writer.service.spec.ts
 * @module  EPIC-PLT-00 Security Baseline
 *
 * @description
 * Security tests of the audit writer. In plain words: these tests prove who did what, when and with what
 * result is written for every sign-in, refusal and admin action, that secrets never reach the log, and
 * that repeated failures raise an alert.
 *
 * @tc       TC-PLT00-004-S01, TC-PLT00-004-S02, TC-PLT00-004-S03, TC-PLT00-004-S04, TC-PLT00-004-S05
 * @story    US-PLT00-004
 * @ac       AC-SEC-PLT-48, AC-SEC-PLT-49, AC-SEC-PLT-50, AC-SEC-PLT-51, AC-SEC-PLT-52
 * @contract none
 * @subtask  ST-PLT00-004-BE-03
 */
import { FileInspector } from '@pdf/security';
import { AuditRecord, AuditStore, AuditWriter } from './audit-writer.service';

const DAY = 86_400_000;

function memory() {
  const rows: AuditRecord[] = [];
  const store: AuditStore = {
    tail: async (t) => [...rows].reverse().find((r) => r.tenantId === t)?.hash,
    append: async (rec, expected) => {
      const last = [...rows].reverse().find((r) => r.tenantId === rec.tenantId)?.hash;
      if (last !== expected) return false;
      rows.push(rec);
      return true;
    },
    countRecentFailures: async (t, a, since) =>
      rows.filter((r) => r.tenantId === t && r.actorId === a && r.result !== 'success' && r.at >= since).length,
  };
  return { rows, store };
}

function build(over: Partial<{ threshold: number }> = {}) {
  const { rows, store } = memory();
  const alerts: unknown[] = [];
  let clock = 1_000_000;
  const writer = new AuditWriter(
    store,
    { raise: async (a) => { alerts.push(a); } },
    { retentionDays: 365, failureThreshold: over.threshold ?? 3, windowSeconds: 300, alertOwner: 'security-owner' },
    () => (clock += 1000),
  );
  return { writer, rows, alerts, store };
}

describe('AuditWriter', () => {
  // In plain words: each sign-in, refusal, admin action and privilege change leaves one entry: who, what, when, tenant, result.
  it('TC-PLT00-004-S01 writes who, what, when, tenant and result for each kind of event, chained', async () => {
    const { writer, rows } = build();
    await writer.write({ actorId: 'u1', action: 'sign-in', tenantId: 't1', result: 'success' });
    await writer.write({ actorId: 'u1', action: 'sign-in', tenantId: 't1', result: 'failure' });
    await writer.write({ actorId: 'u1', action: 'route-refused', tenantId: 't1', result: 'refused', targetId: 'doc-1' });
    await writer.write({ actorId: 'a1', action: 'role-removed', tenantId: 't1', result: 'success', targetId: 'u1' });
    expect(rows).toHaveLength(4);
    expect(rows[0]).toMatchObject({ actorId: 'u1', action: 'sign-in', tenantId: 't1', result: 'success' });
    expect(typeof rows[0].at).toBe('number');
    expect(rows[1].prevHash).toBe(rows[0].hash);
    expect(rows[3].prevHash).toBe(rows[2].hash);
    expect(new Set(rows.map((r) => r.hash)).size).toBe(4);
  });

  it('TC-PLT00-004-S01 refuses an entry without who, what, tenant or a valid result', async () => {
    const { writer } = build();
    await expect(writer.write({ actorId: '', action: 'x', tenantId: 't1', result: 'success' })).rejects.toThrow('AUDIT_ENTRY_INVALID');
    await expect(writer.write({ actorId: 'u', action: 'x', tenantId: '', result: 'success' })).rejects.toThrow('AUDIT_ENTRY_INVALID');
    await expect(writer.write({ actorId: 'u', action: 'x', tenantId: 't', result: 'maybe' as never })).rejects.toThrow('AUDIT_ENTRY_INVALID');
  });

  // In plain words: no secret or sensitive value is ever written to the log.
  it('TC-PLT00-004-S02 masks secrets in the detail before the entry is stored', async () => {
    const { writer, rows } = build();
    await writer.write({ actorId: 'u1', action: 'sign-in', tenantId: 't1', result: 'failure', detail: { password: 'hunter2-example-1', note: 'Bearer abc.def.ghi used', ip: '10.0.0.1' } });
    const text = JSON.stringify(rows[0]);
    expect(text).not.toContain('hunter2-example-1');
    expect(text).not.toContain('abc.def.ghi');
    expect(rows[0].detail).toMatchObject({ ip: '10.0.0.1' });
  });

  // In plain words: after the stated number of failures in the window, the named owner is alerted.
  it('TC-PLT00-004-S03 raises an alert to the named owner when failures pass the threshold', async () => {
    const { writer, alerts } = build({ threshold: 3 });
    for (let i = 0; i < 2; i += 1) await writer.write({ actorId: 'u1', action: 'sign-in', tenantId: 't1', result: 'failure' });
    expect(alerts).toHaveLength(0);
    await writer.write({ actorId: 'u1', action: 'sign-in', tenantId: 't1', result: 'failure' });
    expect(alerts).toHaveLength(1);
    expect(alerts[0]).toMatchObject({ owner: 'security-owner', tenantId: 't1', actorId: 'u1', failures: 3 });
    await writer.write({ actorId: 'u2', action: 'sign-in', tenantId: 't1', result: 'success' });
    expect(alerts).toHaveLength(1);
  });

  // In plain words: one store, no way to change an entry from the writing side, kept for the stated days.
  it('TC-PLT00-004-S04 offers no change or delete, stamps the keep-until date, and needs a retention period', async () => {
    const { writer, rows, store } = build();
    await writer.write({ actorId: 'u1', action: 'sign-in', tenantId: 't1', result: 'success' });
    expect(rows[0].retainUntil - rows[0].at).toBe(365 * DAY);
    expect(Object.keys(store).sort()).toEqual(['append', 'countRecentFailures', 'tail']);
    expect(Object.getOwnPropertyNames(AuditWriter.prototype).filter((n) => /update|delete|remove|edit/i.test(n))).toEqual([]);
    expect(() => new AuditWriter(store, { raise: async () => undefined }, { retentionDays: 0, failureThreshold: 3, windowSeconds: 60, alertOwner: 'o' })).toThrow('AUDIT_RETENTION_REQUIRED');
  });

  it('TC-PLT00-004-S04 retries when two writers race for the same place in the chain', async () => {
    const { writer, rows } = build();
    await Promise.all([1, 2, 3].map((i) => writer.write({ actorId: `u${i}`, action: 'sign-in', tenantId: 't1', result: 'success' })));
    expect(rows).toHaveLength(3);
    expect(rows[1].prevHash).toBe(rows[0].hash);
    expect(rows[2].prevHash).toBe(rows[1].hash);
  });

  it('TC-PLT00-004-S04 keeps the chain whole when many writers race at once (a burst of background events)', async () => {
    const { writer, rows } = build();
    await Promise.all(Array.from({ length: 12 }, (_, i) => writer.write({ actorId: `u${i}`, action: 'event', tenantId: 't1', result: 'success' })));
    expect(rows).toHaveLength(12);
    rows.slice(1).forEach((r, i) => expect(r.prevHash).toBe(rows[i].hash));
  });
  it('TC-PLT00-004-S01 the stored chain is whole for the checker and breaks if any entry is changed', async () => {
    const { writer, rows } = build();
    for (let i = 0; i < 3; i += 1) await writer.write({ actorId: 'u1', action: `a${i}`, tenantId: 't1', result: 'success', detail: { n: i } });
    const check = new FileInspector();
    expect(check.verifyChain(rows as never)).toBe(-1);
    const tampered = rows.map((r) => ({ ...r })); tampered[1].result = 'failure';
    expect(check.verifyChain(tampered as never)).toBe(1);
  });

  it.todo('TC-PLT00-004-S05 AC-SEC-PLT-52 written incident plan with owner, steps, contacts and evidence, walked through once: a document and a walk-through by people, owner the product owner (runbook), not code');
});
