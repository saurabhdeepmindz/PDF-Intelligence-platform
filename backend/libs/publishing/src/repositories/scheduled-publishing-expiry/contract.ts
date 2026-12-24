/**
 * @file    contract.ts
 * @module  EPIC-PUB-01 Publishing and document viewer (APIs)
 *
 * @description
 * The schedule of a document and the port to keep it. In plain words: when it is to be published, when it is to expire, and who set it.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @lld           LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @lld-file      docs/modules/PUB/lld/EPIC-PUB-01/LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @pseudo-source docs/modules/PUB/lld/EPIC-PUB-01/pseudo-code/backend/libs/publishing/src/repositories/scheduled-publishing-expiry/contract.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-PUB01-008
 * @ac       AC-PUB-31, AC-PUB-32, AC-PUB-33, AC-PUB-34, AC-PUB-35, AC-SEC-PUB-01, AC-SEC-PUB-02, AC-SEC-PUB-04
 * @contract API-REV-13
 * @subtask  ST-PUB01-008-BE-03
 */


import type { PublicationStatus } from '../publish-unpublish';

/** The schedule of a document, kept on its publication record: the moments (exact instants), who set them and when. */
export interface ScheduleRow {
  tenantId: string; documentId: string; status: PublicationStatus;
  publishAt: Date | null; expireAt: Date | null; setBy: string | null; setAt: Date | null;
  /** What is published now, to tell a replacement from a first publication. */
  version: number | null; revision: number | null;
}
export interface ScheduleChange { tenantId: string; documentId: string; publishAt: Date | null; expireAt: Date | null; setBy: string; setAt: Date }
/** What running a due schedule leaves on the record: the schedule is cleared, and the document may be published or expired. */
export interface ScheduleOutcome {
  tenantId: string; documentId: string; clearPublish: boolean; clearExpire: boolean;
  publish?: { version: number; revision: number; by: string; at: Date };
  expire?: { at: Date };
}

export interface ScheduleRepository {
  find(tenantId: string, documentId: string): Promise<ScheduleRow | undefined>;
  /** Keep the schedule of a document (the first one creates its record, not yet published). */
  save(change: ScheduleChange): Promise<ScheduleRow>;
  /** The documents of every tenant whose schedule is due at this moment, the earliest first. Only the scheduled job uses this. */
  due(now: Date, limit: number): Promise<ScheduleRow[]>;
  /** Write what running a schedule decided, in one step. */
  apply(outcome: ScheduleOutcome): Promise<void>;
}
