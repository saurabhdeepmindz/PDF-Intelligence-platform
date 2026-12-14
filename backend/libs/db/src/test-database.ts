/**
 * @file    test-database.ts
 * @module  Database layer
 *
 * @description
 * Test-only helper: reaches the throwaway test database started from docker-compose.test.yml.
 * The tests that need a database run only when TEST_DATABASE_URL is set, so a plain `npm test` stays fast.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @status  built
 */

export const TEST_DATABASE_URL: string | undefined = (globalThis as { TEST_DATABASE_URL?: string }).TEST_DATABASE_URL || undefined;
/** `describe` when a test database is configured, `describe.skip` otherwise. */
export const describeWithDatabase: jest.Describe = TEST_DATABASE_URL ? describe : (describe.skip as jest.Describe);
