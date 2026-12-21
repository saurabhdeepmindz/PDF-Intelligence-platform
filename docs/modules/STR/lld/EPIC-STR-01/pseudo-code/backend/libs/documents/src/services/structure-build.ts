/**
 * @file    structure-build.ts
 * @module  EPIC-STR-01 AI document structuring
 *
 * @description
 * The build of one structure. In plain words: the one place where a layout becomes a checked structure with its review: headings (rules first, the model within the limit, in chunks), the part of the last build outside a re-run range kept, content under the headings, numbering, the checks and the flags.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-STR-01-ai-document-structuring-v0.1.md
 * @lld-file      docs/modules/STR/lld/EPIC-STR-01/LLD-EPIC-STR-01-ai-document-structuring-v0.1.md
 * @pseudo-source docs/modules/STR/lld/EPIC-STR-01/pseudo-code/backend/libs/documents/src/services/structure-build.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-STR01-009
 * @ac       AC-STR-33, AC-STR-34, AC-STR-35, AC-STR-36
 * @contract API-CNT-07
 * @subtask  ST-STR01-009-BE-01
 */


import { buildCanonical } from '../structuring/canonical-output';
import type { CanonicalDocument } from '../structuring/canonical-output';
import type { ChunkSettings } from '../structuring/chunking';
import { applyLessons } from '../structuring/learning';
import type { Influence, Lesson } from '../structuring/learning';
import { numberingOf } from '../structuring/numbering';
import { validated } from '../structuring/output-validation';
import type { Validation } from '../structuring/output-validation';
import { combine } from '../structuring/regeneration';
import type { Range } from '../structuring/regeneration';
import { reviewOf } from '../structuring/review-flags';
import type { Review } from '../structuring/review-flags';
import { associate } from '../structuring/section-association';
import { applyProfile } from '../structuring/type-profile';
import type { TypeProfile } from '../structuring/type-profile';
import type { LargeDocumentService } from './large-document.service';
import type { LayoutView } from './layout-analysis.service';

export interface BuildInput { large: Pick<LargeDocumentService, 'fromLayout'>; aiLimit: number; chunks: ChunkSettings; flagBelowPercent: number; attempts: number; previous?: CanonicalDocument | null; range?: Range | null; /** The document type profile of the tenant to use, if one was chosen. */ typeProfile?: TypeProfile | null; /** What the tenant's reviewers taught, when learning is on. */ lessons?: readonly Lesson[] }
export interface Built { document: CanonicalDocument; validation: Validation; review: Review }

/** A layout becomes a checked structure. The later attempts use the rules alone (no model), so a faulty model answer cannot repeat itself. */
export async function buildStructure(l: LayoutView, i: BuildInput): Promise<Built> {
  const flagBelow = (i.typeProfile?.definition.flagBelowPercent ?? i.flagBelowPercent) / 100;   // a profile may set its own score
  let learned: Influence[] = [];
  const { document, validation } = await validated(async (attempt) => {
    const big = await i.large.fromLayout(l, attempt === 1 ? i.aiLimit : 0, i.chunks);
    const ruled = i.typeProfile ? applyProfile(l.pages, big.found, i.typeProfile) : big.found;
    const taught = applyLessons(l.pages, ruled, i.lessons ?? [], i.typeProfile?.docType ?? null);
    learned = taught.influences;
    const found = combine(i.previous ?? null, taught.found, i.range ?? null);
    return buildCanonical({ documentId: l.documentId, version: l.version, pageCount: l.pageCount, fallbackTitle: l.properties?.title ?? null, found, association: associate(l.pages, found, flagBelow), numbering: numberingOf(found.headings), ai: big.ai, chunks: big.chunks, flagBelow, typeProfile: i.typeProfile ? { code: i.typeProfile.code, version: i.typeProfile.version, docType: i.typeProfile.docType } : null, learned });
  }, l.pages, i.attempts);
  return { document, validation, review: reviewOf(document, validation, flagBelow) };
}
