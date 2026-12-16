/**
 * @file    developer-portal-docs.service.ts
 * @module  EPIC-DEV-01 Developer portal, API versions, limits and OAuth clients
 *
 * @description
 * Rules of the developer portal pages. In plain words: both administrators read the pages; only the platform administrator changes one, a repeat of the same change has one effect, and every change and refusal is written to the audit trail.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-DEV-01-developer-experience-v0.1.md
 * @lld-file      docs/modules/DEV/lld/EPIC-DEV-01/LLD-EPIC-DEV-01-developer-experience-v0.1.md
 * @pseudo-source docs/modules/DEV/lld/EPIC-DEV-01/pseudo-code/backend/libs/developer/src/services/developer-portal-docs.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-DEV01-008
 * @ac       AC-DEV-24, AC-SEC-PADM-20-01, AC-SEC-PADM-20-02, AC-SEC-PADM-20-03, AC-SEC-PADM-20-04, AC-SEC-PADM-20-05
 * @contract API-DEV-03, API-DEV-04
 * @subtask  ST-DEV01-008-BE-02
 */


import type { FieldProblem, RequestValidator } from '@pdf/security';
import type { AuditPort, Caller, IdempotencyPort } from '@pdf/tenancy';
import { DEFAULT_PORTAL_PAGE, PORTAL_RULES, checkVersion } from '../portal-rules';
import type { DeveloperPortalDocsRepository, PageRow } from '../repositories/developer-portal-docs';

export type PageView = PageRow;

/**
 * DeveloperPortalDocsService
 * Holds the business rules of the story.
 * In plain words: the pages are the same for every tenant; the platform administrator edits them, a page says which version it applies to.
 *
 * @rtm      epic EPIC-DEV-01; stories US-DEV01-008; workflows W21, W33; frd FR-148; contracts API-DEV-03, API-DEV-04
 * @story    US-DEV01-008
 * @contract API-DEV-03, API-DEV-04
 * @ac       AC-DEV-24, AC-SEC-PADM-20-01, AC-SEC-PADM-20-03, AC-SEC-PADM-20-04, AC-SEC-PADM-20-05
 * @owasp   A01 AC-SEC-PADM-20-01
 * @owasp   A03 AC-SEC-PADM-20-03
 * @owasp   A09 AC-SEC-PADM-20-04
 */
export class DeveloperPortalDocsService {
  constructor(
    private readonly repo: DeveloperPortalDocsRepository,
    private readonly validator: RequestValidator,
    private readonly audit: AuditPort,
    private readonly idempotency: IdempotencyPort,
  ) {}

  /** @contract API-DEV-03 @ac AC-DEV-24 */
  async listPortalContent(caller: Caller, query: unknown): Promise<{ items: PageView[]; nextCursor?: string }> {
    if (caller.role !== 'A3' && caller.role !== 'A4') await this.refuse(caller, 'FORBIDDEN');
    const q = await this.checked(caller, () => this.validator.validate(PORTAL_RULES.list, query)) as { limit?: number; cursor?: string };
    return this.checked(caller, () => this.repo.list({ limit: q.limit ?? DEFAULT_PORTAL_PAGE, cursor: q.cursor }));
  }

  /** @contract API-DEV-04 @ac AC-DEV-24, AC-SEC-PADM-20-04, AC-SEC-PADM-20-05 */
  async updatePortalContent(caller: Caller, params: unknown, input: unknown, key?: string): Promise<PageView> {
    if (caller.role !== 'A3') await this.refuse(caller, 'FORBIDDEN');
    const p = await this.checked(caller, () => this.validator.validate(PORTAL_RULES.path, params)) as { page_id: string };
    const b = await this.checked(caller, () => {
      const v = this.validator.validate(PORTAL_RULES.update, input) as { title: string; body: string; applies_to_version: string };
      checkVersion(v.applies_to_version);
      return v;
    });
    const run = async (): Promise<PageView> => {
      const row = await this.repo.update({ pageId: p.page_id, title: b.title, body: b.body, appliesToVersion: b.applies_to_version, actorId: caller.userId });
      if (!row) return this.refuse(caller, 'NOT_FOUND');
      await this.audit.write({ actorId: caller.userId, action: 'portal.page_changed', tenantId: caller.tenantId, result: 'success', targetId: row.pageId, detail: { version: row.appliesToVersion, body_length: row.body.length } });
      return row;
    };
    return key ? this.idempotency.intercept(caller.tenantId, `${caller.userId}:page:${p.page_id}:${key}`, run) : run();
  }

  private async refuse(caller: Caller, code: string): Promise<never> {
    await this.audit.write({ actorId: caller.userId, action: 'portal.refused', tenantId: caller.tenantId, result: 'refused', detail: { code } });
    throw new Error(code);
  }

  private async checked<T>(caller: Caller, check: () => T | Promise<T>): Promise<T> {
    try {
      return await check();
    } catch (e) {
      const fields = (e as { fields?: FieldProblem[] }).fields;
      await this.audit.write({ actorId: caller.userId, action: 'portal.refused', tenantId: caller.tenantId, result: 'refused', detail: { code: (e as Error).message, fields: fields?.map((f) => f.field) } });
      throw e;
    }
  }
}
