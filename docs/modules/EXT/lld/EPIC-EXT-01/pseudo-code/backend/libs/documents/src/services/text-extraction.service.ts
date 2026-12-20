/**
 * @file    text-extraction.service.ts
 * @module  EPIC-EXT-01 Text and layout extraction from native PDFs
 *
 * @description
 * The business rules of the text route. In plain words: a caller asks for the text of one of its documents; the platform checks the document is usable, reads the text the first time (a stand-in for the extraction step of the pipeline) and keeps it, and gives every page with its text blocks, their places and the unit and origin of those places.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-EXT-01-content-and-layout-extraction-v0.1.md
 * @lld-file      docs/modules/EXT/lld/EPIC-EXT-01/LLD-EPIC-EXT-01-content-and-layout-extraction-v0.1.md
 * @pseudo-source docs/modules/EXT/lld/EPIC-EXT-01/pseudo-code/backend/libs/documents/src/services/text-extraction.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-EXT01-001
 * @ac       AC-EXT-01, AC-EXT-02, AC-EXT-03, AC-EXT-04, AC-EXT-05, AC-SEC-EXT-01, AC-SEC-EXT-02, AC-SEC-EXT-03, AC-SEC-EXT-04
 * @contract API-CNT-01
 * @subtask  ST-EXT01-001-BE-02
 */


import type { FieldRule, RequestValidator } from '@pdf/security';
import type { AuditPort, Caller } from '@pdf/tenancy';
import type { DocumentStoragePort, TenantStatusPort } from '../document-ports';
import { CONTENT_RULES, NOISE_QUERY } from '../extraction/content-rules';
import { ContentUnreadable, POSITION_ORIGIN, POSITION_UNIT } from '../extraction/content-model';
import type { ContentExtractorPort, ExtractedContentRow } from '../extraction/content-model';
import { unusable } from '../operations/merge-split-rules';
import type { SingleFileUploadRepository } from '../repositories/single-file-upload';
import { FontStyleSignalsRules } from './font-style-signals.rules';
import { HeaderFooterNoiseRemovalRules } from './header-footer-noise-removal.rules';
import type { RemovedItem } from './header-footer-noise-removal.rules';
import type { CuedPage } from './font-style-signals.rules';
import type { TextExtractionRepository } from '../repositories/text-extraction';

const ROLES = new Set(['A1', 'A2', 'A4', 'A5', 'A6']);
const CLOSED = new Set(['deleting', 'removed']);
export interface TextView { documentId: string; version: number; engine: string; unit: string; origin: string; pageCount: number; extractedAt: Date; noiseRemoval: boolean; pages: CuedPage[]; removed: RemovedItem[] }

/**
 * TextExtractionService
 * Holds the business rules of the story.
 * In plain words: the text of a native PDF with the place of each block, in reading order, read once per version and kept; the engine can be replaced without a change in the answer.
 *
 * @rtm      epic EPIC-EXT-01; stories US-EXT01-001; contracts API-CNT-01
 * @story    US-EXT01-001
 * @contract API-CNT-01
 * @ac       AC-EXT-01, AC-EXT-02, AC-EXT-03, AC-EXT-04, AC-EXT-05, AC-SEC-EXT-01, AC-SEC-EXT-02, AC-SEC-EXT-03, AC-SEC-EXT-04
 * @owasp   A01 AC-SEC-EXT-01
 * @owasp   A03 AC-SEC-EXT-02
 * @owasp   A04 AC-SEC-EXT-03
 * @owasp   A09 AC-SEC-EXT-04
 */
export class TextExtractionService {
  private readonly fonts = new FontStyleSignalsRules();
  private readonly noise = new HeaderFooterNoiseRemovalRules();

  constructor(
    private readonly content: TextExtractionRepository,
    private readonly documents: Pick<SingleFileUploadRepository, 'find'>,
    private readonly storage: Pick<DocumentStoragePort, 'read'>,
    private readonly extractor: ContentExtractorPort,
    private readonly tenants: TenantStatusPort,
    private readonly validator: RequestValidator,
    private readonly audit: AuditPort,
  ) {}

  /** @contract API-CNT-01 @ac AC-EXT-01, AC-EXT-02, AC-EXT-03, AC-EXT-04, AC-EXT-05 */
  async getContentText(caller: Caller, params: unknown, query: unknown): Promise<TextView> {
    const row = await this.read(caller, params, query, NOISE_QUERY);
    return this.view(row, (query as Record<string, string> | undefined)?.remove_noise !== 'false');
  }

  /** The content kept for the current version of the document, read now when none is kept yet. Shared by the routes of this module. */
  async read(caller: Caller, params: unknown, query: unknown, extra: Readonly<Record<string, FieldRule>> = {}): Promise<ExtractedContentRow> {
    if (!ROLES.has(caller.role)) throw await this.refused(caller, 'FORBIDDEN');
    if (CLOSED.has((await this.tenants.statusOf(caller.tenantId)) ?? 'removed')) throw await this.refused(caller, 'TRANSITION_REFUSED');
    const p = await this.checked(caller, () => { this.validator.validate({ ...CONTENT_RULES.query, ...extra }, query ?? {}); return this.validator.validate(CONTENT_RULES.path, params) as { document_id: string }; });
    const doc = await this.documents.find(caller.tenantId, p.document_id);
    if (!doc) throw await this.refused(caller, 'NOT_FOUND');
    const why = unusable(doc.status);
    if (why) throw await this.refused(caller, 'VALIDATION_FAILED', [{ field: 'document_id', problem: why }]);
    const kept = await this.content.find(caller.tenantId, doc.id, doc.version);
    if (kept && kept.engine === this.extractor.engine) return kept;
    const bytes = await this.storage.read(caller.tenantId, doc.repairedStorageKey ?? doc.storageKey);
    let read;
    try { read = await this.extractor.extract(bytes); } catch (e) {
      if (e instanceof ContentUnreadable) throw await this.refused(caller, 'CONTENT_UNREADABLE', [{ field: 'document_id', problem: e.reason }]);
      throw e;
    }
    const row = await (kept ? this.content.replace.bind(this.content) : this.content.save.bind(this.content))({ tenantId: caller.tenantId, documentId: doc.id, version: doc.version, engine: read.engine, pageCount: read.pages.length, pages: read.pages, extras: read.extras ?? {} });
    await this.audit.write({ actorId: caller.userId, action: 'document.content_extracted', tenantId: caller.tenantId, result: 'success', targetId: doc.id, detail: { version: doc.version, pages: read.pages.length, engine: read.engine, reread: !!kept } });
    return row;
  }

  private view(r: ExtractedContentRow, remove: boolean): TextView {
    const cued = this.noise.apply(r.pages.map((p) => this.fonts.withCues(p)), remove);
    return { documentId: r.documentId, version: r.version, engine: r.engine, unit: POSITION_UNIT, origin: POSITION_ORIGIN, pageCount: r.pageCount, extractedAt: r.extractedAt, noiseRemoval: remove, pages: cued.pages.map((p) => this.fonts.withCues(p)), removed: cued.removed };
  }

  private async checked<T>(caller: Caller, check: () => T): Promise<T> {
    try { return check(); } catch (e) {
      if ((e as Error).message === 'VALIDATION_FAILED') throw await this.refused(caller, 'VALIDATION_FAILED', (e as { fields?: { field: string; problem: string }[] }).fields);
      throw e;
    }
  }

  private async refused(caller: Caller, code: string, fields?: { field: string; problem: string }[]): Promise<Error> {
    await this.audit.write({ actorId: caller.userId, action: 'document.refused', tenantId: caller.tenantId, result: 'refused', detail: { code, operation: 'content' } });
    return fields ? Object.assign(new Error(code), { fields }) : new Error(code);
  }
}
