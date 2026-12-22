/**
 * @file    contract.ts
 * @module  EPIC-OPS-01 PDF core operations
 *
 * @description
 * The requests to change documents. In plain words: what is kept of each request (kind, sources, settings, state) and how it is read back.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-OPS01-001
 * @ac       AC-OPS-01, AC-OPS-02, AC-OPS-03, AC-OPS-04, AC-SEC-OPS-01, AC-SEC-OPS-02, AC-SEC-OPS-04
 * @contract none
 * @subtask  ST-OPS01-001-BE-03
 */


export const OPERATION_KINDS = ['merge', 'split', 'pages', 'compress', 'watermark', 'protect', 'outline', 'flatten', 'pdfa', 'render', 'structure', 'insight'] as const;
export type OperationKind = (typeof OPERATION_KINDS)[number];
export interface OperationRow { id: string; tenantId: string; kind: OperationKind; sourceIds: string[]; params: Record<string, unknown>; state: 'queued' | 'running' | 'completed' | 'failed' | 'cancelled'; resultIds: string[]; requestedBy: string; createdAt: Date }
export interface NewOperation { id: string; tenantId: string; kind: OperationKind; sourceIds: string[]; params: Record<string, unknown>; requestedBy: string }

export interface DocumentOperationsRepository {
  /** Keeps a queued request; the worker later changes its state and fills in the results. */
  save(o: NewOperation): Promise<OperationRow>;
  /** One request of this tenant; another tenant's identifier answers nothing. */
  find(tenantId: string, id: string): Promise<OperationRow | undefined>;
  /** The latest request of this tenant for the same picture settings of one document that has not failed or been cancelled (the pictures are reused). */
  findRender(tenantId: string, sourceId: string, key: string): Promise<OperationRow | undefined>;
  /** Moves a request of this tenant to a new state (the worker, or the platform when it does the work at once); nothing happens for another tenant's request. */
  settle(tenantId: string, id: string, state: OperationRow['state'], resultIds?: string[]): Promise<OperationRow | undefined>;
}
