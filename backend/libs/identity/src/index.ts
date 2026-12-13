/**
 * @file    index.ts
 * @module  Identity
 *
 * @description
 * Public exports of the identity library. In plain words: the only file other code imports from.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-11
 *
 * @status  skeleton
 */
export { SessionEndService } from './services/session-end.service';
export type { SessionStore, SessionEndInput, EndReason, AuditPort } from './services/session-end.service';
export { RefreshTokenConsumer } from './services/refresh-token-consumer.service';
export type { RefreshRecord, RefreshTokenStore, ClaimResult, ConsumeResult } from './services/refresh-token-consumer.service';
export { SessionVerifier } from './services/session-verifier.service';
export type { VerifyResult, SessionRecord, AccessClaims, VerifierSettings } from './services/session-verifier.service';
