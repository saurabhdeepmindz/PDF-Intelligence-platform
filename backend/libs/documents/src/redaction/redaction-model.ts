/**
 * @file    redaction-model.ts
 * @module  EPIC-RDX-01 Redaction, signatures and compliance
 *
 * @description
 * The requests of the detection of sensitive data. In plain words: what a caller may ask for (which types, how sure) and how a tenant describes a data type of its own; any other field is refused and each refusal names the field.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-25
 *
 * @lld           LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @lld-file      docs/modules/RDX/lld/EPIC-RDX-01/LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @pseudo-source docs/modules/RDX/lld/EPIC-RDX-01/pseudo-code/backend/libs/documents/src/redaction/redaction-model.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RDX01-001
 * @ac       AC-RDX-01, AC-RDX-02, AC-RDX-03, AC-RDX-04, AC-RDX-05, AC-SEC-RDX-01, AC-SEC-RDX-02, AC-SEC-RDX-04
 * @contract API-DOC-29, API-DOC-41, API-DOC-42, API-DOC-43
 * @subtask  ST-RDX01-001-BE-02
 */


import type { Problem } from '../generation/template/template-model';
import { BUILTIN_TYPES } from './detectors';

export const MAX_ITEMS = 2000;
export const MAX_CUSTOM_TYPES = 50;
const MAX_TYPES = 20;
const NAME = /^[a-z][a-z0-9_]{1,39}$/;
const MASK = /^[A-Za-z0-9\-./:_#]{3,40}$/;
const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const shown = (key: string): string => key.replace(/[^A-Za-z0-9_.\[\]-]/g, '?').slice(0, 60);
const unknownKeys = (input: Record<string, unknown>, allowed: string[]): Problem[] => Object.keys(input).filter((k) => !allowed.includes(k)).map((k) => ({ field: shown(k), problem: 'is not a field of this request' }));

export interface DetectRequest { types?: string[]; minConfidence: number }

/** The request to look for sensitive data, or the problems found; no body means every type and every confidence. */
export function detectRequest(input: unknown): DetectRequest | Problem[] {
  if (input === undefined || input === null) return { minConfidence: 0 };
  if (!isObject(input)) return [{ field: '(body)', problem: 'must be an object' }];
  const problems = unknownKeys(input, ['types', 'min_confidence']);
  const { types, min_confidence: min } = input;
  if (types !== undefined && (!Array.isArray(types) || types.length < 1 || types.length > MAX_TYPES || !types.every((t) => typeof t === 'string' && t.length >= 1 && t.length <= 40) || new Set(types).size !== types.length)) problems.push({ field: 'types', problem: `must be a list of 1 to ${MAX_TYPES} different type names` });
  if (min !== undefined && (typeof min !== 'number' || !Number.isFinite(min) || min < 0 || min > 1)) problems.push({ field: 'min_confidence', problem: 'must be a number from 0 to 1' });
  if (problems.length) return problems;
  return { ...(types === undefined ? {} : { types: types as string[] }), minConfidence: (min as number | undefined) ?? 0 };
}

export interface CustomTypeRequest { name: string; label: string; mask: string }

/** A data type of a tenant, or the problems found. In the mask 9 stands for a digit, A for a capital letter, a for a small letter, X for a letter or a digit; every other character stands for itself. */
export function customTypeRequest(input: unknown): CustomTypeRequest | Problem[] {
  if (!isObject(input)) return [{ field: '(body)', problem: 'must be an object with name and mask' }];
  const problems = unknownKeys(input, ['name', 'label', 'mask']);
  const { name, label, mask } = input;
  if (typeof name !== 'string' || !NAME.test(name)) problems.push({ field: 'name', problem: 'must be 2 to 40 characters: small letters, digits and _, starting with a letter' });
  else if ((BUILTIN_TYPES as readonly string[]).includes(name)) problems.push({ field: 'name', problem: 'is the name of a type the platform already detects' });
  if (typeof mask !== 'string' || !MASK.test(mask)) problems.push({ field: 'mask', problem: 'must be 3 to 40 characters: letters, digits and - . / : _ # (9 stands for a digit, A for a capital letter, a for a small letter, X for a letter or a digit; any other character stands for itself)' });
  else if (mask.replace(/[^9AaX]/g, '').length < 3) problems.push({ field: 'mask', problem: 'must hold at least 3 characters that stand for a digit or a letter' });
  if (label !== undefined && (typeof label !== 'string' || label.trim().length < 1 || label.length > 80)) problems.push({ field: 'label', problem: 'must be text of 1 to 80 characters' });
  if (problems.length) return problems;
  return { name: name as string, mask: mask as string, label: typeof label === 'string' ? label.trim() : (name as string) };
}
