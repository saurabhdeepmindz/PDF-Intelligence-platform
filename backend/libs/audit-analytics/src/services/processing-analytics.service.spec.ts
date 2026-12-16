/**
 * @file    processing-analytics.service.spec.ts
 * @module  EPIC-AUD-01 Audit and analytics
 *
 * @description
 * Tests of the processing analytics service. In plain words: only the platform administrator reads it, the month comes from the clock when none is named, the usage figures are the ones of metering, and every read and refusal is written to the trail.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-AUD01-005
 * @ac       AC-AUD-01, AC-AUD-02, AC-SEC-PADM-19-01, AC-SEC-PADM-19-02, AC-SEC-PADM-19-03, AC-SEC-PADM-19-04
 * @contract API-AUD-03
 * @subtask  ST-AUD01-005-BE-02
 */


import { RequestValidator } from '@pdf/security';
import { InMemoryProcessing } from '../testing/in-memory-processing';
import { ProcessingAnalyticsService } from './processing-analytics.service';

const ADMIN = { userId: 'admin-1', tenantId: 'platform', role: 'A3' };
const T1 = '00000000-0000-4000-8000-000000000001';
const TA = { userId: 'ta-1', tenantId: T1, role: 'A4' };
const code = (p: Promise<unknown>) => p.then(() => 'OK', (e: Error) => e.message);

function build(use: Record<string, number> = {}) {
  const repo = new InMemoryProcessing();
  repo.tenants = new Set([T1]);
  const written: Record<string, unknown>[] = [];
  const asked: unknown[] = [];
  const service = new ProcessingAnalyticsService(repo, { totals: async (o) => { asked.push(o); return use; } }, new RequestValidator(), { write: async (e) => { written.push(e as unknown as Record<string, unknown>); } }, () => new Date('2026-12-15T10:00:00Z'));
  return { repo, written, asked, service };
}

describe('getProcessingAnalytics (API-AUD-03)', () => {
  it('gives volumes, rates, average time, text recognition share and AI use for the month of the clock', async () => {
    const s = build({ documents: 8, pages: 100, ocr_pages: 40, ai_tokens: 9000 });
    s.repo.counts = { queued: 1, running: 0, succeeded: 6, failed: 2, cancelled: 0 };
    s.repo.avg = 12.34;
    const v = await s.service.getProcessingAnalytics(ADMIN, {});
    expect(v).toMatchObject({ period: '2026-12', tenantId: undefined, avgProcessingSeconds: 12.3, ocrShare: 40, usage: { documents: 8, pages: 100, ocrPages: 40, aiTokens: 9000 } });
    expect(v.figures).toMatchObject({ jobs: 9, successRate: 75, failureRate: 25, inProgress: 1 });
    expect(v.steps).toBeUndefined();
  });
  it('reads the usage counts of metering for the same month and tenant as the jobs', async () => {
    const s = build();
    await s.service.getProcessingAnalytics(ADMIN, { period: '2026-11', tenant_id: T1 });
    expect(s.asked).toEqual([{ tenantId: T1, from: new Date('2026-11-01T00:00:00Z'), to: new Date('2026-12-01T00:00:00Z') }]);
    expect(s.repo.asked[0]).toEqual(s.asked[0]);
  });
  it('shows the figures of each step or of each day when asked', async () => {
    const s = build();
    s.repo.steps = [{ step: 'validate', runs: 10, failed: 1, avgSeconds: 0.55 }, { step: 'extract', runs: 0, failed: 0, avgSeconds: null }];
    s.repo.days = [{ day: '2026-12-01', counts: { queued: 0, running: 0, succeeded: 3, failed: 1, cancelled: 0 } }];
    expect((await s.service.getProcessingAnalytics(ADMIN, { group_by: 'step' })).steps).toEqual([{ step: 'validate', runs: 10, failed: 1, avgSeconds: 0.6, failureRate: 10 }, { step: 'extract', runs: 0, failed: 0, avgSeconds: null, failureRate: null }]);
    expect((await s.service.getProcessingAnalytics(ADMIN, { group_by: 'day' })).days?.[0]).toMatchObject({ day: '2026-12-01', figures: { jobs: 4, successRate: 75 } });
  });
  it('shows none, not zero, when nothing happened', async () => {
    const v = await build().service.getProcessingAnalytics(ADMIN, {});
    expect(v).toMatchObject({ avgProcessingSeconds: null, ocrShare: null, figures: { jobs: 0, successRate: null } });
  });
  it('refuses a tenant administrator, an unknown tenant and wrong fields, each written to the trail without the values', async () => {
    const s = build();
    expect(await code(s.service.getProcessingAnalytics(TA, {}))).toBe('FORBIDDEN');
    expect(await code(s.service.getProcessingAnalytics(ADMIN, { tenant_id: '00000000-0000-4000-8000-0000000000ff' }))).toBe('NOT_FOUND');
    expect(await code(s.service.getProcessingAnalytics(ADMIN, { period: "2026-13' OR '1'='1" }))).toBe('VALIDATION_FAILED');
    expect(await code(s.service.getProcessingAnalytics(ADMIN, { group_by: 'document_type' }))).toBe('VALIDATION_FAILED');
    expect(await code(s.service.getProcessingAnalytics(ADMIN, { extra: 1 }))).toBe('VALIDATION_FAILED');
    expect(s.written.filter((w) => w.result === 'refused')).toHaveLength(5);
    expect(JSON.stringify(s.written)).not.toContain("'1'='1");
    expect(s.asked).toEqual([]);
  });
  it('writes each read to the trail', async () => {
    const s = build();
    await s.service.getProcessingAnalytics(ADMIN, { group_by: 'day' });
    expect(s.written.at(-1)).toMatchObject({ action: 'analytics.processing_read', result: 'success', detail: { period: '2026-12', group_by: 'day' } });
  });
});
