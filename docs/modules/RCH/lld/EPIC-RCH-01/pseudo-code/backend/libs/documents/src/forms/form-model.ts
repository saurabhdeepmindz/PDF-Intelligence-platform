/**
 * @file    form-model.ts
 * @module  EPIC-RCH-01 Tables, images and forms
 *
 * @description
 * The shapes of form fields. In plain words: a field has a name, a type, a value (or none), whether it is empty, required or read-only, its choices and its place on the page.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-RCH-01-tables-images-and-forms-v0.1.md
 * @lld-file      docs/modules/RCH/lld/EPIC-RCH-01/LLD-EPIC-RCH-01-tables-images-and-forms-v0.1.md
 * @pseudo-source docs/modules/RCH/lld/EPIC-RCH-01/pseudo-code/backend/libs/documents/src/forms/form-model.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RCH01-003
 * @ac       AC-RCH-10, AC-RCH-11, AC-RCH-12, AC-RCH-13
 * @contract API-CNT-05
 * @subtask  ST-RCH01-003-BE-02
 */


import type { BoundingBox } from '../extraction/content-model';

export const FIELD_TYPES = ['text', 'checkbox', 'radio', 'choice', 'list', 'button', 'signature', 'date', 'number', 'unknown'] as const;
export type FieldType = (typeof FIELD_TYPES)[number];
export type FormKind = 'acroform' | 'xfa';
export interface FieldOption { value: string; label: string }
export interface FormField {
  id: string; name: string; kind: FormKind; type: FieldType;
  /** The text of the field; null when it is empty, and always null for a password field (the value is not given) and for a signature. */
  value: string | null; values: string[]; checked: boolean | null; defaultValue: string | null;
  empty: boolean; required: boolean; readOnly: boolean; multiline: boolean; protectedValue: boolean; signed: boolean | null; maxLength: number | null;
  options: FieldOption[]; page: number | null; bbox: BoundingBox | null;
}
export interface FormRead { type: 'none' | 'acroform' | 'xfa' | 'acroform+xfa'; fields: FormField[]; problems: string[] }
export const MAX_FIELDS = 5000;
