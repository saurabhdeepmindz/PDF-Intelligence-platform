/**
 * @file    after-commit-publisher.spec.ts
 * @module  EPIC-PLT-00 Security Baseline
 *
 * @description
 * Security tests of the after-commit publisher. In plain words: a multi-step action is all done or all undone, and side effects (cache, session, mail) happen only after the commit.
 *
 * @tc       TC-PLT00-006-S06, TC-PLT00-006-S07
 * @story    US-PLT00-006
 * @ac       AC-SEC-PLT-25, AC-SEC-PLT-61
 * @contract none
 * @subtask  ST-PLT00-006-BE-06
 */
import { AfterCommitPublisher, Effect, Transaction } from './after-commit-publisher';

function build() {
  const writes: string[] = [];
  const state = { committed: false, rolledBack: false };
  const outbox: string[] = [];
  const ran: string[] = [];
  const tx: Transaction = {
    commit: async () => { state.committed = true; },
    rollback: async () => { state.rolledBack = true; writes.length = 0; },
  };
  const publisher = new AfterCommitPublisher({ begin: async () => tx }, { add: async (_t, name) => { outbox.push(name); } });
  const effect = (name: string, over: Partial<Effect> = {}): Effect => ({ name, run: async () => { ran.push(name); }, ...over });
  return { publisher, writes, state, outbox, ran, effect };
}

describe('AfterCommitPublisher', () => {
  // In plain words: when a later step fails, every earlier write is undone and the caller gets the standard error.
  it('TC-PLT00-006-S06 undoes every earlier write when a step fails and returns the standard error', async () => {
    const b = build();
    const steps = [async () => { b.writes.push('a'); }, async () => { b.writes.push('b'); }, async () => { throw new Error('db down: secret detail'); }];
    const err = await b.publisher.publish(steps, [b.effect('mail')]).catch((e: Error) => e);
    expect((err as Error).message).toBe('ACTION_FAILED');
    expect((err as Error).message).not.toContain('secret');
    expect(b.state).toEqual({ committed: false, rolledBack: true });
    expect(b.writes).toEqual([]);
    expect(b.ran).toEqual([]);
  });

  // In plain words: cache, session and mail effects follow only a commit, and never happen after a rollback.
  it('TC-PLT00-006-S07 runs the effects only after the commit, in order', async () => {
    const b = build();
    const order: string[] = [];
    const tx = b.state;
    await b.publisher.publish([async () => { order.push('write'); }], [
      b.effect('clear-cache', { run: async () => { order.push(`cache after commit=${tx.committed}`); } }),
      b.effect('revoke-session', { run: async () => { order.push(`session after commit=${tx.committed}`); } }),
    ]);
    expect(order).toEqual(['write', 'cache after commit=true', 'session after commit=true']);
  });

  it('TC-PLT00-006-S07 writes a durable effect to the outbox inside the transaction and does not run it directly', async () => {
    const b = build();
    await b.publisher.publish([async () => undefined], [b.effect('send-mail', { durable: true }), b.effect('clear-cache')]);
    expect(b.outbox).toEqual(['send-mail']);
    expect(b.ran).toEqual(['clear-cache']);
  });

  it('TC-PLT00-006-S07 a failing effect after the commit does not undo the commit and is reported', async () => {
    const b = build();
    const result = await b.publisher.publish([async () => undefined], [b.effect('a', { run: async () => { throw new Error('x'); } }), b.effect('b')]);
    expect(b.state.committed).toBe(true);
    expect(result).toEqual({ failedEffects: ['a'] });
    expect(b.ran).toEqual(['b']);
  });
});
