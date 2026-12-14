/**
 * @file    index.ts
 * @module  Tenancy
 *
 * @description
 * Public exports of the tenancy library. In plain words: the only file other code imports from.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-11
 *
 * @status  skeleton
 */
export * from './repositories/tenant-onboarding';
export { TenantOnboardingService } from './services/tenant-onboarding.service';
export { TENANT_TRANSITIONS } from './services/tenant-onboarding.types';
export { DataIsolationPolicy } from './policies/data-isolation.policy';
export type { StorageScope, IsolationDecision } from './policies/data-isolation.policy';
export { DataIsolationRules } from './services/data-isolation.rules';
export type { Caller, AuditPort, IdempotencyPort, IsolationPort, OnboardingSettings, JobReference } from './services/tenant-onboarding.types';
export { TENANT_FIELD_RULES } from './tenant-field-rules';
