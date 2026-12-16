/**
 * @file    api-versioning-backward-compatibility.service.ts
 * @module  EPIC-DEV-01 Developer portal, API versions, limits and OAuth clients
 *
 * @description
 * Rules of the API version list. In plain words: a tenant or platform administrator reads the versions the platform offers, their end dates and the change log; nothing is changed.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 * @lld           LLD-EPIC-DEV-01-developer-experience-v0.1.md
 * @lld-file      docs/modules/DEV/lld/EPIC-DEV-01/LLD-EPIC-DEV-01-developer-experience-v0.1.md
 * @pseudo-source docs/modules/DEV/lld/EPIC-DEV-01/pseudo-code/backend/libs/developer/src/services/api-versioning-backward-compatibility.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-DEV01-009
 * @ac       AC-DEV-25, AC-DEV-26, AC-SEC-PADM-21-01, AC-SEC-PADM-21-02, AC-SEC-PADM-21-03
 * @contract API-DEV-01
 * @subtask  ST-DEV01-009-BE-02
 */


import type { FieldProblem, FieldRule, RequestValidator } from '@pdf/security';
import type { AuditPort, Caller } from '@pdf/tenancy';
import { API_VERSIONS, DEPRECATION_NOTICE_MONTHS, pageOf, viewOf } from '../version-rules';
import type { VersionView } from '../version-rules';

const PAGE: Readonly<Record<string, FieldRule>> = {
  limit: { type: 'int', min: 1, max: 100, optional: true }, cursor: { type: 'string', min: 1, max: 200, optional: true },
};

/**
 * ApiVersioningBackwardCompatibilityService
 * Holds the business rules of the story.
 * In plain words: lists the versions with a notice for an old one and a change log; refusals are written to the audit trail.
 *
 * @rtm      epic EPIC-DEV-01; stories US-DEV01-009; workflows W21, W33; frd FR-149; contracts API-DEV-01
 * @story    US-DEV01-009
 * @contract API-DEV-01
 * @ac       AC-DEV-25, AC-DEV-26, AC-SEC-PADM-21-01, AC-SEC-PADM-21-03
 * @owasp   A01 AC-SEC-PADM-21-01
 * @owasp   A03 AC-SEC-PADM-21-03
 */
export class ApiVersioningBackwardCompatibilityService {
  constructor(private readonly validator: RequestValidator, private readonly audit: AuditPort, private readonly clock: () => Date = () => new Date()) {}

  /** @contract API-DEV-01 @ac AC-DEV-25, AC-DEV-26 */
  async listApiVersions(caller: Caller, query: unknown): Promise<{ items: VersionView[]; nextCursor?: string; noticeMonths: number }> {
    if (caller.role !== 'A3' && caller.role !== 'A4') await this.refuse(caller, 'FORBIDDEN');
    const q = await this.checked(caller, () => this.validator.validate(PAGE, query)) as { limit?: number; cursor?: string };
    const page = await this.checked(caller, () => pageOf(API_VERSIONS, q.limit ?? 50, q.cursor));
    return { items: page.items.map((v) => viewOf(v, this.clock())), nextCursor: page.nextCursor, noticeMonths: DEPRECATION_NOTICE_MONTHS };
  }

  private async refuse(caller: Caller, code: string): Promise<never> {
    await this.audit.write({ actorId: caller.userId, action: 'developer.refused', tenantId: caller.tenantId, result: 'refused', detail: { code } });
    throw new Error(code);
  }

  private async checked<T>(caller: Caller, check: () => T | Promise<T>): Promise<T> {
    try {
      return await check();
    } catch (e) {
      const fields = (e as { fields?: FieldProblem[] }).fields;
      await this.audit.write({ actorId: caller.userId, action: 'developer.refused', tenantId: caller.tenantId, result: 'refused', detail: { code: (e as Error).message, fields: fields?.map((f) => f.field) } });
      throw e;
    }
  }
}
