/**
 * @file    environment.ts
 * @module  Configuration
 *
 * @description
 * The one place that reads the process environment. In plain words: settings come from here and nowhere else (rule B12);
 * values are never written to a log or a file.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @status  built
 */
export function readEnvironment(): Readonly<Record<string, string | undefined>> {
  return process.env;
}
