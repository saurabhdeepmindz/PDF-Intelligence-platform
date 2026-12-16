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
export * from './repositories/tenant-level-configuration';
export { TenantLevelConfigurationService } from './services/tenant-level-configuration.service';
export type { TenantConfiguration } from './services/tenant-level-configuration.service';
export { effectiveSettings, applySettingsPatch } from './services/tenant-settings.merge';
export type { EffectiveSettings, SettingChange, SettingSource } from './services/tenant-settings.merge';
export { SETTING_NAMES, PLATFORM_DEFAULTS, KNOWN_MODULES, SETTINGS_FIELD_RULES, EXPORT_FIELD_RULES, checkSettingsPatch } from './tenant-settings-rules';
export type { SettingName, SettingValues, SettingsPatch } from './tenant-settings-rules';
export type { ExportPort } from './services/tenant-onboarding.types';
export * from './repositories/sub-tenants-workspaces';
export { SubTenantsWorkspacesService } from './services/sub-tenants-workspaces.service';
export { WORKSPACE_FIELD_RULES, WORKSPACE_KINDS, PARENT_KIND, placementProblem } from './workspace-rules';
export type { WorkspaceKind } from './workspace-rules';
export { IsolationTiersService } from './services/isolation-tiers.service';
export { ISOLATION_TIERS, TIER_DESCRIPTIONS, ISOLATION_TIER_FIELD_RULES } from './isolation-tier-rules';
export * from './repositories/bring-your-own-keys-models';
export { BringYourOwnKeysModelsService } from './services/bring-your-own-keys-models.service';
export type { KeyView } from './services/bring-your-own-keys-models.service';
export { KEY_FIELD_RULES, checkKeyRequest, keyProblem, maskRef, withdrawalImpact } from './key-rules';
export type { KeyPurpose, KeyAction, KeyRequest } from './key-rules';
export { DataResidencyService } from './services/data-residency.service';
export { ON_PREMISE, residencyOf, REGION_FIELD_RULES } from './region-rules';
export type { ResidencyView } from './region-rules';
export * from './repositories/multi-provider-support';
export { MultiProviderSupportService } from './services/multi-provider-support.service';
export type { ProviderProbePort, ProviderView, ProviderTestResult } from './services/multi-provider-support.service';
export { PROVIDER_FIELD_RULES, PROVIDER_KINDS, PROVIDER_ADAPTERS, MAX_PROVIDERS, endpointProblem, checkProviderBody, maskKeyRef } from './ai-provider-rules';
export type { ProviderKind, ProviderAdapter, ProviderInput } from './ai-provider-rules';
export type { KeyServicePort } from './services/tenant-onboarding.types';
export { OnPremisePrivateModelsRules } from './services/on-premise-private-models.rules';
export { OnPremisePrivateModelsPolicy, LONG_DOCUMENT_TOKENS } from './policies/on-premise-private-models.policy';
export type { ProviderFacts, OutsideCallDecision, ModelProfile, FeatureNote } from './policies/on-premise-private-models.policy';
export * from './repositories/model-routing-fallback';
export { ModelRoutingFallbackService } from './services/model-routing-fallback.service';
export type { RoutingView, RoutingRuleView, RoutingStepView, TenantFlags } from './services/model-routing-fallback.service';
export { ModelRouter } from './services/model-router';
export type { RoutedRequest, Routed, Attempt } from './services/model-router';
export { ROUTING_TASKS, COST_TIERS, MAX_RULES, MAX_CHAIN, MAX_FORBIDDEN, DEFAULT_TIMEOUT_SECONDS, checkPlatformRouting, checkTenantRouting } from './ai-routing-rules';
export type { RoutingTask, CostTier, ChainStep, RoutingRule } from './ai-routing-rules';
export * from './repositories/prompt-library-versioning';
export { PromptLibraryVersioningService } from './services/prompt-library-versioning.service';
export type { PromptView, PromptPageView, ResolvedPrompt, PromptTenantFlags } from './services/prompt-library-versioning.service';
export { PROMPT_FIELD_RULES, PROMPT_STATES, MAX_PROMPT_VERSIONS, PLATFORM_SCOPE, slotOf, checkPromptBody } from './prompt-rules';
export type { PromptState, PromptInput, PromptQuery } from './prompt-rules';
export { StructuredOutputEnforcementRules } from './services/structured-output-enforcement.rules';
export type { EnforcementRequest, Enforced, AskModel } from './services/structured-output-enforcement.rules';
export { StructuredOutputEnforcementPolicy } from './policies/structured-output-enforcement.policy';
export type { Verdict, NextStep } from './policies/structured-output-enforcement.policy';
export { TASK_STRUCTURES, MAX_REPAIRS, MAX_ANSWER_LENGTH, parseAnswer, checkStructure } from './structured-output-rules';
export type { FieldSpec, StructureSpec, StructureProblem, ParsedAnswer } from './structured-output-rules';
export * from './repositories/token-cost-tracking';
export { TokenCostTrackingService } from './services/token-cost-tracking.service';
export type { UsageMeteringPort, CostView, CallEntry, RecordedCall } from './services/token-cost-tracking.service';
export { GROUPS, CURRENCY, MAX_GROUPS, costMicro, formatCost, checkCostQuery } from './ai-cost-rules';
export type { CostGroupBy, CostQuery } from './ai-cost-rules';
export * from './repositories/caching';
export { CachingRules } from './services/caching.rules';
export type { Reused, Computed } from './services/caching.rules';
export { CachingPolicy } from './policies/caching.policy';
export type { ReuseDecision } from './policies/caching.policy';
export { cacheKey, DEFAULT_CACHE_HOURS, MAX_CACHE_HOURS, MAX_RESULT_BYTES } from './ai-cache-rules';
export type { CacheRequest } from './ai-cache-rules';
export * from './repositories/evaluation-quality-benchmarks';
export * from './repositories/guardrails';
export * from './repositories/predefined-pipelines';
export * from './repositories/configurable-pipelines';
export * from './repositories/asynchronous-job-processing';
export * from './repositories/error-handling-retry';
export * from './repositories/priority-scheduling';
export * from './repositories/conditional-routing';
export * from './repositories/processing-logs';
export { ProcessingLogsService } from './services/processing-logs.service';
export type { LogEntryView, LogEntryInput, JobLogPort, RetentionPort } from './services/processing-logs.service';
export { LOG_EVENTS, LOG_RESULTS, DEFAULT_RETENTION_DAYS, retentionFor, keepUntil, LOG_RULES } from './log-rules';
export { ConditionalRoutingService } from './services/conditional-routing.service';
export type { PipelineRoutingView } from './services/conditional-routing.service';
export { MAX_ROUTE_RULES, LOW_CONFIDENCE, ACTIONS, ROUTE_FIELDS, checkRules, checkFacts, evaluate } from './routing-rules';
export type { RouteRule, Facts, Route } from './routing-rules';
export { PrioritySchedulingService } from './services/priority-scheduling.service';
export type { CancelView, NextJob } from './services/priority-scheduling.service';
export type { SchedulingPort } from './services/predefined-pipelines.service';
export { LANES, AGING_MINUTES, PLAN_LANES, DEFAULT_OFF_PEAK, MAX_SCHEDULE_DAYS, laneFor, rankOf, dispatchOrder, isOffPeak, nextOffPeak, startFor, validWindow } from './scheduling-rules';
export type { Lane, OffPeakWindow } from './scheduling-rules';
export { ErrorHandlingRetryService } from './services/error-handling-retry.service';
export type { RerunView, FailureOutcome, RetrySettingsPort, JobEventPort } from './services/error-handling-retry.service';
export { DEFAULT_RETRIES, MAX_RETRIES, retriesFor, backoffSeconds, afterFailure, reasonFor, ERROR_CODES, RERUN_RULES } from './job-rules';
export type { AfterFailure } from './job-rules';
export { AsynchronousJobProcessingService } from './services/asynchronous-job-processing.service';
export type { JobView, JobStepView, TimeLimitsPort } from './services/asynchronous-job-processing.service';
export { JOB_STATES, STEP_STATES, DEFAULT_STEP_LIMITS, progressOf, resumePoint, limitFor, timedOut, JOB_RULES } from './job-rules';
export type { JobState, StepState } from './job-rules';
export { ConfigurablePipelinesService } from './services/configurable-pipelines.service';
export { PredefinedPipelinesService } from './services/predefined-pipelines.service';
export type { PipelineView, PipelineRunView, DocumentLookupPort, JobQueuePort } from './services/predefined-pipelines.service';
export { STEP_CODES, STEP_OPTIONS, READY_MADE, MAX_STEPS, MAX_DOCUMENTS_PER_RUN, MAX_PIPELINES_PER_TENANT, PIPELINE_RULES, plain, stepProblems, checkRun, checkConfigure, checkCopy, sameSettings } from './pipeline-rules';
export type { StepCode, StepSetting, OptionValue, ReadyMadePipeline, ConfigureInput, CopyInput } from './pipeline-rules';
export { GuardrailsService } from './services/guardrails.service';
export type { GuardrailsView, TextCheck } from './services/guardrails.service';
export { GuardrailsPolicy, MAX_TEXT_LENGTH } from './policies/guardrails.policy';
export type { GuardrailAction, GuardrailDecision, GuardrailDirection } from './policies/guardrails.policy';
export { FILTER_CATEGORIES, FILTER_ACTIONS, MASK_FIELDS, DEFAULT_GUARDRAILS, checkGuardrails, applyChange, effectiveGuardrails } from './guardrail-rules';
export type { FilterCategory, FilterAction, MaskField, FilterRule, GuardrailSettings, GuardrailInput } from './guardrail-rules';
export { EvaluationQualityBenchmarksService } from './services/evaluation-quality-benchmarks.service';
export type { GoldenSetView, GoldenSetPageView, RunView } from './services/evaluation-quality-benchmarks.service';
export { GOLDEN_RULES, MAX_SETS, MAX_ITEMS, checkGoldenSet, checkRunTarget, scoreItem, scoreRun } from './evaluation-rules';
export type { GoldenItem, ItemResult, RunScore, RunTarget, Change } from './evaluation-rules';
export { CUSTOM_STEP, MAX_CUSTOM_STEPS, CUSTOM_LIMIT_SECONDS, CUSTOM_RETRIES, StepRegistry, scopedData, runCustomStep } from './step-plugin';
export type { StepPlugin, StepContext, StepResult, StepOutcome, TenantData } from './step-plugin';
export type { CustomOptionRules } from './pipeline-rules';
export { PROFILES, PROFILE_CODES, DEFAULT_PROFILE_CODE, profileOf, pipelineOfProfile, profileAllowed } from './profile-rules';
export type { ProcessingProfile } from './profile-rules';
