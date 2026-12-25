/**
 * @file    redaction.service.ts
 * @module  EPIC-RDX-01 Redaction, signatures and compliance
 *
 * @description
 * The business rules of the redaction. In plain words: a person adds finds, approves or rejects them, and applies a proposal: the approved finds (and the proposed ones when the tenant requires no review) are taken out and the document gets a new version without them; the first version stays; the audit trail records who did what with numbers only.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-25
 *
 * @lld           LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @lld-file      docs/modules/RDX/lld/EPIC-RDX-01/LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @pseudo-source docs/modules/RDX/lld/EPIC-RDX-01/pseudo-code/backend/libs/documents/src/services/redaction.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RDX01-002
 * @ac       AC-RDX-06, AC-RDX-07, AC-RDX-08, AC-RDX-09, AC-RDX-10, AC-SEC-RDX-01, AC-SEC-RDX-02, AC-SEC-RDX-04
 * @contract API-DOC-44, API-DOC-45, API-DOC-46
 * @subtask  ST-RDX01-002-BE-01
 */


import { randomUUID } from 'crypto';
import type { AuditPort, Caller } from '@pdf/tenancy';
import type { DocumentRow } from '../repositories/single-file-upload';
import type { RedactionItem, RedactionRow, RedactionsRepository } from '../repositories/redactions';
import { chosen, misfits, redactedPdf, textBlocks } from '../redaction/redaction-apply';
import type { TextBlock } from '../redaction/redaction-apply';
import { addItemsRequest, decisionsRequest } from '../redaction/redaction-requests';
import { previewOf, levelOf } from '../redaction/detectors';
import { ConvertProblem } from '../generation/convert/text-model';
import { unusable } from '../operations/merge-split-rules';
import { REDACTION_ROLES } from './pii-sensitive-data-detection.service';
import type { StructureAnswer } from './structured-output.service';
import { refusing } from './content-refusal';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const invalid = (field: string, problem: string): never => { throw Object.assign(new Error('VALIDATION_FAILED'), { fields: [{ field, problem }] }); };

/** Where the new version of a document is made (the version service of the documents). */
export interface VersionPort { addVersion(caller: Caller, documentId: string, file: { name: string; contentType: string; bytes: Buffer }, key: string): Promise<{ version: number }> }

/**
 * RedactionService
 * Holds the business rules of the redaction.
 * In plain words: adds, decides and applies the finds of a proposal of the caller's own tenant. A suggested find is taken out only after a person approves it, unless the tenant requires no review; a rejected find stays. The result is a new version: the earlier versions are kept (the tenant's retention rules decide how long).
 *
 * @rtm      epic EPIC-RDX-01; stories US-RDX01-002; contracts API-DOC-44, API-DOC-45, API-DOC-46
 * @story    US-RDX01-002
 * @contract API-DOC-44, API-DOC-45, API-DOC-46
 * @ac       AC-RDX-06, AC-RDX-07, AC-RDX-08, AC-RDX-09, AC-RDX-10
 * @owasp   A01 AC-SEC-RDX-01
 * @owasp   A03 AC-SEC-RDX-02
 * @owasp   A09 AC-SEC-RDX-04
 */
export class RedactionService {
  constructor(
    private readonly documents: { find(tenantId: string, id: string): Promise<DocumentRow | undefined> },
    private readonly structure: { getContentStructure(caller: Caller, params: unknown, query: unknown): Promise<StructureAnswer> },
    private readonly redactions: RedactionsRepository,
    private readonly versions: VersionPort,
    private readonly review: { required(tenantId: string): Promise<boolean> },
    private readonly audit: AuditPort,
    private readonly now: () => Date = () => new Date(),
  ) {}

  /** @contract API-DOC-44 @ac AC-RDX-06, AC-RDX-07 */
  async addItems(caller: Caller, params: unknown, input: unknown): Promise<RedactionRow> {
    const { doc, row } = await this.open(caller, params);
    return refusing(this.audit, caller, async () => {
      const q = addItemsRequest(input);
      if (q.length && 'problem' in q[0]) throw Object.assign(new Error('VALIDATION_FAILED'), { fields: (q as Array<{ field: string; problem: string }>).map((p) => ({ field: p.field, problem: p.problem })) });
      const places = q as Array<{ blockId: string; start: number; end: number; type: string }>;
      const { blocks } = await this.text(caller, doc, row);
      const bad = misfits(blocks, places);
      if (bad.length) throw Object.assign(new Error('VALIDATION_FAILED'), { fields: bad.slice(0, 50).map((n) => ({ field: `items[${n}]`, problem: 'is not a place in the text of the document' })) });
      const at = this.now();
      const by = new Map(blocks.map((b) => [b.blockId, b]));
      const made: RedactionItem[] = places.map((p) => { const b = by.get(p.blockId) as TextBlock; return { id: randomUUID(), type: p.type, page: b.page, blockId: p.blockId, start: p.start, end: p.end, confidence: 1, level: levelOf(1), needsReview: false, preview: previewOf(b.text.slice(p.start, p.end)), decision: 'approved', source: 'person', decidedBy: caller.userId, decidedAt: at }; });
      const saved = await this.redactions.addItems(caller.tenantId, doc.id, row.id, made);
      if (!saved) throw new Error('REDACTION_APPLIED');
      await this.audit.write({ actorId: caller.userId, action: 'redaction.items_added', tenantId: caller.tenantId, result: 'success', targetId: doc.id, detail: { redaction_id: row.id, items: made.length } });
      return saved;
    });
  }

  /** @contract API-DOC-45 @ac AC-RDX-07, AC-RDX-08, AC-RDX-10 */
  async decide(caller: Caller, params: unknown, input: unknown): Promise<RedactionRow> {
    const { doc, row } = await this.open(caller, params);
    return refusing(this.audit, caller, async () => {
      const q = decisionsRequest(input);
      if (Array.isArray(q)) throw Object.assign(new Error('VALIDATION_FAILED'), { fields: q.map((p) => ({ field: p.field, problem: p.problem })) });
      const known = new Set(row.items.map((i) => i.id));
      const list = 'all' in q ? row.items.map((i) => ({ id: i.id, decision: q.all })) : q.list;
      const unknown = list.map((d, n) => ({ d, n })).filter((x) => !known.has(x.d.id));
      if (unknown.length) throw Object.assign(new Error('VALIDATION_FAILED'), { fields: unknown.slice(0, 50).map((x) => ({ field: `decisions[${x.n}].id`, problem: 'is not a find of this proposal' })) });
      const at = this.now();
      const saved = await this.redactions.decide(caller.tenantId, doc.id, row.id, list.map((d) => ({ ...d, by: caller.userId, at })));
      if (!saved) throw new Error('REDACTION_APPLIED');
      const count = (d: string): number => saved.items.filter((i) => i.decision === d).length;
      await this.audit.write({ actorId: caller.userId, action: 'redaction.decided', tenantId: caller.tenantId, result: 'success', targetId: doc.id, detail: { redaction_id: row.id, changed: list.length, approved: count('approved'), rejected: count('rejected'), undecided: count('proposed') } });
      return saved;
    });
  }

  /** @contract API-DOC-46 @ac AC-RDX-06, AC-RDX-07, AC-RDX-08, AC-RDX-09, AC-RDX-10 */
  async apply(caller: Caller, params: unknown): Promise<RedactionRow> {
    const { doc, row } = await this.open(caller, params);
    return refusing(this.audit, caller, async () => {
      const why = unusable(doc.status);
      if (why) invalid('document_id', why);
      const { apply, kept } = chosen(row.items, await this.review.required(caller.tenantId));
      if (!apply.length) invalid('redaction_id', 'has no find that is approved, so nothing would be taken out');
      const { blocks } = await this.text(caller, doc, row);
      const bad = misfits(blocks, apply);
      if (bad.length) invalid('redaction_id', 'has finds that no longer match the text of the document');
      let file: { bytes: Buffer; pages: number };
      try { file = redactedPdf(blocks, apply); } catch (e) { if (e instanceof ConvertProblem) return invalid('document_id', e.problem); throw e; }
      if (!(await this.redactions.claim(caller.tenantId, doc.id, row.id))) throw new Error('REDACTION_APPLIED');
      try {
        const added = await this.versions.addVersion(caller, doc.id, { name: `redacted-${doc.originalName}`.slice(-200), contentType: 'application/pdf', bytes: file.bytes }, `redaction:${row.id}`);
        const done = await this.redactions.finish(caller.tenantId, doc.id, row.id, { version: added.version, by: caller.userId, at: this.now() });
        if (!done) throw new Error('REDACTION_APPLIED');
        await this.audit.write({ actorId: caller.userId, action: 'redaction.applied', tenantId: caller.tenantId, result: 'success', targetId: doc.id, detail: { redaction_id: row.id, from_version: row.version, to_version: added.version, redacted: apply.length, kept: kept.length, pages: file.pages } });
        return done;
      } catch (e) {
        await this.redactions.release(caller.tenantId, doc.id, row.id);
        throw e;
      }
    });
  }

  /** The text blocks of the version the proposal was made for; a document that changed since is refused. */
  private async text(caller: Caller, doc: DocumentRow, row: RedactionRow): Promise<{ blocks: TextBlock[] }> {
    const built = await this.structure.getContentStructure(caller, { document_id: doc.id }, {});
    if (built.document.document.version !== row.version) throw new Error('DOCUMENT_CHANGED');
    return { blocks: textBlocks(built.document.sections) };
  }

  /** The document and the open proposal of the path, both of the caller's own tenant; anything else is not found (and recorded as refused). */
  private async open(caller: Caller, params: unknown): Promise<{ doc: DocumentRow; row: RedactionRow }> {
    if (!REDACTION_ROLES.has(caller.role)) throw new Error('FORBIDDEN');
    return refusing(this.audit, caller, async () => {
      const p = (params ?? {}) as Record<string, unknown>;
      const doc = typeof p.document_id === 'string' && UUID.test(p.document_id) ? await this.documents.find(caller.tenantId, p.document_id.toLowerCase()) : undefined;
      const row = doc && typeof p.redaction_id === 'string' && UUID.test(p.redaction_id) ? await this.redactions.find(caller.tenantId, doc.id, p.redaction_id.toLowerCase()) : undefined;
      if (!doc || doc.tenantId !== caller.tenantId || !row) throw new Error('NOT_FOUND');
      if (row.status !== 'proposed') throw new Error('REDACTION_APPLIED');
      return { doc, row };
    });
  }
}
