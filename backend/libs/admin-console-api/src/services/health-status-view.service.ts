/**
 * @file    health-status-view.service.ts
 * @module  EPIC-ADM-01 Administration consoles: dashboards, health and tenant settings
 *
 * @description
 * Holds the business rules of the health view. In plain words: the platform administrator sees the whole platform (parts, queues, alerts, the last points of history); a tenant administrator sees only the work of its own tenant; a scheduled job records a point now and then and sends the alerts.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-ADM-01-administration-consoles-v0.1.md
 * @lld-file      docs/modules/ADM/lld/EPIC-ADM-01/LLD-EPIC-ADM-01-administration-consoles-v0.1.md
 * @pseudo-source docs/modules/ADM/lld/EPIC-ADM-01/pseudo-code/backend/libs/admin-console-api/src/services/health-status-view.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-ADM01-009
 * @ac       AC-ADM-12, AC-SEC-PADM-17-01, AC-SEC-PADM-17-02, AC-SEC-PADM-17-03, AC-SEC-PADM-17-04, AC-SEC-PADM-17-05
 * @contract API-AUD-06
 * @subtask  ST-ADM01-009-BE-02
 */


import type { FieldProblem, RequestValidator } from '@pdf/security';
import type { AuditPort, Caller } from '@pdf/tenancy';
import { HISTORY_SHOWN, alertsFor, failureRateOf, keepFrom, perMinute, statusOf } from '../health-rules';
import type { Component, HealthAlert, HealthStatus, WorkCounts } from '../health-rules';
import type { HealthStatusViewRepository } from '../repositories/health-status-view';

export interface TenantWork extends WorkCounts { tenantId: string }
export interface HealthPoint extends WorkCounts { takenAt: Date; alerts: HealthAlert[] }
export interface HealthView {
  status: HealthStatus; generatedAt: Date; scope: 'platform' | 'tenant';
  components?: Component[]; work: WorkCounts & { failureRate: number; perMinute: number };
  alerts: HealthAlert[]; tenants?: TenantWork[]; history: HealthPoint[];
}
/** Where alerts go (mail, chat). Until the notification channel is built, a stand-in does nothing. */
export interface AlertPort { raise(alerts: HealthAlert[]): Promise<void> }
const ROLES = new Set(['A3', 'A4', 'A7']);
const MAX_TENANTS_SHOWN = 20;

/**
 * HealthStatusViewService
 * Holds the business rules of the story.
 * In plain words: `getPlatformHealth` answers for the caller's reach (the platform administrator and the platform operator see the whole platform, a tenant administrator only its own work);
 * `recordSnapshot` is called by a scheduled job: it saves a point for the platform and for each tenant with work, sends the alerts and removes old points.
 *
 * @rtm      epic EPIC-ADM-01; stories US-ADM01-009; workflows W28; frd FR-180.1, FR-180.2, FR-180.3, FR-180.4; contracts API-AUD-06
 * @story    US-ADM01-009
 * @contract API-AUD-06
 * @ac       AC-ADM-12, AC-SEC-PADM-17-01, AC-SEC-PADM-17-02, AC-SEC-PADM-17-03, AC-SEC-PADM-17-04, AC-SEC-PADM-17-05
 * @owasp   A01 AC-SEC-PADM-17-01
 * @owasp   A01 AC-SEC-PADM-17-02
 * @owasp   A09 AC-SEC-PADM-17-03
 * @owasp   A04 AC-SEC-PADM-17-04
 * @owasp   A08 AC-SEC-PADM-17-05
 */
export class HealthStatusViewService {
  constructor(
    private readonly repo: HealthStatusViewRepository,
    private readonly validator: RequestValidator,
    private readonly audit: AuditPort,
    private readonly alerts: AlertPort,
    private readonly clock: () => Date = () => new Date(),
  ) {}

  /**
   * Get platform health.
   * In plain words: counts of waiting, running, finished and failed work, the alerts they raise, one status; the platform side adds the parts of the platform, the busiest tenants and the last points.
   *
   * @story    US-ADM01-009
   * @subtask  ST-ADM01-009-BE-02
   * @contract API-AUD-06
   * @ac       AC-ADM-12
   * @dependencies AccessGuard.canActivate, RequestValidator.validate, HealthStatusViewRepository.counts
   */
  async getPlatformHealth(caller: Caller, query: unknown): Promise<HealthView> {
    if (!ROLES.has(caller.role)) await this.refuse(caller, 'FORBIDDEN');
    try { this.validator.validate({}, query); } catch (e) { await this.refuse(caller, (e as Error).message, (e as { fields?: FieldProblem[] }).fields); }
    const now = this.clock();
    const whole = caller.role !== 'A4';
    const scope = whole ? undefined : caller.tenantId;
    const counts = await this.repo.counts({ tenantId: scope, now });
    const components = whole ? await this.components() : undefined;
    const alerts = alertsFor(counts, components);
    const history = (await this.repo.history({ tenantId: scope, limit: HISTORY_SHOWN })).map((p) => ({ takenAt: p.takenAt, queued: p.queued, running: p.running, completed1h: p.completed1h, failed1h: p.failed1h, oldestWaitSeconds: p.oldestWaitSeconds, alerts: p.alerts }));
    const view: HealthView = { status: statusOf(alerts), generatedAt: now, scope: whole ? 'platform' : 'tenant', work: { ...counts, failureRate: Math.round(failureRateOf(counts) * 1000) / 1000, perMinute: perMinute(counts) }, alerts, history };
    if (whole) { view.components = components; view.tenants = await this.busiest(now); }
    return view;
  }

  /**
   * Record a point of history (called by a scheduled job).
   * In plain words: one point for the platform and one for each tenant with work; alerts of the platform are sent and written to the audit trail; points older than seven days are removed.
   *
   * @contract API-AUD-06
   * @ac       AC-SEC-PADM-17-03
   */
  async recordSnapshot(): Promise<{ points: number; alerts: HealthAlert[] }> {
    const now = this.clock();
    const platform = await this.repo.counts({ now });
    const alerts = alertsFor(platform, await this.components());
    await this.repo.saveSnapshot({ ...platform, takenAt: now, alerts });
    let points = 1;
    for (const tenantId of await this.repo.tenantsWithWork()) {
      const c = await this.repo.counts({ tenantId, now });
      await this.repo.saveSnapshot({ ...c, takenAt: now, tenantId, alerts: alertsFor(c) });
      points += 1;
    }
    if (alerts.length > 0) {
      await this.alerts.raise(alerts).catch(() => undefined);
      await this.audit.write({ actorId: 'system', action: 'health.alert_raised', tenantId: 'platform', result: 'success', detail: { codes: alerts.map((a) => a.code) } });
    }
    await this.repo.purge(keepFrom(now));
    return { points, alerts };
  }

  /** The api answers by being here; the database is asked; the queue and the workers are not built yet and say "unknown". */
  private async components(): Promise<Component[]> {
    return [{ name: 'api', state: 'up' }, { name: 'database', state: (await this.repo.ping()) ? 'up' : 'down' }, { name: 'queue', state: 'unknown' }, { name: 'workers', state: 'unknown' }];
  }

  private async busiest(now: Date): Promise<TenantWork[]> {
    const rows: TenantWork[] = [];
    for (const tenantId of await this.repo.tenantsWithWork()) rows.push({ tenantId, ...(await this.repo.counts({ tenantId, now })) });
    return rows.sort((a, b) => b.queued - a.queued || a.tenantId.localeCompare(b.tenantId)).slice(0, MAX_TENANTS_SHOWN);
  }

  private async refuse(caller: Caller, code: string, fields?: FieldProblem[]): Promise<never> {
    await this.audit.write({ actorId: caller.userId, action: 'health.refused', tenantId: caller.tenantId, result: 'refused', detail: { code, ...(fields ? { fields: fields.map((f) => f.field) } : {}) } });
    throw Object.assign(new Error(code), fields ? { fields } : {});
  }
}
