/**
 * @file    index.ts
 * @module  Database layer
 *
 * @description
 * The one door of the database library. Repositories of the other libraries get their database client here and nowhere else.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @status  built
 */

import { PrismaClient } from '@prisma/client';

export { Prisma, PrismaClient } from '@prisma/client';

/** Makes a database client for the given address. The address comes from config/, never from source. */
export function createDatabaseClient(url: string): PrismaClient {
  return new PrismaClient({ datasources: { db: { url } } });
}
