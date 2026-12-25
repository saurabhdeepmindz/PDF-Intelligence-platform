/**
 * @file    pii-sensitive-data-detection.service.ts
 * @module  EPIC-RDX-01 Redaction, signatures and compliance
 *
 * @description
 * The business rules of the detection of sensitive data. In plain words: reads the text of a document of the caller's own tenant, finds personal and sensitive data (with its type, page, place and confidence), keeps the finds as a proposal and records it; the audit trail holds numbers, never the data found.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-25
 *
 * @lld           LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @lld-file      docs/modules/RDX/lld/EPIC-RDX-01/LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @pseudo-source docs/modules/RDX/lld/EPIC-RDX-01/pseudo-code/backend/libs/documents/src/services/pii-sensitive-data-detection.service.ts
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
import type { DocumentRow } from '../repositories/single-file-upload';
import type { RedactionItem, RedactionRow, RedactionsRepository } from '../repositories/redactions';
import type { RedactionTypesRepository } from '../repositories/redaction-types';
import { BUILTIN_TYPES, detect, levelOf, previewOf } from '../redaction/detectors';
import { MAX_ITEMS, detectRequest } from '../redaction/redaction-model';
import { textBlocks } from '../redaction/redaction-apply';
import type { StructureAnswer } from './structured-output.service';
import { unusable } from '../operations/merge-split-rules';
import { refusing } from './content-refusal';

export const REDACTION_ROLES: ReadonlySet<string> = new Set(['A1', 'A2', 'A4']);
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
/** A find below this confidence is marked for a person to look at. */
export const REVIEW_BELOW = 0.8;

/**
 * PIISensitiveDataDetectionService
 * Holds the business rules of the detection.
 * In plain words: finds the sensitive data of a document of the caller's own tenant and keeps the finds as a proposal; a document of another tenant is not found; the data found is never kept or written to the audit trail, only its place and a hidden preview.
 *
 * @rtm      epic EPIC-RDX-01; stories US-RDX01-001; contracts API-DOC-29, API-DOC-41
 * @story    US-RDX01-001
 * @contract API-DOC-29, API-DOC-41
 * @ac       AC-RDX-01, AC-RDX-02, AC-RDX-03, AC-RDX-04, AC-RDX-05
 * @owasp   A01 AC-SEC-RDX-01
 * @owasp   A03 AC-SEC-RDX-02
 * @owasp   A09 AC-SEC-RDX-04
 */
export class PiiSensitiveDataDetectionService {
  constructor(
    private readonly documents: { find(tenantId: string, id: string): Promise<DocumentRow | undefined> },
    private readonly structure: { getContentStructure(caller: Caller, params: unknown, query: unknown): Promise<StructureAnswer> },
    private readonly redactions: RedactionsRepository,
    private readonly types: Pick<RedactionTypesRepository, 'list'>,
    private readonly audit: AuditPort,
    private readonly now: () => Date = () => new Date(),
  ) {}

  /** @contract API-DOC-29 @ac AC-RDX-01, AC-RDX-02, AC-RDX-03, AC-RDX-04, AC-RDX-05 */
  async create(caller: Caller, params: unknown, input: unknown): Promise<RedactionRow> {
    const doc = await this.own(caller, params);
    return refusing(this.audit, caller, async () => {
      const q = detectRequest(input);
      if (Array.isArray(q)) return this.invalid(q.map((p) => ({ field: p.field, problem: p.problem })));
      const why = unusable(doc.status);
      if (why) return this.invalid([{ field: 'document_id', problem: why }]);
      const own = await this.types.list(caller.tenantId);
      const known = [...BUILTIN_TYPES, ...own.map((t) => t.name)] as string[];
      const wrong = (q.types ?? []).map((t, i) => ({ t, i })).filter((x) => !known.includes(x.t));
      if (wrong.length) return this.invalid(wrong.map((x) => ({ field: `types[${x.i}]`, problem: 'is not a type of the platform or of this tenant' })));
      const built = await this.structure.getContentStructure(caller, { document_id: doc.id }, {});
      const items: RedactionItem[] = [];
      let truncated = false;
      for (const b of textBlocks(built.document.sections)) {
        if (!b.text || !b.text.trim()) continue;
        for (const f of detect(b.text, q.types ?? known, own.map((t) => ({ name: t.name, mask: t.mask })))) {
          if (f.confidence < q.minConfidence) continue;
          if (items.length >= MAX_ITEMS) { truncated = true; continue; }
          items.push({ id: randomUUID(), type: f.type, page: b.page, blockId: b.blockId, start: f.start, end: f.end, confidence: f.confidence, level: levelOf(f.confidence), needsReview: f.confidence < REVIEW_BELOW, preview: previewOf(b.text.slice(f.start, f.end)), decision: 'proposed', source: 'detected' });
        }
      }
      const row = await this.redactions.save({ id: randomUUID(), tenantId: caller.tenantId, documentId: doc.id, version: built.document.document.version, status: 'proposed', itemCount: items.length, flagged: items.filter((i) => i.needsReview).length, truncated, createdBy: caller.userId, createdAt: this.now(), items });
      await this.audit.write({ actorId: caller.userId, action: 'redaction.proposed', tenantId: caller.tenantId, result: 'success', targetId: doc.id, detail: { redaction_id: row.id, version: row.version, items: row.itemCount, flagged: row.flagged, types: new Set(items.map((i) => i.type)).size, truncated } });
      return row;
    });
  }

  /** @contract API-DOC-41 @ac AC-RDX-02, AC-RDX-03, AC-RDX-05 */
  async read(caller: Caller, params: unknown): Promise<RedactionRow> {
    const doc = await this.own(caller, params);
    return refusing(this.audit, caller, async () => {
      const id = (params as Record<string, unknown> | undefined)?.redaction_id;
      const row = typeof id === 'string' && UUID.test(id) ? await this.redactions.find(caller.tenantId, doc.id, id.toLowerCase()) : undefined;
      if (!row) throw new Error('NOT_FOUND');
      return row;
    });
  }

  /** The document of the path when it is the caller's own; any other value is not found (and recorded as refused). */
  private async own(caller: Caller, params: unknown): Promise<DocumentRow> {
    if (!REDACTION_ROLES.has(caller.role)) throw new Error('FORBIDDEN');
    return refusing(this.audit, caller, async () => {
      const id = (params as Record<string, unknown> | undefined)?.document_id;
      const doc = typeof id === 'string' && UUID.test(id) ? await this.documents.find(caller.tenantId, id.toLowerCase()) : undefined;
      if (!doc || doc.tenantId !== caller.tenantId) throw new Error('NOT_FOUND');
      return doc;
    });
  }

  /** A refusal of the request: recorded once, by the refusal wrapper, with its code only. */
  private invalid(fields: Array<{ field: string; problem: string }>): never {
    throw Object.assign(new Error('VALIDATION_FAILED'), { fields });
  }
}
