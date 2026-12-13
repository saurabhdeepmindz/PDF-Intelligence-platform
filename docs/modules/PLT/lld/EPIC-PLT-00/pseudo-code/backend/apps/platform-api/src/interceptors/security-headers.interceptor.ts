/**
 * @file    security-headers.interceptor.ts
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
 * @pseudo-source docs/modules/PLT/lld/EPIC-PLT-00/pseudo-code/backend/apps/platform-api/src/interceptors/security-headers.interceptor.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story   US-PLT00-005
 * @subtask ST-PLT00-005-BE-03
 */

export type Headers = Record<string, string>;
export interface StandardFailure { error: { code: string; message: string; fields: Array<{ field: string; problem: string }> } }

const HEADER_SET: Readonly<Headers> = {
  'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'",
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'no-referrer',
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
};
const FINGERPRINTS = ['x-powered-by', 'server'];
const BLOCKED = /^\/(api\/v\d+\/)?(docs|api-docs|swagger|swagger-ui|openapi(\.json)?|redoc|debug|actuator|graphiql)(\/|$)/i;
const GENERIC = 'Something went wrong. Try again later.';

/**
 * SecurityHeaders
 * Supports the story.
 * In plain words: this helps the story work.
 *
 * @rtm      epic EPIC-PLT-00; stories US-PLT00-005; workflows none; frd FR-159 to FR-166, FR-186.1, FR-186.2, FR-186.3, FR-186.4, FR-186.5; contracts none
 * @story    US-PLT00-005
 * @contract none
 * @ac       AC-SEC-PLT-26, AC-SEC-PLT-27, AC-SEC-PLT-28, AC-SEC-PLT-29, AC-SEC-PLT-30, AC-SEC-PLT-31, AC-SEC-PLT-32, AC-SEC-PLT-33, AC-SEC-PLT-34, AC-SEC-PLT-35, AC-SEC-PLT-36, AC-SEC-PLT-43
 * @owasp   A05 AC-SEC-PLT-26
 * @owasp   A05 AC-SEC-PLT-27
 * @owasp   A05 AC-SEC-PLT-28
 * @owasp   A05 AC-SEC-PLT-29
 * @owasp   A05 AC-SEC-PLT-30
 * @owasp   A05 AC-SEC-PLT-31
 */
export class SecurityHeaders {
  /**
   * Apply.
   * In plain words: set the project's response headers and remove the ones that name the server software.
   *
   * @story    US-PLT00-005
   * @subtask  ST-PLT00-005-BE-03
   * @contract none
   * @ac       AC-SEC-PLT-26
   * @dependencies none
   * @param   headers - the headers of the response so far
   * @returns the headers with the project set
   */
  apply(headers: Readonly<Headers>): Headers {
    const out: Headers = {};
    for (const [name, value] of Object.entries(headers)) if (!FINGERPRINTS.includes(name.toLowerCase())) out[name] = value;
    return { ...out, ...HEADER_SET };
  }

  /** The origin to answer with, or nothing when the origin is not on the list; a wildcard list is refused (AC-SEC-PLT-27). */
  corsOrigin(origin: string | undefined, allowed: readonly string[]): string | undefined {
    if (allowed.includes('*')) throw new Error('CORS_WILDCARD_REFUSED');
    return origin !== undefined && allowed.includes(origin) ? origin : undefined;
  }

  /** True for a documentation or debug path in production (AC-SEC-PLT-28). */
  isBlockedPath(path: string, environment: string): boolean {
    return environment === 'production' && BLOCKED.test(path);
  }

  /** The standard failure body: a known coded error keeps its code and fields; anything else becomes a plain internal error (AC-SEC-PLT-29). */
  failureBody(error: unknown): StandardFailure {
    const e = error as { code?: unknown; fields?: unknown };
    const known = typeof e?.code === 'string' && /^[A-Z][A-Z0-9_]{2,40}$/.test(e.code);
    if (!known) return { error: { code: 'INTERNAL_ERROR', message: GENERIC, fields: [] } };
    const fields = Array.isArray(e.fields) ? (e.fields as StandardFailure['error']['fields']) : [];
    return { error: { code: e.code as string, message: 'The request could not be completed.', fields } };
  }
}
