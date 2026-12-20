/**
 * @file    main.ts
 * @module  Platform API
 *
 * @description
 * Starts the platform API. In plain words: reads and checks the settings (it refuses to start and names each bad setting, never its
 * value), connects to the database, and listens on the port. Only the test environment can start until sign-in is built.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @status  built
 */
import * as http from 'node:http';
import { createDatabaseClient } from '@pdf/db';
import { StartupConfigCheck } from '@pdf/common';
import type { SettingRule } from '@pdf/common';
import { readEnvironment } from '../../../config/environment';
import { composePlatformApi, STARTUP_CHECKS, TEST_PLAN_ID } from './bootstrap/compose';

const BASE_RULES: SettingRule[] = [
  { name: 'APP_ENV', kind: 'string' },
  { name: 'PORT', kind: 'int', min: 1, max: 65535 },
  { name: 'DATABASE_URL', kind: 'url' },
];
const TEST_RULES: SettingRule[] = [{ name: 'TEST_MODE_TOKEN_ADMIN', kind: 'string' }, { name: 'TEST_MODE_TOKEN_TENANT', kind: 'string' }, { name: 'TEST_MODE_CLIENT_SECRET', kind: 'string' }];

async function main(): Promise<void> {
  const env = readEnvironment();
  const check = new StartupConfigCheck();
  const settings = check.check(env, env.APP_ENV === 'test' ? [...BASE_RULES, ...TEST_RULES] : BASE_RULES);
  const db = createDatabaseClient(String(settings.DATABASE_URL));
  if (settings.APP_ENV === 'test') {
    await db.plan.upsert({ where: { id: TEST_PLAN_ID }, update: {}, create: { id: TEST_PLAN_ID, code: 'test-plan', name: 'Test plan' } });
  }
  const router = composePlatformApi({
    environment: String(settings.APP_ENV), db, documentStorageDir: env.DOCUMENT_STORAGE_DIR || undefined,
    testClientSecret: String(settings.TEST_MODE_CLIENT_SECRET ?? ''),
    licencePublicKey: env.LICENCE_PUBLIC_KEY ? env.LICENCE_PUBLIC_KEY.replace(/\\n/g, '\n') : undefined,
    sealKey: env.SECRET_CIPHER_KEY || undefined, storageKey: env.DOCUMENT_STORAGE_KEY || undefined,
    tokens: { admin: String(settings.TEST_MODE_TOKEN_ADMIN ?? ''), tenant: String(settings.TEST_MODE_TOKEN_TENANT ?? '') },
  });
  for (const check of STARTUP_CHECKS.get(router) ?? []) process.stdout.write(`${(await check().catch(() => 'a start-up check could not run')) ?? ''}\n`);
  const server = http.createServer((req, res) => { void router.handle(req, res); });
  server.listen(Number(settings.PORT), '127.0.0.1', () => process.stdout.write(`platform-api listening on ${settings.PORT}\n`));
}

main().catch((e: unknown) => { process.stderr.write(`${(e as Error).message}\n`); process.exit(1); });
