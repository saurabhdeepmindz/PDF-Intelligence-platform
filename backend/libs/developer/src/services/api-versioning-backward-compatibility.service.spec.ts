/**
 * @file    api-versioning-backward-compatibility.service.spec.ts
 * @module  EPIC-DEV-01 Developer portal, API versions, limits and OAuth clients
 *
 * @description
 * Tests of the version list. In plain words: both administrators read the versions; other roles and wrong input are refused and recorded.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-DEV01-009
 * @ac       AC-DEV-25, AC-DEV-26, AC-SEC-PADM-21-01, AC-SEC-PADM-21-02, AC-SEC-PADM-21-03
 * @contract API-DEV-01
 * @subtask  ST-DEV01-009-BE-02
 */


import { RequestValidator } from '@pdf/security';
import { ApiVersioningBackwardCompatibilityService } from './api-versioning-backward-compatibility.service';

const T1 = '00000000-0000-4000-8000-000000000001';
const ADMIN = { userId: 'a', tenantId: 'platform', role: 'A3' };
const TA = { userId: 't', tenantId: T1, role: 'A4' };
const OTHER = { userId: 'u', tenantId: T1, role: 'A5' };
const code = (p: Promise<unknown>) => p.then(() => 'OK', (e: Error) => e.message);

function build() {
  const written: Record<string, unknown>[] = [];
  const service = new ApiVersioningBackwardCompatibilityService(new RequestValidator(), { write: async (e) => { written.push(e as unknown as Record<string, unknown>); } }, () => new Date('2026-12-16T10:00:00Z'));
  return { service, written };
}

describe('listApiVersions (API-DEV-01)', () => {
  it('shows both administrators the current version with its change log and the notice period', async () => {
    const s = build();
    for (const who of [ADMIN, TA]) {
      const r = await s.service.listApiVersions(who, {});
      expect(r.items[0]).toMatchObject({ version: 'v1', status: 'current', notice: null });
      expect(r.items[0].changes.length).toBeGreaterThan(0);
      expect(r.noticeMonths).toBe(12);
    }
  });
  it('refuses other roles and records the refusal', async () => {
    const s = build();
    expect(await code(s.service.listApiVersions(OTHER, {}))).toBe('FORBIDDEN');
    expect(s.written.at(-1)).toMatchObject({ action: 'developer.refused', result: 'refused' });
  });
  it('refuses unknown fields, a wrong limit and a cursor it did not make', async () => {
    const s = build();
    expect(await code(s.service.listApiVersions(TA, { q: "x' OR '1'='1" }))).toBe('VALIDATION_FAILED');
    expect(await code(s.service.listApiVersions(TA, { limit: 0 }))).toBe('VALIDATION_FAILED');
    expect(await code(s.service.listApiVersions(TA, { cursor: Buffer.from('nope').toString('base64url') }))).toBe('CURSOR_INVALID');
    expect(s.written).toHaveLength(3);
  });
});
