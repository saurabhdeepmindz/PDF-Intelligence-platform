/**
 * @file    request-validator.ts
 * @module  EPIC-PLT-00 Security Baseline
 *
 * @description
 * Supports the story. In plain words: this helps the story work.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-11
 *
 * @lld           LLD-EPIC-PLT-00-security-baseline-v0.1.md
 * @lld-file      docs/modules/PLT/lld/EPIC-PLT-00/LLD-EPIC-PLT-00-security-baseline-v0.1.md
 * @pseudo-source docs/modules/PLT/lld/EPIC-PLT-00/pseudo-code/backend/libs/security/src/request-validator.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story   US-PLT00-002
 * @subtask ST-PLT00-002-BE-03
 */

export interface FieldRule {
  type: 'string' | 'int' | 'number' | 'bool' | 'enum';
  min?: number;
  max?: number;
  pattern?: RegExp;
  values?: readonly string[];
  optional?: boolean;
}
export interface FieldProblem { field: string; problem: string }
export type ValidationError = Error & { fields: FieldProblem[] };

const LINE_BREAKS = /[\r\n\u0085\u2028\u2029]/g;
const INSTRUCTION_LIKE = /(ignore|disregard|forget)\s+(all\s+|the\s+|your\s+|previous\s+)*(rules|instructions|prompt)|system\s+prompt|you\s+are\s+now|act\s+as\s+(an?\s+)?(admin|root|developer)/i;
const DATA_OPEN = '<document-data>';
const DATA_CLOSE = '</document-data>';

/**
 * RequestValidator
 * Supports the story.
 * In plain words: this helps the story work.
 *
 * @rtm      epic EPIC-PLT-00; stories US-PLT00-002; workflows none; frd FR-159 to FR-166, FR-186.1, FR-186.2, FR-186.3, FR-186.4, FR-186.5; contracts none
 * @story    US-PLT00-002
 * @contract none
 * @ac       AC-SEC-PLT-13, AC-SEC-PLT-14, AC-SEC-PLT-15, AC-SEC-PLT-16, AC-SEC-PLT-17, AC-SEC-PLT-18, AC-SEC-PLT-19, AC-SEC-PLT-58
 * @owasp   A03 AC-SEC-PLT-13
 * @owasp   A03 AC-SEC-PLT-14
 * @owasp   A03 AC-SEC-PLT-15
 * @owasp   A03 AC-SEC-PLT-16
 * @owasp   A03 AC-SEC-PLT-17
 * @owasp   A03 AC-SEC-PLT-18
 * @owasp   A03 AC-SEC-PLT-19
 * @owasp   A03 AC-SEC-PLT-58
 */
export class RequestValidator {
  /**
   * Validate.
   * In plain words: check type, length, format and range of every field; refuse with the field names; return only the known fields.
   *
   * @story    US-PLT00-002
   * @subtask  ST-PLT00-002-BE-03
   * @contract none
   * @ac       AC-SEC-PLT-13, AC-SEC-PLT-14
   * @dependencies none
   * @param   schema - the rule of each allowed field
   * @param   input - what the caller sent
   * @returns the accepted fields; throws VALIDATION_FAILED with `fields` naming each wrong field
   */
  validate(schema: Readonly<Record<string, FieldRule>>, input: unknown): Record<string, unknown> {
    const problems: FieldProblem[] = [];
    const out: Record<string, unknown> = {};
    if (typeof input !== 'object' || input === null || Array.isArray(input)) {
      throw this.failed([{ field: '(body)', problem: 'must be an object' }]);
    }
    const given = input as Record<string, unknown>;
    for (const key of Object.keys(given)) if (!Object.prototype.hasOwnProperty.call(schema, key)) problems.push({ field: key, problem: 'unknown field' });
    for (const [name, rule] of Object.entries(schema)) {
      const problem = this.fieldProblem(given[name], rule);
      if (problem) problems.push({ field: name, problem });
      else if (given[name] !== undefined) out[name] = given[name];
    }
    if (problems.length) throw this.failed(problems);
    return out;
  }

  /** Escape the wildcards of a search text so it matches as plain text in a LIKE pattern (AC-SEC-PLT-14). */
  likePattern(text: string): string {
    return text.replace(/[\\%_]/g, (c) => `\\${c}`);
  }

  /** Turn markup into text (AC-SEC-PLT-15). */
  escapeHtml(text: string): string {
    return text.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] as string);
  }

  /** Pass a sort or filter name only if it is on the list (AC-SEC-PLT-17). */
  allowListed(name: string, allowed: readonly string[]): string {
    if (!allowed.includes(name)) throw new Error('NOT_ALLOWED');
    return name;
  }

  /** Remove line breaks from a value that goes into a header, a log line or a mail header (AC-SEC-PLT-18). */
  safeLineValue(value: string): string {
    return value.replace(LINE_BREAKS, '');
  }

  /** Pass document text to a model as data only: wrapped, unable to close its wrapper, flagged if it reads like an instruction (AC-SEC-PLT-58). */
  asModelData(text: string): { data: string; flagged: boolean } {
    const inner = text.split(DATA_CLOSE).join('').split(DATA_OPEN).join('');
    return { data: `${DATA_OPEN}${inner}${DATA_CLOSE}`, flagged: INSTRUCTION_LIKE.test(text) };
  }

  private fieldProblem(value: unknown, rule: FieldRule): string | undefined {
    if (value === null) return 'must not be empty (null)';
    if (value === undefined) return rule.optional ? undefined : 'is required';
    switch (rule.type) {
      case 'string': return this.stringProblem(value, rule);
      case 'int': return Number.isInteger(value) ? this.rangeProblem(value as number, rule) : 'must be a whole number';
      case 'number': return typeof value === 'number' && Number.isFinite(value) ? this.rangeProblem(value, rule) : 'must be a number';
      case 'bool': return typeof value === 'boolean' ? undefined : 'must be true or false';
      case 'enum': return typeof value === 'string' && rule.values?.includes(value) ? undefined : 'is not an allowed value';
    }
  }

  private stringProblem(value: unknown, rule: FieldRule): string | undefined {
    if (typeof value !== 'string') return 'must be text';
    if (rule.min !== undefined && value.length < rule.min) return `must have at least ${rule.min} characters`;
    if (rule.max !== undefined && value.length > rule.max) return `must have at most ${rule.max} characters`;
    if (rule.pattern && !rule.pattern.test(value)) return 'has a wrong format';
    return undefined;
  }

  private rangeProblem(value: number, rule: FieldRule): string | undefined {
    if (rule.min !== undefined && value < rule.min) return `must be at least ${rule.min}`;
    if (rule.max !== undefined && value > rule.max) return `must be at most ${rule.max}`;
    return undefined;
  }

  private failed(fields: FieldProblem[]): ValidationError {
    return Object.assign(new Error('VALIDATION_FAILED'), { fields });
  }
}
