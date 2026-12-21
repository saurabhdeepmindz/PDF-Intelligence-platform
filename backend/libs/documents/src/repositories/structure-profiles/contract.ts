/**
 * @file    contract.ts
 * @module  EPIC-STR-01 AI document structuring
 *
 * @description
 * The store of document type profiles. In plain words: profiles belong to one tenant; a change makes a new version and a version is never changed.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-STR01-010
 * @ac       AC-STR-37, AC-STR-38, AC-STR-39, AC-STR-40
 * @contract none
 * @subtask  ST-STR01-010-BE-03
 */


import type { ProfileDefinition } from '../../structuring/type-profile';

export interface StructureProfileRow { tenantId: string; code: string; version: number; name: string; docType: string; definition: ProfileDefinition; createdBy: string; createdAt: Date }
export type NewStructureProfile = Omit<StructureProfileRow, 'version' | 'createdAt'>;

export interface StructureProfilesRepository {
  /** Keeps the profile as the next version of its code for this tenant; earlier versions stay. */
  save(row: NewStructureProfile): Promise<StructureProfileRow>;
  /** The newest version of a tenant's profile; another tenant's profile answers nothing. */
  latest(tenantId: string, code: string): Promise<StructureProfileRow | undefined>;
  /** One numbered version. */
  find(tenantId: string, code: string, version: number): Promise<StructureProfileRow | undefined>;
  /** The newest version of each profile of the tenant, by code. */
  list(tenantId: string): Promise<StructureProfileRow[]>;
}
