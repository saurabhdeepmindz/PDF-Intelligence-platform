/**
 * @file    redaction-types.service.ts
 * @module  EPIC-RDX-01 Redaction, signatures and compliance
 *
 * @description
 * The business rules of the data types of a tenant. In plain words: a caller adds a data type to the detection list of its own tenant (described by a mask) and lists them; no other tenant sees them.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-25
 *
 * @lld           LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @lld-file      docs/modules/RDX/lld/EPIC-RDX-01/LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @pseudo-source docs/modules/RDX/lld/EPIC-RDX-01/pseudo-code/backend/libs/documents/src/services/redaction-types.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RDX01-001
 * @ac       AC-RDX-01, AC-RDX-02, AC-RDX-03, AC-RDX-04, AC-RDX-05, AC-SEC-RDX-01, AC-SEC-RDX-02, AC-SEC-RDX-04
 * @contract API-DOC-29, API-DOC-41, API-DOC-42, API-DOC-43
 * @subtask  ST-RDX01-001-BE-02
 */


import { randomUUID } from 'crypto';
import type { AuditPort, Caller } from '@pdf/tenancy';
import { MAX_CUSTOM_TYPES, customTypeRequest } from '../redaction/redaction-model';
import type { RedactionTypeRow, RedactionTypesRepository } from '../repositories/redaction-types';
import { REDACTION_ROLES } from './pii-sensitive-data-detection.service';

/**
 * RedactionTypesService
 * Holds the business rules of the data types of a tenant.
 * In plain words: makes a data type of the caller's own tenant (a name is used once per tenant, at most 50 types) and lists only the types of that tenant; the audit trail records numbers, never the mask.
 *
 * @rtm      epic EPIC-RDX-01; stories US-RDX01-001; contracts API-DOC-42, API-DOC-43
 * @story    US-RDX01-001
 * @contract API-DOC-42, API-DOC-43
 * @ac       AC-RDX-04
 * @owasp   A01 AC-SEC-RDX-01
 * @owasp   A03 AC-SEC-RDX-02
 * @owasp   A09 AC-SEC-RDX-04
 */
export class RedactionTypesService {
  constructor(private readonly types: RedactionTypesRepository, private readonly audit: AuditPort, private readonly now: () => Date = () => new Date()) {}

  /** @contract API-DOC-42 @ac AC-RDX-04, AC-SEC-RDX-02 */
  async create(caller: Caller, input: unknown): Promise<RedactionTypeRow> {
    this.allow(caller);
    try {
      const q = customTypeRequest(input);
      if (Array.isArray(q)) throw Object.assign(new Error('VALIDATION_FAILED'), { fields: q });
      if ((await this.types.list(caller.tenantId)).length >= MAX_CUSTOM_TYPES) throw Object.assign(new Error('VALIDATION_FAILED'), { fields: [{ field: 'name', problem: `cannot be added: the most types allowed (${MAX_CUSTOM_TYPES}) are already kept` }] });
      const row = await this.types.save({ id: randomUUID(), tenantId: caller.tenantId, name: q.name, label: q.label, mask: q.mask, createdBy: caller.userId, createdAt: this.now() });
      await this.audit.write({ actorId: caller.userId, action: 'redaction_type.created', tenantId: caller.tenantId, result: 'success', targetId: row.id, detail: { mask_length: row.mask.length } });
      return row;
    } catch (e) {
      await this.audit.write({ actorId: caller.userId, action: 'redaction_type.refused', tenantId: caller.tenantId, result: 'refused', detail: { code: (e as Error).message, operation: 'create' } });
      throw e;
    }
  }

  /** @contract API-DOC-43 @ac AC-RDX-04 */
  async list(caller: Caller): Promise<RedactionTypeRow[]> {
    this.allow(caller);
    return this.types.list(caller.tenantId);
  }

  private allow(caller: Caller): void {
    if (!REDACTION_ROLES.has(caller.role)) throw new Error('FORBIDDEN');
  }
}
