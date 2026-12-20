/**
 * @file    in-memory-lifecycle.ts
 * @module  EPIC-DOC-01 Documents, versions and retention
 *
 * @description
 * A stand-in for the lifecycle store in tests. In plain words: it keeps states and records in memory and behaves like the database version, including the removal of a deleted document.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-DOC01-007
 * @ac       AC-DOC-19, AC-DOC-20, AC-DOC-21, AC-DOC-22, AC-DOC-23, AC-SEC-DOC-01, AC-SEC-DOC-02, AC-SEC-DOC-04
 * @contract none
 * @subtask  ST-DOC01-007-BE-03
 */


import type { LifecycleState } from '../policies/document-lifecycle-states.policy';
import type { DocumentLifecycleStatesRepository, LifecycleEvent } from '../repositories/document-lifecycle-states';
import type { InMemoryDocuments } from './in-memory-documents';

export class InMemoryLifecycle implements DocumentLifecycleStatesRepository {
  states = new Map<string, LifecycleState>();
  events: LifecycleEvent[] = [];
  /** `holds` is shared with the retention stand-in: a document in it is on legal hold. */
  constructor(private readonly docs: InMemoryDocuments, private readonly holds: Map<string, unknown> = new Map()) {}

  private has(tenantId: string, id: string): boolean {
    return this.docs.rows.some((x) => x.id === id && x.tenantId === tenantId && !this.docs.removed.has(id));
  }

  async find(tenantId: string, documentId: string): Promise<{ state: LifecycleState } | undefined> {
    return this.has(tenantId, documentId) ? { state: this.states.get(documentId) ?? 'Draft' } : undefined;
  }

  async move(tenantId: string, documentId: string, from: LifecycleState, to: LifecycleState, actorId: string, comment?: string): Promise<LifecycleEvent | undefined> {
    if (!this.has(tenantId, documentId)) return undefined;
    if ((this.states.get(documentId) ?? 'Draft') !== from) throw new Error('CONFLICT');
    if (to === 'Deleted' && this.holds.has(documentId)) throw new Error('LEGAL_HOLD');
    this.states.set(documentId, to);
    if (to === 'Deleted') this.docs.removed.add(documentId);
    const event: LifecycleEvent = { documentId, tenantId, from, to, ...(comment ? { comment } : {}), actorId, at: new Date() };
    this.events.push(event);
    return event;
  }

  async history(tenantId: string, documentId: string): Promise<LifecycleEvent[] | undefined> {
    return this.has(tenantId, documentId) ? this.events.filter((e) => e.documentId === documentId) : undefined;
  }
}
