/**
 * @file    version-linkage-for-dependent-data.rules.spec.ts
 * @module  EPIC-DOC-01 Documents, versions and retention
 *
 * @description
 * Tests of version linkage. In plain words: data is tied to the named version or the current one, a version that does not exist is refused, data stays with its version, carrying over needs the customer and a person, and another tenant and the platform administrator are refused.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-DOC01-006
 * @ac       AC-DOC-15, AC-DOC-16, AC-DOC-17, AC-DOC-18, AC-SEC-DOC-01, AC-SEC-DOC-02, AC-SEC-DOC-04
 * @contract none
 * @subtask  ST-DOC01-006-BE-01
 */


import { InMemoryDocuments } from '../testing/in-memory-documents';
import { InMemoryVersions } from '../testing/in-memory-versions';
import { decideVersion, keepsAfterNewVersion, mayCarryOver } from '../policies/version-linkage-for-dependent-data.policy';
import { VersionLinkageForDependentDataRules } from './version-linkage-for-dependent-data.rules';

const T1 = '00000000-0000-4000-8000-000000000001';
const T2 = '00000000-0000-4000-8000-000000000002';
const TA = { userId: 'ta-1', tenantId: T1, role: 'A4' };
const OTHER = { userId: 'tb-1', tenantId: T2, role: 'A4' };
const ADMIN = { userId: 'admin-1', tenantId: 'platform', role: 'A3' };
const DOC = '00000000-0000-4000-8000-0000000000d1';
const code = (p: Promise<unknown>) => p.then(() => 'OK', (e: Error) => e.message);

async function build(allowCarry = false, extra = 2) {
  const docs = new InMemoryDocuments();
  const versions = new InMemoryVersions(docs);
  const written: Record<string, unknown>[] = [];
  await docs.save({ id: DOC, tenantId: T1, title: 'D', tags: [], metadata: {}, profile: 'extract_and_structure', originalName: 'a.pdf', contentType: 'application/pdf', sizeBytes: 5, contentHash: 'h0', storageKey: 'k0', createdBy: TA.userId });
  for (let n = 1; n <= extra; n++) await versions.add(T1, DOC, { storageKey: `k${n}`, contentHash: `h${n}`, sizeBytes: 5, originalName: `v${n}.pdf`, contentType: 'application/pdf', createdBy: TA.userId, conformance: [] });
  const rules = new VersionLinkageForDependentDataRules(versions, { write: async (e) => { written.push(e as unknown as Record<string, unknown>); } }, { allowed: async () => allowCarry });
  return { rules, written };
}

describe('the decisions', () => {
  it('default to the current version, accept a known one and refuse an unknown one', () => {
    expect(decideVersion(undefined, 3, [1, 2, 3])).toEqual({ ok: true, version: 3, defaulted: true });
    expect(decideVersion(2, 3, [1, 2, 3])).toEqual({ ok: true, version: 2, defaulted: false });
    expect(decideVersion(9, 3, [1, 2, 3])).toEqual({ ok: false, reason: 'VERSION_UNKNOWN' });
  });
  it('keep data with its version and allow carrying over only forward, chosen and agreed', () => {
    expect(keepsAfterNewVersion({ documentId: DOC, version: 1 }, [1, 2])).toBe(true);
    expect(keepsAfterNewVersion({ documentId: DOC, version: 4 }, [1, 2])).toBe(false);
    expect(mayCarryOver(true, true, 1, 2, 2)).toBe(true);
    expect([mayCarryOver(false, true, 1, 2, 2), mayCarryOver(true, false, 1, 2, 2), mayCarryOver(true, true, 2, 1, 2), mayCarryOver(true, true, 1, 3, 2)]).toEqual([false, false, false, false]);
  });
});

describe('VersionLinkageForDependentDataRules', () => {
  it('ties new data to the named version, or the current one when none is named', async () => {
    const s = await build();
    expect(await s.rules.checkFR020_1(TA, DOC)).toEqual({ documentId: DOC, version: 3 });
    expect(await s.rules.checkFR020_1(TA, DOC, 1)).toEqual({ documentId: DOC, version: 1 });
    expect(await s.rules.checkFR020_3(TA, DOC)).toBe(3);
    expect(await s.rules.checkFR020_3(TA, DOC, 2)).toBe(2);
  });
  it('refuses a version that does not exist and records the refusal', async () => {
    const s = await build();
    expect(await code(s.rules.checkFR020_3(TA, DOC, 9))).toBe('NOT_FOUND');
    expect(s.written.at(-1)).toMatchObject({ action: 'document.refused', result: 'refused', detail: { code: 'NOT_FOUND', operation: 'version' } });
  });
  it('keeps data with the version it was made on after newer versions arrive', async () => {
    const s = await build();
    expect(await s.rules.checkFR020_2(TA, { documentId: DOC, version: 1 })).toBe(true);
    expect(await s.rules.checkFR020_2(TA, { documentId: DOC, version: 7 })).toBe(false);
  });
  it('carries data over only when the customer allows it and a person chose it', async () => {
    const no = await build(false);
    expect(await code(no.rules.checkFR020_4(TA, DOC, 1, 3, true))).toBe('TRANSITION_REFUSED');
    const yes = await build(true);
    expect(await code(yes.rules.checkFR020_4(TA, DOC, 1, 3, false))).toBe('TRANSITION_REFUSED');
    expect(await code(yes.rules.checkFR020_4(TA, DOC, 3, 1, true))).toBe('TRANSITION_REFUSED');
    expect(await code(yes.rules.checkFR020_4(TA, DOC, 1, 8, true))).toBe('NOT_FOUND');
    expect(await yes.rules.checkFR020_4(TA, DOC, 1, 3, true)).toEqual({ documentId: DOC, from: 1, to: 3 });
    expect(yes.written.at(-1)).toMatchObject({ action: 'document.dependent_data_carry_over', detail: { from: 1, to: 3 } });
  });
  it('refuses another tenant, an unknown document and the platform administrator', async () => {
    const s = await build();
    expect(await code(s.rules.checkFR020_1(OTHER, DOC))).toBe('NOT_FOUND');
    expect(await code(s.rules.checkFR020_1(TA, '00000000-0000-4000-8000-0000000000ff'))).toBe('NOT_FOUND');
    expect(await code(s.rules.checkFR020_1(ADMIN, DOC))).toBe('FORBIDDEN');
  });
});
