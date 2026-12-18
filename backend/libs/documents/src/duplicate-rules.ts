/**
 * @file    duplicate-rules.ts
 * @module  EPIC-ING-01 Document ingestion, batches and connectors
 *
 * @description
 * The duplicate rules. In plain words: what happens to an upload whose content is identical to a document the same tenant already holds: keep it anyway, refuse it, keep it as a new version, or link it to the first.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-ING01-008
 * @ac       AC-ING-33, AC-ING-34, AC-ING-35, AC-ING-36, AC-ING-37, AC-SEC-ING-01, AC-SEC-ING-02, AC-SEC-ING-04
 * @contract none
 * @subtask  ST-ING01-008-BE-01
 */


export const DUPLICATE_POLICIES = ['allow', 'refuse', 'new_version', 'link'] as const;
export type DuplicatePolicy = (typeof DUPLICATE_POLICIES)[number];

export interface FirstDocument { id: string; originalId?: string }

/** What the upload does. `duplicateOf` is the number of the first document with the same content. */
export type DuplicateVerdict<T extends FirstDocument = FirstDocument> =
  | { kind: 'none' }
  | { kind: 'allow'; duplicateOf: string }
  | { kind: 'version'; duplicateOf: string; originalId: string; version: number }
  | { kind: 'link'; duplicateOf: string; existing: T };

/** The first document of a group of versions: a version points at it, the first one points at nobody. */
export const groupOf = (d: FirstDocument): string => d.originalId ?? d.id;

/**
 * Applies the tenant choice to a file that matches a document of the same tenant.
 * Refusal is an error that names the existing document, so the caller can find it.
 */
export function decideDuplicate<T extends FirstDocument>(policy: DuplicatePolicy, first: T | undefined, latestVersion: number): DuplicateVerdict<T> {
  if (!first) return { kind: 'none' };
  switch (policy) {
    case 'refuse': throw Object.assign(new Error('DUPLICATE_DOCUMENT'), { hint: `The existing document number is ${first.id}.` });
    case 'new_version': return { kind: 'version', duplicateOf: first.id, originalId: groupOf(first), version: latestVersion + 1 };
    case 'link': return { kind: 'link', duplicateOf: first.id, existing: first };
    default: return { kind: 'allow', duplicateOf: first.id };
  }
}
