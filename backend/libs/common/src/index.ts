/**
 * @file    index.ts
 * @module  Common
 *
 * @description
 * Public exports of the common library. In plain words: the only file other code imports from.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-11
 *
 * @status  skeleton
 */
export { StartupConfigCheck } from './startup-config-check';
export type { SettingRule, Settings, Env, Environment } from './startup-config-check';
export { AfterCommitPublisher } from './after-commit-publisher';
export type { Transaction, TransactionRunner, Outbox, Effect, Step, PublishResult } from './after-commit-publisher';
