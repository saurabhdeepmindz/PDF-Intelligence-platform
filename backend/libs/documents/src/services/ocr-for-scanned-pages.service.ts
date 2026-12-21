/**
 * @file    ocr-for-scanned-pages.service.ts
 * @module  EPIC-OCR-01 OCR processing and the engines and storage settings
 *
 * @description
 * The business rules of the text-recognition route. In plain words: a caller asks for the recognised text of one of its documents; the platform reads the pages that are only pictures with the engine, keeps the words with their place and confidence per page, says for every page how it was handled and by which engine and settings, and reports a page it cannot read with a reason without stopping the other pages. Pages that already have text are not recognised.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-OCR-01-ocr-and-engines-v0.1.md
 * @lld-file      docs/modules/OCR/lld/EPIC-OCR-01/LLD-EPIC-OCR-01-ocr-and-engines-v0.1.md
 * @pseudo-source docs/modules/OCR/lld/EPIC-OCR-01/pseudo-code/backend/libs/documents/src/services/ocr-for-scanned-pages.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-OCR01-002
 * @ac       AC-OCR-01, AC-OCR-02, AC-OCR-03, AC-OCR-04, AC-OCR-05, AC-SEC-OCR-01, AC-SEC-OCR-02, AC-SEC-OCR-03, AC-SEC-OCR-04
 * @contract API-CNT-08
 * @subtask  ST-OCR01-002-BE-02
 */


import type { AuditPort, Caller } from '@pdf/tenancy';
import type { DocumentStoragePort } from '../document-ports';
import type { BoundingBox, PageContent } from '../extraction/content-model';
import { HANDWRITING_QUERY, isPrinted, wantsHandwriting } from '../ocr/handwriting';
import type { HandwritingEnginePort } from '../ocr/handwriting';
import { ENGINE_QUERY } from '../ocr/engine-rules';
import { DEFAULT_FLAG_BELOW, FLAG_QUERY, reviewOf, thresholdOf } from '../ocr/low-confidence';
import type { Review } from '../ocr/low-confidence';
import type { OcrEngineChooser, OcrEnginePort, OcrPage, OcrResultRow, OcrSettings, OcrWord, Signature } from '../ocr/ocr-model';
import { CLEANUP_QUERY, cleanup, mapWords, profileOf } from '../ocr/image-cleanup';
import { LANGUAGE_QUERY, languageOfWord, languagesOf } from '../ocr/language-packs';
import type { Step } from '../ocr/image-cleanup';
import { ROUTING_QUERY, routeOf, routingOf } from '../ocr/routing-rules';
import type { Routing } from '../ocr/routing-rules';
import { scanPages } from '../ocr/scan-images';
import type { ScanPage } from '../ocr/scan-images';
import type { SingleFileUploadRepository } from '../repositories/single-file-upload';
import type { OcrResultsRepository } from '../repositories/ocr-results';
import type { TextExtractionService } from './text-extraction.service';

const round = (n: number): number => Math.round(n * 100) / 100;
const MAX_WORDS_PER_PAGE = 20000;
/** The database keeps the keys of a JSON object in its own order, so settings are compared by key and not by position. */
const sameSettings = (a: OcrSettings, b: OcrSettings): boolean => Object.keys(a).length === Object.keys(b).length && Object.keys(b).every((k) => a[k] === b[k]);
/** What the tenant has chosen for recognition: the languages of its documents. */
export interface OcrTenantSettingsPort { of(tenantId: string): Promise<{ languages: readonly string[]; flagBelow?: number }> }
export interface OcrView { documentId: string; version: number; engine: string; settings: OcrResultRow['settings']; routing: { mode: string; forcedPages: string }; pageCount: number; recognisedAt: Date; pages: OcrPage[]; review: Review }

/**
 * OcrForScannedPagesService
 * Holds the business rules of the story.
 * In plain words: every page that is only a picture is turned into words with their place and a confidence; the page number, engine and settings are kept with the words.
 *
 * @rtm      epic EPIC-OCR-01; stories US-OCR01-002; contracts API-CNT-08
 * @story    US-OCR01-002
 * @contract API-CNT-08
 * @ac       AC-OCR-01, AC-OCR-02, AC-OCR-03, AC-OCR-04, AC-OCR-05, AC-OCR-06, AC-OCR-07, AC-OCR-08, AC-OCR-09
 * @owasp   A01 AC-SEC-OCR-01
 * @owasp   A03 AC-SEC-OCR-02
 * @owasp   A04 AC-SEC-OCR-03
 * @owasp   A09 AC-SEC-OCR-04
 */
export class OcrForScannedPagesService {
  constructor(
    private readonly text: Pick<TextExtractionService, 'read'>,
    private readonly results: OcrResultsRepository,
    private readonly documents: Pick<SingleFileUploadRepository, 'find'>,
    private readonly storage: Pick<DocumentStoragePort, 'read'>,
    private readonly fallback: OcrEnginePort,
    private readonly tenantSettings: OcrTenantSettingsPort,
    private readonly audit: AuditPort,
    private readonly hand?: HandwritingEnginePort,
    private readonly chooser?: OcrEngineChooser,
  ) {}

  /** @contract API-CNT-08 @ac AC-OCR-01, AC-OCR-02, AC-OCR-03, AC-OCR-04, AC-OCR-05 */
  async getContentOcr(caller: Caller, params: unknown, query: unknown): Promise<OcrView> {
    const content = await this.text.read(caller, params, query, { ...ROUTING_QUERY, ...CLEANUP_QUERY, ...LANGUAGE_QUERY, ...HANDWRITING_QUERY, ...ENGINE_QUERY, ...FLAG_QUERY });   // access, tenant, validation and a readable file are checked here
    let routing: Routing;
    try { routing = routingOf(query, content.pageCount); } catch (e) {
      await this.audit.write({ actorId: caller.userId, action: 'document.refused', tenantId: caller.tenantId, result: 'refused', detail: { code: 'VALIDATION_FAILED', operation: 'ocr' } });
      throw Object.assign(new Error('VALIDATION_FAILED'), { fields: [{ field: 'pages', problem: (e as Error).message }] });
    }
    const steps = profileOf(query);
    let engine: OcrEnginePort;
    try { engine = await this.pick(caller.tenantId, (query as { engine?: string } | undefined)?.engine); } catch (e) {
      await this.audit.write({ actorId: caller.userId, action: 'document.refused', tenantId: caller.tenantId, result: 'refused', detail: { code: 'VALIDATION_FAILED', operation: 'ocr' } });
      throw Object.assign(new Error('VALIDATION_FAILED'), { fields: [{ field: 'engine', problem: (e as Error).message }] });
    }
    const tenant = await this.tenantSettings.of(caller.tenantId);
    const threshold = thresholdOf(query, tenant.flagBelow ?? DEFAULT_FLAG_BELOW);
    let languages: string[];
    try { languages = languagesOf(query, tenant.languages, engine.languages); } catch (e) {
      await this.audit.write({ actorId: caller.userId, action: 'document.refused', tenantId: caller.tenantId, result: 'refused', detail: { code: 'VALIDATION_FAILED', operation: 'ocr' } });
      throw Object.assign(new Error('VALIDATION_FAILED'), { fields: [{ field: 'languages', problem: (e as Error).message }] });
    }
    const handwriting = wantsHandwriting(query);
    if (handwriting && !this.hand) {
      await this.audit.write({ actorId: caller.userId, action: 'document.refused', tenantId: caller.tenantId, result: 'refused', detail: { code: 'VALIDATION_FAILED', operation: 'ocr' } });
      throw Object.assign(new Error('VALIDATION_FAILED'), { fields: [{ field: 'handwriting', problem: 'no handwriting engine is active' }] });
    }
    const settings: OcrSettings = { ...engine.settings, routing: routing.mode, forced_pages: routing.spec, cleanup: steps.length ? steps.join(',') : 'none', languages: languages.join(','), handwriting: handwriting ? (this.hand as HandwritingEnginePort).id : 'off' };
    const kept = await this.results.find(caller.tenantId, content.documentId, content.version);
    if (kept && kept.engine === engine.id && sameSettings(kept.settings, settings)) return this.view(kept, threshold);
    if (kept?.corrections.length) {   // a new reading would throw away the work of the reviewers
      await this.audit.write({ actorId: caller.userId, action: 'document.refused', tenantId: caller.tenantId, result: 'refused', targetId: content.documentId, detail: { code: 'OCR_CORRECTED', operation: 'ocr' } });
      throw new Error('OCR_CORRECTED');
    }
    const doc = await this.documents.find(caller.tenantId, content.documentId);
    if (!doc) throw new Error('NOT_FOUND');
    const scans = scanPages(await this.storage.read(caller.tenantId, doc.repairedStorageKey ?? doc.storageKey));
    const pages: OcrPage[] = [];
    for (const p of content.pages) pages.push(await this.page(engine, p, scans[p.page - 1], routing, settings, steps, languages, handwriting));
    const row = await this.results.store({ tenantId: caller.tenantId, documentId: content.documentId, version: content.version, engine: engine.id, settings, pageCount: pages.length, pages });
    await this.audit.write({ actorId: caller.userId, action: 'document.ocr_recognised', tenantId: caller.tenantId, result: 'success', targetId: content.documentId, detail: { version: content.version, pages: pages.length, recognised: pages.filter((p) => p.status === 'recognised').length, unreadable: pages.filter((p) => p.status === 'unreadable').length, engine: engine.id, reread: !!kept } });
    return this.view(row, threshold);
  }

  /** The result kept for the current version of a document, for review; the access and tenant checks are those of the route. */
  async keptResult(caller: Caller, params: unknown): Promise<OcrResultRow> {
    const content = await this.text.read(caller, params, {}, {});
    const kept = await this.results.find(caller.tenantId, content.documentId, content.version);
    if (!kept) throw Object.assign(new Error('VALIDATION_FAILED'), { fields: [{ field: 'document_id', problem: 'has not been recognised yet; read it first' }] });
    return kept;
  }

  /** The engine of the request: chosen by the engine routes' rules when they are wired, else the one built in. */
  private async pick(tenantId: string, requested?: string): Promise<OcrEnginePort> {
    if (this.chooser) return this.chooser.choose(tenantId, requested);
    if (requested && requested !== 'default' && requested !== this.fallback.id) throw new Error(`the engine ${requested} is not an engine of the platform; available: ${this.fallback.id}`);
    return this.fallback;
  }

  private view(r: OcrResultRow, threshold: number): OcrView {
    const { pages, review } = reviewOf(r.pages, r.corrections, threshold);
    return { documentId: r.documentId, version: r.version, engine: r.engine, settings: r.settings, routing: { mode: String(r.settings.routing ?? 'auto'), forcedPages: String(r.settings.forced_pages ?? 'none') }, pageCount: r.pageCount, recognisedAt: r.recognisedAt, pages, review };
  }

  private async page(engine: OcrEnginePort, text: PageContent, scan: ScanPage | undefined, routing: Routing, settings: OcrSettings, steps: Step[], languages: string[], handwriting: boolean): Promise<OcrPage> {
    const base = { page: text.page, width: text.width, height: text.height, engine: engine.id, settings, meanConfidence: null, words: [] as OcrWord[], source: null as OcrPage['source'], cleanup: [] as string[], languages: [] as string[] };
    const route = routeOf(text, scan, routing);
    if (route.do === 'skip') return { ...base, status: 'skipped', reason: route.reason, source: text.blocks.length ? 'file' : null };
    if (route.do === 'keep_text') return { ...base, status: 'text_layer', reason: route.reason, source: 'file' };
    if (!scan?.image && !scan?.problem) return text.blocks.length ? { ...base, status: 'text_layer', reason: 'the page has no picture to recognise; its own text is kept', source: 'file' } : { ...base, status: 'blank', reason: 'the page has no text and no picture' };
    if (scan.problem || !scan.image) return { ...base, status: 'unreadable', reason: scan.problem ?? 'the picture cannot be opened' };
    try {
      const sx = text.width / scan.image.width, sy = text.height / scan.image.height;
      const cleaned = await cleanup(scan.image, steps, engine, languages);   // works on a copy; the picture of the file is not changed
      const scale = (b: BoundingBox): BoundingBox => { const o = cleaned.back(b); return { x: round(o.x * sx), y: round(o.y * sy), width: round(o.width * sx), height: round(o.height * sy) }; };
      let found = await engine.recognise(cleaned.image, languages);
      let handwritten: OcrWord[] = [];
      let signatures: Signature[] | undefined;
      if (handwriting && this.hand) {   // what is not sure print is looked at again as handwriting
        found = found.filter(isPrinted);
        const h = await this.hand.read(cleaned.image, found, languages);
        handwritten = h.words.map((w) => ({ ...w, kind: 'handwritten' as const }));
        signatures = h.signatures.map((s) => ({ bbox: scale(s.bbox) }));
      }
      const words = [...found.map((w) => ({ ...w, kind: 'printed' as const })), ...handwritten].slice(0, MAX_WORDS_PER_PAGE).map((w) => ({ text: w.text, confidence: w.confidence, kind: w.kind, language: w.language ?? languageOfWord(w.text, languages), bbox: scale(w.bbox) }));
      if (!words.length && !signatures?.length) return { ...base, status: 'blank', reason: 'no text was found on the picture', ...(signatures ? { signatures } : {}) };
      return { ...base, status: 'recognised', reason: null, source: 'recognition', cleanup: cleaned.applied, languages: [...new Set(words.map((w) => w.language).filter((l): l is string => !!l))], words, meanConfidence: words.length ? round(words.reduce((a, w) => a + w.confidence, 0) / words.length) : null, ...(signatures ? { signatures } : {}) };
    } catch {
      return { ...base, status: 'unreadable', reason: 'the engine could not read the picture of this page' };
    }
  }
}
