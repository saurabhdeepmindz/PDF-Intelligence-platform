/**
 * @file    secure-links.service.ts
 * @module  EPIC-IDN-01 Sign-in, users, roles, keys and security settings
 *
 * @description
 * Holds the business rules of secure links. In plain words: an authorised person makes a signed link to one document that ends at a set time; anyone holding the link can fetch that one document until it ends or is cancelled; an altered, ended or cancelled link is refused and says which; every use is recorded.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-IDN-01-identity-access-and-security-v0.1.md
 * @lld-file      docs/modules/IDN/lld/EPIC-IDN-01/LLD-EPIC-IDN-01-identity-access-and-security-v0.1.md
 * @pseudo-source docs/modules/IDN/lld/EPIC-IDN-01/pseudo-code/backend/libs/identity/src/services/secure-links.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-IDN01-013
 * @ac       AC-IDN-18, AC-IDN-19, AC-IDN-20, AC-SEC-IDN-01, AC-SEC-IDN-02, AC-SEC-IDN-04
 * @contract API-DOC-34, API-DOC-35
 * @subtask  ST-IDN01-013-BE-02
 */

import { DEFAULT_LINK_MINUTES, LINK_FIELD_RULES, LINK_PATH_RULES, readLink, signLink } from '../secure-link-rules';
import type { LinkPurpose } from '../secure-link-rules';
import type { SecureLinksRepository } from '../repositories/secure-links';
import type { KeyRing } from './encryption.rules';
import { RbacContext } from './rbac-context';
import type { Caller, RbacAuditPort, RbacIdempotencyPort, TenantStatusLookup } from './rbac-context';

export interface DocumentInfo { name: string; contentType: string; size: number }
/** Answered by the document module (a stand-in in test mode until it exists): what the document is, for this tenant only. */
export interface DocumentsPort { describe(tenantId: string, documentId: string): Promise<DocumentInfo | undefined> }
export interface CreatedLink { linkId: string; token: string; purpose: LinkPurpose; expiresAt: Date }
export interface LinkedDocument { documentId: string; purpose: LinkPurpose; expiresAt: Date; info: DocumentInfo }

const NOBODY = '00000000-0000-4000-8000-000000000000';
const MS = 60_000;

/**
 * SecureLinksService
 * Holds the business rules of the story.
 * In plain words: signed, time-limited links to one document of one tenant.
 *
 * @rtm      epic EPIC-IDN-01; stories US-IDN01-013; workflows W24, W25; frd FR-165; contracts API-DOC-34, API-DOC-35
 * @story    US-IDN01-013
 * @contract API-DOC-34, API-DOC-35
 * @ac       AC-IDN-18, AC-IDN-19, AC-IDN-20, AC-SEC-IDN-01, AC-SEC-IDN-02, AC-SEC-IDN-04
 * @owasp   A01 AC-SEC-IDN-01
 * @owasp   A03 AC-SEC-IDN-02
 * @owasp   A09 AC-SEC-IDN-04
 */
export class SecureLinksService {
  private readonly ctx: RbacContext;
  constructor(private readonly repo: SecureLinksRepository, private readonly docs: DocumentsPort, private readonly ring: KeyRing, tenants: TenantStatusLookup,
    validator: ConstructorParameters<typeof RbacContext>[0], private readonly audit: RbacAuditPort, idempotency: RbacIdempotencyPort, private readonly now: () => Date = () => new Date()) {
    this.ctx = new RbacContext(validator, audit, idempotency, tenants);
  }

  /** API-DOC-34. A signed link to one document of the caller's own tenant. */
  async createSignedLink(caller: Caller, params: unknown, input: unknown, key?: string): Promise<CreatedLink> {
    const tenantId = await this.ctx.ownTenantId(caller, 'link.created');
    const { document_id: documentId } = await this.ctx.checked(caller, 'link.created', tenantId, () => this.ctx.validator.validate(LINK_PATH_RULES, params) as { document_id: string });
    const body = await this.ctx.checkBody<{ purpose: LinkPurpose; expires_in_minutes?: number }>(caller, 'link.created', tenantId, LINK_FIELD_RULES, input, {});
    return this.ctx.once(caller, `link:${documentId}`, key, () => this.repo.inTransaction(async (tx) => {
      await this.ctx.requireOpenTenant(caller, 'link.created', tenantId);
      if (!(await this.docs.describe(tenantId, documentId))) await this.ctx.refuse(caller, 'link.created', tenantId, documentId, 'NOT_FOUND');
      const expiresAt = new Date(this.now().getTime() + (body.expires_in_minutes ?? DEFAULT_LINK_MINUTES) * MS);
      const saved = await this.repo.save(tx, { tenantId, documentId, purpose: body.purpose, expiresAt, createdBy: caller.userId });
      await this.ctx.record(caller, 'link.created', tenantId, saved.id, 'success', { documentId, purpose: body.purpose, expiresAt: expiresAt.toISOString() });
      return { linkId: saved.id, token: signLink(this.ring, { l: saved.id, t: tenantId, d: documentId, p: body.purpose, e: Math.floor(expiresAt.getTime() / 1000) }), purpose: body.purpose, expiresAt };
    }));
  }

  /** API-DOC-35 (public: the signed link is the proof). Names why a link is refused; records each use. */
  async downloadByLink(token: unknown): Promise<LinkedDocument> {
    const p = typeof token === 'string' && token.length <= 700 ? readLink(this.ring, token) : 'ALTERED';
    if (p === 'ALTERED') throw new Error('LINK_ALTERED');
    const refuse = async (code: string): Promise<never> => {
      await this.audit.write({ actorId: NOBODY, action: 'link.used', tenantId: p.t, targetId: p.l, result: 'refused', detail: { code } });
      throw new Error(code);
    };
    if (this.now().getTime() > p.e * 1000) return refuse('LINK_EXPIRED');
    const row = await this.repo.find(p.t, p.l);
    if (!row || row.documentId !== p.d) return refuse('NOT_FOUND');
    if (row.cancelledAt) return refuse('LINK_CANCELLED');
    const info = await this.docs.describe(p.t, p.d);
    if (!info) return refuse('NOT_FOUND');
    await this.repo.inTransaction(async (tx) => {
      await this.repo.noteUse(tx, p.t, p.l, this.now());
      await this.audit.write({ actorId: NOBODY, action: 'link.used', tenantId: p.t, targetId: p.l, result: 'success', detail: { documentId: p.d, purpose: p.p } });
    });
    return { documentId: p.d, purpose: p.p, expiresAt: row.expiresAt, info };
  }

  /** An authorised person cancels a link of their tenant before it ends (no route in the contract yet). */
  async cancelLink(caller: Caller, linkId: string): Promise<void> {
    const tenantId = await this.ctx.ownTenantId(caller, 'link.cancelled');
    const done = await this.repo.inTransaction(async (tx) => {
      const ok = await this.repo.cancel(tx, tenantId, linkId, this.now());
      if (ok) await this.ctx.record(caller, 'link.cancelled', tenantId, linkId, 'success', {});
      return ok;
    });
    if (!done) await this.ctx.refuse(caller, 'link.cancelled', tenantId, linkId, 'NOT_FOUND');
  }
}
