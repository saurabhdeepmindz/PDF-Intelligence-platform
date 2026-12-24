/**
 * @file    audience-access-rules.service.ts
 * @module  EPIC-PUB-01 Publishing and document viewer (APIs)
 *
 * @description
 * Reads and sets who may see a published document. In plain words: all users, or chosen roles and groups; a change counts for the next request; every opening is checked against the audience.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @lld           LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @lld-file      docs/modules/PUB/lld/EPIC-PUB-01/LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @pseudo-source docs/modules/PUB/lld/EPIC-PUB-01/pseudo-code/backend/libs/publishing/src/services/audience-access-rules.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-PUB01-002
 * @ac       AC-PUB-06, AC-PUB-07, AC-PUB-08, AC-PUB-09, AC-SEC-PUB-01, AC-SEC-PUB-02, AC-SEC-PUB-04
 * @contract API-REV-11, API-REV-12
 * @subtask  ST-PUB01-002-BE-02
 */


import type { AuditPort, Caller } from '@pdf/tenancy';
import type { AudienceRepository, AudienceRow } from '../repositories/audience-access-rules';
import { audienceRequest } from '../audience-request';
import { EVERYONE, mayRead } from '../audience-policy';
import type { Reader } from '../audience-policy';
import { ownDocument, refusing } from './publishing-access';
import type { PublishableSource } from './publishing-access';

export interface AudienceAnswer { documentId: string; mode: 'all' | 'selected'; roles: readonly string[]; groups: readonly string[]; setBy: string | null; setAt: Date | null; published: boolean; changed: boolean }
const answerOf = (documentId: string, r: AudienceRow | undefined, changed: boolean): AudienceAnswer => ({ documentId, mode: r?.mode ?? EVERYONE.mode, roles: r?.roles ?? [], groups: r?.groups ?? [], setBy: r?.setBy ?? null, setAt: r?.setAt ?? null, published: r?.published ?? false, changed });
const same = (a: readonly string[], b: readonly string[]): boolean => a.length === b.length && a.every((x) => b.includes(x));

/**
 * AudienceAccessRulesService
 * Holds the business rules of the story.
 * In plain words: a publisher of the caller's own tenant reads or sets the audience of a document (all users, or chosen roles and groups named by the consuming application); the audience is kept apart from the publication, so it can be set before publishing and stays when a newer version replaces the old one; `mayOpen` is the check made every time a reader opens the document.
 *
 * @rtm      epic EPIC-PUB-01; stories US-PUB01-002; contracts API-REV-11, API-REV-12
 * @story    US-PUB01-002
 * @contract API-REV-11, API-REV-12
 * @ac       AC-PUB-06, AC-PUB-07, AC-PUB-08, AC-PUB-09
 * @owasp   A01 AC-SEC-PUB-01
 * @owasp   A03 AC-SEC-PUB-02
 * @owasp   A09 AC-SEC-PUB-04
 */
export class AudienceAccessRulesService {
  constructor(
    private readonly source: PublishableSource,
    private readonly audiences: AudienceRepository,
    private readonly audit: AuditPort,
    private readonly now: () => Date = () => new Date(),
  ) {}

  /** @contract API-REV-11 @ac AC-PUB-06 */
  getAudience(caller: Caller, params: unknown): Promise<AudienceAnswer> {
    return refusing(this.audit, caller, async () => {
      const doc = await ownDocument(this.source, caller, params);
      return answerOf(doc.documentId, await this.audiences.find(caller.tenantId, doc.documentId), false);
    });
  }

  /** @contract API-REV-12 @ac AC-PUB-06, AC-PUB-07, AC-PUB-09 */
  setAudience(caller: Caller, params: unknown, input: unknown): Promise<AudienceAnswer> {
    return refusing(this.audit, caller, async () => {
      const doc = await ownDocument(this.source, caller, params);
      const q = audienceRequest(input);
      if (Array.isArray(q)) throw Object.assign(new Error('VALIDATION_FAILED'), { fields: q });
      const had = await this.audiences.find(caller.tenantId, doc.documentId);
      const before = had ?? { ...EVERYONE, tenantId: caller.tenantId, documentId: doc.documentId, setBy: null, setAt: null, published: false };
      if (before.mode === q.mode && same(before.roles, q.roles) && same(before.groups, q.groups)) return answerOf(doc.documentId, had, false);
      const row = await this.audiences.save({ tenantId: caller.tenantId, documentId: doc.documentId, mode: q.mode, roles: q.roles, groups: q.groups, setBy: caller.userId, setAt: this.now() });
      await this.audit.write({ actorId: caller.userId, action: 'publication.audience_set', tenantId: caller.tenantId, result: 'success', targetId: doc.documentId, detail: { mode: q.mode, roles: q.roles.length, groups: q.groups.length, was: before.mode, published: row.published } });
      return answerOf(doc.documentId, row, true);
    });
  }

  /** @ac AC-PUB-08, AC-PUB-09 The check the viewer makes every time a document is opened: the audience is read again for each request, so a change counts at once. */
  async mayOpen(tenantId: string, documentId: string, reader: Reader): Promise<boolean> {
    return mayRead((await this.audiences.find(tenantId, documentId)) ?? EVERYONE, reader);
  }
}
