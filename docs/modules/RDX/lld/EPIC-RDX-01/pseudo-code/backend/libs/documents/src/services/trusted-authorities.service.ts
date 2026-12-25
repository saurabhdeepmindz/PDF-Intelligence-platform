/**
 * @file    trusted-authorities.service.ts
 * @module  EPIC-RDX-01 Redaction, signatures and compliance
 *
 * @description
 * The business rules of the certificate authorities a tenant trusts. In plain words: a caller adds the certificate of an authority (one certificate, a real authority, not expired) to the list of its own tenant, lists them and removes them; no other tenant sees them.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-25
 *
 * @lld           LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @lld-file      docs/modules/RDX/lld/EPIC-RDX-01/LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @pseudo-source docs/modules/RDX/lld/EPIC-RDX-01/pseudo-code/backend/libs/documents/src/services/trusted-authorities.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RDX01-003
 * @ac       AC-RDX-11, AC-RDX-12, AC-RDX-13, AC-RDX-14, AC-SEC-RDX-01, AC-SEC-RDX-02, AC-SEC-RDX-04
 * @contract API-DOC-30, API-DOC-47, API-DOC-48, API-DOC-49
 * @subtask  ST-RDX01-003-BE-03
 */


import { X509Certificate, randomUUID } from 'crypto';
import type { AuditPort, Caller } from '@pdf/tenancy';
import type { TrustedAuthoritiesRepository, TrustedAuthorityRow } from '../repositories/trusted-authorities';
import { REDACTION_ROLES } from './pii-sensitive-data-detection.service';

export const MAX_AUTHORITIES = 50;
const MAX_PEM = 16384;
const bad = (field: string, problem: string): never => { throw Object.assign(new Error('VALIDATION_FAILED'), { fields: [{ field, problem }] }); };

/**
 * TrustedAuthoritiesService
 * Holds the business rules of the list of trusted certificate authorities.
 * In plain words: keeps only the public certificate of an authority (never a private key), at most 50 per tenant; the audit trail records numbers and the fingerprint, never the certificate.
 *
 * @rtm      epic EPIC-RDX-01; stories US-RDX01-003; contracts API-DOC-47, API-DOC-48, API-DOC-49
 * @story    US-RDX01-003
 * @contract API-DOC-47, API-DOC-48, API-DOC-49
 * @ac       AC-RDX-13
 * @owasp   A01 AC-SEC-RDX-01
 * @owasp   A03 AC-SEC-RDX-02
 * @owasp   A09 AC-SEC-RDX-04
 */
export class TrustedAuthoritiesService {
  constructor(private readonly authorities: TrustedAuthoritiesRepository, private readonly audit: AuditPort, private readonly now: () => Date = () => new Date()) {}

  /** @contract API-DOC-47 @ac AC-RDX-13, AC-SEC-RDX-02 */
  async create(caller: Caller, input: unknown): Promise<TrustedAuthorityRow> {
    this.allow(caller);
    try {
      const o = (input && typeof input === 'object' && !Array.isArray(input) ? input : {}) as Record<string, unknown>;
      const extra = Object.keys(o).filter((k) => k !== 'name' && k !== 'certificate');
      if (extra.length) bad(extra[0], 'is not a field of a trusted authority');
      const name = typeof o.name === 'string' ? o.name.trim() : '';
      if (!/^[\p{L}\p{N} ._()\-]{1,100}$/u.test(name)) bad('name', 'is required: 1 to 100 letters, digits, spaces or . _ ( ) -');
      const pem = o.certificate;
      if (typeof pem !== 'string' || pem.length === 0 || pem.length > MAX_PEM) bad('certificate', `is required: one certificate in PEM form, at most ${MAX_PEM} characters`);
      const text = pem as string;
      if ((text.match(/-----BEGIN [A-Z ]+-----/g) ?? []).length !== 1 || !text.includes('-----BEGIN CERTIFICATE-----')) bad('certificate', 'must hold exactly one certificate (no key)');
      let cert: X509Certificate;
      try { cert = new X509Certificate(text); } catch { return bad('certificate', 'cannot be read as a certificate'); }
      if (!cert.ca) bad('certificate', 'must be the certificate of an authority (one that may issue certificates)');
      const notAfter = new Date(cert.validTo);
      if (notAfter < this.now()) bad('certificate', 'has expired');
      if ((await this.authorities.list(caller.tenantId)).length >= MAX_AUTHORITIES) bad('name', `cannot be added: the most authorities allowed (${MAX_AUTHORITIES}) are already kept`);
      const row = await this.authorities.save({ id: randomUUID(), tenantId: caller.tenantId, name, subject: cert.subject.split('\n').join(', ').slice(0, 300), fingerprint: cert.fingerprint256, pem: cert.toString(), notAfter, createdBy: caller.userId, createdAt: this.now() });
      await this.audit.write({ actorId: caller.userId, action: 'trusted_authority.created', tenantId: caller.tenantId, result: 'success', targetId: row.id, detail: { fingerprint: row.fingerprint } });
      return row;
    } catch (e) {
      await this.audit.write({ actorId: caller.userId, action: 'trusted_authority.refused', tenantId: caller.tenantId, result: 'refused', detail: { code: (e as Error).message, operation: 'create' } });
      throw e;
    }
  }

  /** @contract API-DOC-48 @ac AC-RDX-13 */
  async list(caller: Caller): Promise<TrustedAuthorityRow[]> {
    this.allow(caller);
    return this.authorities.list(caller.tenantId);
  }

  /** @contract API-DOC-49 @ac AC-RDX-13 */
  async remove(caller: Caller, params: unknown): Promise<void> {
    this.allow(caller);
    const id = (params as { authority_id?: unknown } | null)?.authority_id;
    if (typeof id !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id) || !(await this.authorities.remove(caller.tenantId, id))) throw new Error('NOT_FOUND');
    await this.audit.write({ actorId: caller.userId, action: 'trusted_authority.removed', tenantId: caller.tenantId, result: 'success', targetId: id, detail: {} });
  }

  private allow(caller: Caller): void {
    if (!REDACTION_ROLES.has(caller.role)) throw new Error('FORBIDDEN');
  }
}
