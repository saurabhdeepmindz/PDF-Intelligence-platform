/**
 * @file    structure-regeneration.service.ts
 * @module  EPIC-STR-01 AI document structuring
 *
 * @description
 * The re-generation of the structure of one document. In plain words: a caller asks for the structure to be built again for the whole document, some pages or one section, with another profile or model if wanted; the request is kept as a job, the build is made, the earlier build stays as a numbered version, and who asked, the range and the model are recorded. The parts outside the range stay as they were.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-STR-01-ai-document-structuring-v0.1.md
 * @lld-file      docs/modules/STR/lld/EPIC-STR-01/LLD-EPIC-STR-01-ai-document-structuring-v0.1.md
 * @pseudo-source docs/modules/STR/lld/EPIC-STR-01/pseudo-code/backend/libs/documents/src/services/structure-regeneration.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-STR01-009
 * @ac       AC-STR-33, AC-STR-34, AC-STR-35, AC-STR-36
 * @contract API-CNT-07
 * @subtask  ST-STR01-009-BE-01
 */


import type { RequestValidator } from '@pdf/security';
import type { AuditPort, Caller, IdempotencyPort } from '@pdf/tenancy';
import type { TenantStatusPort } from '../document-ports';
import { unusable } from '../operations/merge-split-rules';
import type { DocumentOperationsRepository } from '../repositories/document-operations';
import type { SingleFileUploadRepository } from '../repositories/single-file-upload';
import type { StructureProfilesRepository } from '../repositories/structure-profiles';
import type { StructureVersionsRepository } from '../repositories/structure-versions';
import { profileOf } from './structure-profiles.service';
import { MAX_ATTEMPTS } from '../structuring/output-validation';
import { WHOLE, pagesOfSection, parsePages } from '../structuring/regeneration';
import type { Range, Scope } from '../structuring/regeneration';
import { checkRegenerate } from '../structuring/regeneration-rules';
import type { StructureModelPort } from '../structuring/hybrid-structure';
import { LargeDocumentService } from './large-document.service';
import type { LayoutAnalysisService } from './layout-analysis.service';
import { OperationSupport } from './operation-support';
import { buildStructure } from './structure-build';
import { DEFAULT_STRUCTURE_SETTINGS } from './structured-output.service';
import type { LessonsPort, StructureSettings } from './structured-output.service';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export interface RegenerateAccepted { jobId: string; state: 'completed' | 'failed'; structureVersion: number | null; scope: Scope; model: string }

/**
 * StructureRegenerationService
 * Holds the business rules of the story.
 * In plain words: builds the structure of a document again, for all of it, some pages or one section.
 *
 * @rtm      epic EPIC-STR-01; stories US-STR01-009; contracts API-CNT-07
 * @story    US-STR01-009
 * @contract API-CNT-07
 * @ac       AC-STR-33, AC-STR-34, AC-STR-35, AC-STR-36
 */
export class StructureRegenerationService {
  private readonly gate: OperationSupport;

  constructor(
    private readonly operations: DocumentOperationsRepository,
    private readonly documents: Pick<SingleFileUploadRepository, 'find'>,
    tenants: TenantStatusPort,
    private readonly validator: RequestValidator,
    audit: AuditPort,
    idempotency: IdempotencyPort,
    private readonly layout: Pick<LayoutAnalysisService, 'getContentLayout'>,
    private readonly versions: StructureVersionsRepository,
    /** The models a caller may choose by name; `rules` is no model at all. */
    private readonly models: Readonly<Record<string, StructureModelPort | null>>,
    private readonly defaultModel: string,
    private readonly settings: StructureSettings = { of: async () => DEFAULT_STRUCTURE_SETTINGS },
    private readonly attempts: number = MAX_ATTEMPTS,
    private readonly typeProfiles: Pick<StructureProfilesRepository, 'latest'> | null = null,
    private readonly lessons: LessonsPort | null = null,
  ) {
    this.gate = new OperationSupport(operations, tenants, audit, idempotency);
  }

  /** @contract API-CNT-07 @ac AC-STR-33, AC-STR-34, AC-STR-35, AC-STR-36 */
  async regenerate(caller: Caller, documentId: string, input: unknown, key?: string): Promise<RegenerateAccepted> {
    await this.gate.allowed(caller, 'structure');
    return this.gate.once(caller, 'structure', key, async () => {
      const doc = UUID.test(documentId) ? await this.documents.find(caller.tenantId, documentId) : undefined;
      if (!doc) throw await this.gate.refused(caller, 'structure', 'NOT_FOUND');
      const ask = await this.gate.checked(caller, 'structure', () => checkRegenerate(this.validator, input));
      const why = unusable(doc.status);
      if (why) throw await this.gate.refused(caller, 'structure', 'VALIDATION_FAILED', [{ field: 'document_id', problem: why }]);
      const layout = await this.layout.getContentLayout(caller, { document_id: doc.id }, {});   // the same checks as the reading routes, and the file is read once
      const last = await this.versions.latest(caller.tenantId, doc.id, layout.version);
      let range: Range | null = null, scope: Scope = WHOLE;
      if (ask.pages !== null) {
        const r = parsePages(ask.pages, layout.pageCount);
        if (typeof r === 'string') throw await this.gate.refused(caller, 'structure', 'VALIDATION_FAILED', [{ field: 'pages', problem: r }]);
        range = r; scope = { kind: 'pages', fromPage: r[0], toPage: r[1], sectionId: null };
      } else if (ask.sectionId !== null) {
        const known = last ? pagesOfSection(last.result.document, ask.sectionId) : undefined;
        if (!known) throw await this.gate.refused(caller, 'structure', 'VALIDATION_FAILED', [{ field: 'section_id', problem: last ? 'the section is not in the last structure' : 'there is no structure to take the section from yet; build the whole document first' }]);
        range = known; scope = { kind: 'section', fromPage: known[0], toPage: known[1], sectionId: ask.sectionId };
      }
      const row = ask.typeProfile !== null && this.typeProfiles ? await this.typeProfiles.latest(caller.tenantId, ask.typeProfile) : undefined;
      if (ask.typeProfile !== null && !row) throw await this.gate.refused(caller, 'structure', 'VALIDATION_FAILED', [{ field: 'type_profile', problem: 'the tenant has no document type profile with this code' }]);
      const typeProfile = row ? profileOf(row) : null;
      const model = ask.model ?? this.defaultModel;
      const job = await this.gate.queue(caller, 'structure', [doc.id], { scope, profile: ask.profile, model, type_profile: typeProfile ? { code: typeProfile.code, version: typeProfile.version } : null }, { type_profile: typeProfile?.code ?? null, type_profile_version: typeProfile?.version ?? null, scope: scope.kind, from_page: scope.fromPage, to_page: scope.toPage, section_id: scope.sectionId, profile: ask.profile, model });
      try {
        const s = await this.settings.of(caller.tenantId);
        const large = new LargeDocumentService(this.layout, this.models[model] ?? null);
        const taught = this.lessons && s.learning !== false ? await this.lessons.forDocType(caller.tenantId, typeProfile?.docType ?? null) : [];
        const built = await buildStructure(layout, { large, ...s, attempts: this.attempts, previous: last?.result.document ?? null, range, typeProfile, lessons: taught });
        const kept = await this.versions.save({ tenantId: caller.tenantId, documentId: doc.id, docVersion: layout.version, scope, profile: ask.profile, model, requestedBy: caller.userId, operationId: job.jobId, result: built });
        await this.operations.settle(caller.tenantId, job.jobId, 'completed');
        return { jobId: job.jobId, state: 'completed' as const, structureVersion: kept.number, scope, model };
      } catch {
        await this.operations.settle(caller.tenantId, job.jobId, 'failed');
        return { jobId: job.jobId, state: 'failed' as const, structureVersion: null, scope, model };
      }
    });
  }
}
