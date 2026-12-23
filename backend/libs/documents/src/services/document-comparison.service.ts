/**
 * @file    document-comparison.service.ts
 * @module  EPIC-CMP-01 Document comparison and change detection
 *
 * @description
 * Compares two versions of a document. In plain words: reads the text of the two versions of the caller's own document, lists what was added, deleted or changed with the page and the place of each, keeps the result and gives it back by its identifier.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 * @lld           LLD-EPIC-CMP-01-document-comparison-v0.1.md
 * @lld-file      docs/modules/CMP/lld/EPIC-CMP-01/LLD-EPIC-CMP-01-document-comparison-v0.1.md
 * @pseudo-source docs/modules/CMP/lld/EPIC-CMP-01/pseudo-code/backend/libs/documents/src/services/document-comparison.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-CMP01-001
 * @ac       AC-CMP-01, AC-CMP-02, AC-CMP-03, AC-CMP-04, AC-CMP-05, AC-SEC-CMP-01, AC-SEC-CMP-02, AC-SEC-CMP-04
 * @contract API-DOC-32, API-DOC-33
 * @subtask  ST-CMP01-001-BE-02
 */


import { createHash } from 'node:crypto';
import type { AuditPort, Caller } from '@pdf/tenancy';
import { compareUnits } from '../compare/compare-units';
import { comparisonRequest } from '../compare/comparison-request';
import { carryForward } from '../compare/carry-forward';
import { summarised } from '../compare/change-summary';
import { visualOf } from '../compare/visual';
import type { PageSize } from '../compare/visual';
import { matchSections } from '../compare/match-sections';
import type { ChangeSummaryModelPort } from '../compare/summary-model';
import { MAX_SECTIONS, structureOf } from '../compare/structure';
import type { Structure } from '../compare/structure';
import type { DocumentStoragePort } from '../document-ports';
import { ContentUnreadable } from '../extraction/content-model';
import type { ContentExtractorPort } from '../extraction/content-model';
import { layoutOf } from '../extraction/layout-analysis.policy';
import type { ComparisonRow, ComparisonsRepository } from '../repositories/document-comparisons';
import type { DocumentRow } from '../repositories/single-file-upload';
import type { VersionManagementRepository } from '../repositories/version-management';
import { detectHeadings } from '../structuring/heading-hierarchy';
import { FontStyleSignalsRules } from './font-style-signals.rules';
import { refusing } from './content-refusal';

export const MAX_UNITS = 2000;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const ROLES = new Set(['A1', 'A2', 'A4', 'A5', 'A6']);
const digest = (t: string): string => createHash('sha256').update(t).digest('hex').slice(0, 16);

/**
 * DocumentComparisonService
 * Holds the business rules of the story.
 * In plain words: compares two versions of a document of the caller's own tenant and only that tenant, and never gives back the text of another tenant.
 *
 * @rtm      epic EPIC-CMP-01; stories US-CMP01-001; contracts API-DOC-32, API-DOC-33
 * @story    US-CMP01-001
 * @contract API-DOC-32, API-DOC-33
 * @ac       AC-CMP-01, AC-CMP-02, AC-CMP-03, AC-CMP-04, AC-CMP-05
 * @owasp   A01 AC-SEC-CMP-01
 * @owasp   A03 AC-SEC-CMP-02
 * @owasp   A09 AC-SEC-CMP-04
 */
export class DocumentComparisonService {
  private readonly fonts = new FontStyleSignalsRules();

  constructor(
    private readonly documents: { find(tenantId: string, id: string): Promise<DocumentRow | undefined> },
    private readonly versions: Pick<VersionManagementRepository, 'find'>,
    private readonly storage: Pick<DocumentStoragePort, 'read'>,
    private readonly extractor: ContentExtractorPort,
    private readonly comparisons: ComparisonsRepository,
    private readonly audit: AuditPort,
    private readonly summaryModel?: ChangeSummaryModelPort,
  ) {}

  /** @contract API-DOC-32 @ac AC-CMP-01, AC-CMP-02, AC-CMP-03, AC-CMP-04, AC-CMP-05 */
  async compareDocumentVersions(caller: Caller, params: unknown, input: unknown): Promise<ComparisonRow> {
    const doc = await this.own(caller, params);
    return refusing(this.audit, caller, async () => {
      const q = comparisonRequest(input);
      if (Array.isArray(q)) throw Object.assign(new Error('VALIDATION_FAILED'), { fields: q });
      const [from, to] = await Promise.all([this.unitsOfVersion(caller, doc, q.fromVersion, 'from_version'), this.unitsOfVersion(caller, doc, q.toVersion, 'to_version')]);
      const done = compareUnits(from.structure.units, to.structure.units, q.options);
      const count = (k: string): number => done.changes.filter((c) => c.kind === k).length;
      // the sections are matched by their content when at least one version has headings; a version with none is one whole section
      const sections = from.structure.structured || to.structure.structured ? matchSections(from.structure.sections, to.structure.sections, q.options) : [];
      const sc = (s: string): number => sections.filter((p) => p.status === s).length;
      const stats = {
        added: count('added'), deleted: count('deleted'), changed: count('changed'), unchanged: done.unchanged, identical: done.changes.length === 0, pagesFrom: from.pages, pagesTo: to.pages,
        structured: { from: from.structure.structured, to: to.structure.structured },
        sections: { added: sc('added'), removed: sc('removed'), changed: sc('changed'), unchanged: sc('unchanged'), moved: sections.filter((p) => p.moved).length, renumbered: sections.filter((p) => p.renumbered).length, needsReview: sections.filter((p) => p.needsReview).length },
      };
      const row = await this.comparisons.save({ tenantId: caller.tenantId, documentId: doc.id, fromVersion: q.fromVersion, toVersion: q.toVersion, options: q.options, stats, changes: done.changes, sections, visual: q.visual ? visualOf(done.changes, from.sizes, to.sizes, q.fromVersion === doc.version, q.toVersion === doc.version) : null, carried: carryForward(q.feedback, sections, q.fromVersion, q.toVersion), summary: q.summary ? await summarised(this.summaryModel, done.changes, sections, q.language, new Date()) : null, createdBy: caller.userId });
      await this.audit.write({ actorId: caller.userId, action: 'document.compared', tenantId: caller.tenantId, result: 'success', targetId: doc.id, detail: { comparison_id: row.id, from_version: q.fromVersion, to_version: q.toVersion, added: stats.added, deleted: stats.deleted, changed: stats.changed, sections_added: stats.sections.added, sections_removed: stats.sections.removed, sections_moved: stats.sections.moved, feedback_carried: row.carried.filter((c) => c.status === 'carried').length, feedback_open: row.carried.filter((c) => c.status === 'needs_decision').length, digest: digest(JSON.stringify(done.changes.map((c) => [c.kind, c.from?.ref, c.to?.ref]))) } });
      return row;
    });
  }

  /** @contract API-DOC-33 @ac AC-CMP-01, AC-CMP-04 */
  async getComparison(caller: Caller, params: unknown): Promise<ComparisonRow> {
    const doc = await this.own(caller, params);
    return refusing(this.audit, caller, async () => {
      const id = (params as Record<string, unknown>).comparison_id;
      const row = typeof id === 'string' && UUID.test(id) ? await this.comparisons.find(caller.tenantId, doc.id, id.toLowerCase()) : undefined;
      if (!row) throw new Error('NOT_FOUND');
      return row;
    });
  }

  /** The document of the path when it is the caller's own; any other value is not found (and recorded as refused). */
  private async own(caller: Caller, params: unknown): Promise<DocumentRow> {
    if (!ROLES.has(caller.role)) throw new Error('FORBIDDEN');
    return refusing(this.audit, caller, async () => {
      const id = (params as Record<string, unknown> | undefined)?.document_id;
      const doc = typeof id === 'string' && UUID.test(id) ? await this.documents.find(caller.tenantId, id.toLowerCase()) : undefined;
      if (!doc || doc.tenantId !== caller.tenantId) throw new Error('NOT_FOUND');
      return doc;
    });
  }

  /** The blocks of one version: the current one from the document, an earlier one from its own stored file. A version that is not there is not found. */
  private async unitsOfVersion(caller: Caller, doc: DocumentRow, version: number, field: string): Promise<{ structure: Structure; pages: number; sizes: PageSize[] }> {
    const key = version === doc.version ? (doc.repairedStorageKey ?? doc.storageKey) : await this.versions.find(caller.tenantId, doc.id, version).then((v) => (v ? (v.repairedStorageKey ?? v.storageKey) : undefined));
    if (!key) throw Object.assign(new Error('VALIDATION_FAILED'), { fields: [{ field, problem: `version ${version} is not a version of this document` }] });
    let read;
    try { read = await this.extractor.extract(await this.storage.read(caller.tenantId, key)); } catch (e) {
      if (e instanceof ContentUnreadable) throw Object.assign(new Error('VALIDATION_FAILED'), { fields: [{ field, problem: e.reason }] });
      throw e;
    }
    const laid = layoutOf(read.pages.map((p) => this.fonts.withCues(p)));
    const structure = structureOf(laid, detectHeadings(laid, read.extras?.outline));
    if (structure.sections.length > MAX_SECTIONS) throw Object.assign(new Error('VALIDATION_FAILED'), { fields: [{ field, problem: `the version has more than ${MAX_SECTIONS} sections, which is the most that can be compared at once` }] });
    if (structure.units.length > MAX_UNITS) throw Object.assign(new Error('VALIDATION_FAILED'), { fields: [{ field, problem: `the version has more than ${MAX_UNITS} blocks of text, which is the most that can be compared at once` }] });
    return { structure, pages: read.pages.length, sizes: read.pages.map((p) => ({ width: p.width, height: p.height })) };
  }
}
