/**
 * @file    structured-output.service.ts
 * @module  EPIC-STR-01 AI document structuring
 *
 * @description
 * The structured output of one document. In plain words: reads the layout of the caller's own document once, finds the headings (rules first, the model only for doubtful ones, in chunks for large documents), puts the content under them, keeps the numbering, and gives the result in the canonical shape as JSON, Markdown or HTML for the schema version asked. The access, tenant and readable-file checks are those of the layout route.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-STR-01-ai-document-structuring-v0.1.md
 * @lld-file      docs/modules/STR/lld/EPIC-STR-01/LLD-EPIC-STR-01-ai-document-structuring-v0.1.md
 * @pseudo-source docs/modules/STR/lld/EPIC-STR-01/pseudo-code/backend/libs/documents/src/services/structured-output.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-STR01-006
 * @ac       AC-STR-21, AC-STR-22, AC-STR-23, AC-STR-24
 * @contract API-CNT-06
 * @subtask  ST-STR01-006-BE-01
 */


import type { FieldRule } from '@pdf/security';
import type { Caller } from '@pdf/tenancy';
import { FORMATS, LATEST_SCHEMA, SCHEMA_VERSIONS, toHtml, toMarkdown } from '../structuring/canonical-output';
import type { CanonicalDocument, Format } from '../structuring/canonical-output';
import { DEFAULT_CHUNKS } from '../structuring/chunking';
import type { ChunkSettings } from '../structuring/chunking';
import { DEFAULT_AI_LIMIT } from './hybrid-structure.service';
import { numberingOf } from '../structuring/numbering';
import { MAX_ATTEMPTS } from '../structuring/output-validation';
import type { Validation } from '../structuring/output-validation';
import { reviewOf } from '../structuring/review-flags';
import type { Review } from '../structuring/review-flags';
import type { Lesson } from '../structuring/learning';
import type { Scope } from '../structuring/regeneration';
import { DOUBTFUL_BELOW } from '../structuring/section-association';
import type { StructureVersionsRepository } from '../repositories/structure-versions';
import { buildStructure } from './structure-build';
import type { LargeDocumentService } from './large-document.service';
import type { LayoutAnalysisService } from './layout-analysis.service';

/** The settings of a tenant that shape the structure: the AI limit per document, the chunks, and the confidence (percent) below which content is flagged. */
export interface StructureSettings { of(tenantId: string): Promise<{ aiLimit: number; chunks: ChunkSettings; flagBelowPercent: number; learning?: boolean }> }
/** What a tenant's reviewers taught, for a kind of document (or none). */
export interface LessonsPort { forDocType(tenantId: string, docType: string | null): Promise<Lesson[]> }
export const DEFAULT_STRUCTURE_SETTINGS = { aiLimit: DEFAULT_AI_LIMIT, chunks: DEFAULT_CHUNKS, flagBelowPercent: Math.round(DOUBTFUL_BELOW * 100) };
export const STRUCTURE_QUERY: Readonly<Record<string, FieldRule>> = {
  format: { type: 'string', min: 1, max: 10, pattern: /^(json|markdown|html)$/, optional: true },
  structure_version: { type: 'string', min: 1, max: 6, pattern: /^[1-9]\d{0,5}$/, optional: true },
  schema_version: { type: 'string', min: 1, max: 10, pattern: new RegExp(`^(${SCHEMA_VERSIONS.map((v) => v.replace('.', '\\.')).join('|')})$`), optional: true },
};
export interface StructureAnswer { format: Format; schemaVersion: string; document: CanonicalDocument; content: string | null; validation: Validation; review: Review; generated: Generated | null }
/** Where a kept structure came from: its number, who asked, the range, the profile and the model. */
export interface Generated { number: number; requestedBy: string; scope: Scope; profile: string | null; model: string; createdAt: Date }

/**
 * StructuredOutputService
 * Holds the business rules of the story.
 * In plain words: gives the structure of a document in the canonical shape.
 *
 * @rtm      epic EPIC-STR-01; stories US-STR01-006; contracts API-CNT-06
 * @story    US-STR01-006
 * @contract API-CNT-06
 * @ac       AC-STR-21, AC-STR-22, AC-STR-23, AC-STR-24
 */
export class StructuredOutputService {
  constructor(
    private readonly layout: Pick<LayoutAnalysisService, 'getContentLayout'>,
    private readonly large: Pick<LargeDocumentService, 'fromLayout'>,
    private readonly settings: StructureSettings = { of: async () => DEFAULT_STRUCTURE_SETTINGS },
    private readonly attempts: number = MAX_ATTEMPTS,
    private readonly versions: Pick<StructureVersionsRepository, 'latest' | 'find'> | null = null,
    private readonly lessons: LessonsPort | null = null,
  ) {}

  /** @contract API-CNT-06 @ac AC-STR-21, AC-STR-22, AC-STR-23, AC-STR-24 */
  async getContentStructure(caller: Caller, params: unknown, query: unknown): Promise<StructureAnswer> {
    const q = (query ?? {}) as { format?: string; schema_version?: string; structure_version?: string };
    const l = await this.layout.getContentLayout(caller, params, q, STRUCTURE_QUERY);   // access, tenant, validation and a readable file are checked here
    const version = q.schema_version ?? LATEST_SCHEMA;
    const format = (FORMATS as readonly string[]).includes(q.format ?? '') ? (q.format as Format) : 'json';
    const kept = this.versions ? (q.structure_version ? await this.versions.find(caller.tenantId, l.documentId, l.version, Number(q.structure_version)) : await this.versions.latest(caller.tenantId, l.documentId, l.version)) : undefined;
    if (q.structure_version && !kept) throw new Error('NOT_FOUND');
    const s = kept ? null : await this.settings.of(caller.tenantId);
    const taught = s && this.lessons && s.learning !== false ? await this.lessons.forDocType(caller.tenantId, null) : [];
    const built = kept ? kept.result : await buildStructure(l, { large: this.large, ...(s as NonNullable<typeof s>), attempts: this.attempts, lessons: taught });
    const generated: Generated | null = kept ? { number: kept.number, requestedBy: kept.requestedBy, scope: kept.scope, profile: kept.profile, model: kept.model, createdAt: kept.createdAt } : null;
    const document = built.document;
    return { format, schemaVersion: version, document, validation: built.validation, review: built.review, generated, content: format === 'markdown' ? toMarkdown(document) : format === 'html' ? toHtml(document) : null };
  }
}
