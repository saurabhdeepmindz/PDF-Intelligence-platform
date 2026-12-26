/**
 * @file    http-router.ts
 * @module  Platform API
 *
 * @description
 * The HTTP adapter of the platform API. In plain words: it reads one request (address, method, headers, body of at most 64 KB),
 * hands it to the right tenant call as an `ApiCall`, and writes the answer with the security headers. It holds no rule.
 * It uses Node's own `http` module: the Nest 10 HTTP adapters carry high advisories that only a Nest 12 upgrade removes
 * (DEF-PLT-001/002, owner decision). When that upgrade is decided, these routes move into Nest controllers.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story   US-TEN01-004
 * @subtask ST-TEN01-004-BE-01
 * @status  built
 */
import { randomUUID } from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';
import type { ApiAnswer, ApiCall } from './api-failure';
import type { BringYourOwnKeysModelsController } from '../controllers/tenancy/bring-your-own-keys-models.controller';
import type { DataResidencyController } from '../controllers/tenancy/data-residency.controller';
import type { ApplicationAuthenticationController } from '../controllers/identity/application-authentication.controller';
import { runWithAddress } from './request-context';
import type { FineGrainedPermissionsController } from '../controllers/identity/fine-grained-permissions.controller';
import type { HostRoleMapController } from '../controllers/identity/host-role-map.controller';
import type { PromptLibraryVersioningController } from '../controllers/tenancy/prompt-library-versioning.controller';
import type { EvaluationQualityBenchmarksController } from '../controllers/tenancy/evaluation-quality-benchmarks.controller';
import type { TokenCostTrackingController } from '../controllers/tenancy/token-cost-tracking.controller';
import type { GuardrailsController } from '../controllers/tenancy/guardrails.controller';
import type { AsynchronousJobProcessingController } from '../controllers/tenancy/asynchronous-job-processing.controller';
import type { ErrorHandlingRetryController } from '../controllers/tenancy/error-handling-retry.controller';
import type { PrioritySchedulingController } from '../controllers/tenancy/priority-scheduling.controller';
import type { ConditionalRoutingController } from '../controllers/tenancy/conditional-routing.controller';
import type { ProcessingLogsController } from '../controllers/tenancy/processing-logs.controller';
import type { HealthStatusViewController } from '../controllers/admin-console-api/health-status-view.controller';
import type { PlansEntitlementsController } from '../controllers/plans-usage/plans-entitlements.controller';
import type { QuotasLimitsController } from '../controllers/plans-usage/quotas-limits.controller';
import type { UsageMeteringController } from '../controllers/plans-usage/usage-metering.controller';
import type { LicenceManagementOnPremiseController } from '../controllers/plans-usage/licence-management-on-premise.controller';
import type { UsageReportsExportController } from '../controllers/plans-usage/usage-reports-export.controller';
import type { DeveloperPortalDocsController } from '../controllers/developer/developer-portal-docs.controller';
import type { SingleFileUploadController } from '../controllers/documents/single-file-upload.controller';
import type { BulkBatchUploadController } from '../controllers/documents/bulk-batch-upload.controller';
import type { IngestByReferenceController } from '../controllers/documents/ingest-by-reference.controller';
import type { MergeSplitController } from '../controllers/documents/merge-split.controller';
import type { PageOperationsController } from '../controllers/documents/page-operations.controller';
import type { CompressionOptimisationController } from '../controllers/documents/compression-optimisation.controller';
import type { WatermarkStampingController } from '../controllers/documents/watermark-stamping.controller';
import type { PasswordProtectionController } from '../controllers/documents/password-protection.controller';
import type { OutlineController } from '../controllers/documents/outline.controller';
import type { FlattenController } from '../controllers/documents/flatten.controller';
import type { PdfaController } from '../controllers/documents/pdfa.controller';
import type { RenderController } from '../controllers/documents/render.controller';
import type { DocumentCatalogueController } from '../controllers/documents/document-catalogue.controller';
import type { VersionManagementController } from '../controllers/documents/version-management.controller';
import type { DocumentLifecycleStatesController } from '../controllers/documents/document-lifecycle-states.controller'; import type { RetentionLegalHoldController } from '../controllers/documents/retention-legal-hold.controller';
import type { PluggableOcrEnginesController } from '../controllers/documents/pluggable-ocr-engines.controller';
import type { SoftDeleteRestoreController } from '../controllers/documents/soft-delete-restore.controller'; import type { PluggableStorageBackendsController } from '../controllers/documents/pluggable-storage-backends.controller';
import type { TextExtractionController } from '../controllers/documents/text-extraction.controller';
import type { LayoutAnalysisController } from '../controllers/documents/layout-analysis.controller';
import type { OcrForScannedPagesController } from '../controllers/documents/ocr-for-scanned-pages.controller';
import type { FormFieldExtractionController } from '../controllers/documents/form-field-extraction.controller';
import type { DocumentClassificationController } from '../controllers/documents/document-classification.controller';
import type { SchemaExtractionController } from '../controllers/documents/schema-extraction.controller';
import { COMPARISON_ROUTES } from './comparison-routes';
import { REVIEW_ROUTES } from './review-routes';
import type { ReviewTarget } from './review-routes';
import { PUBLISHING_ROUTES } from './publishing-routes';
import { GENERATION_ROUTES } from './generation-routes';
import type { GenerationCalls, GenerationTarget } from './generation-routes';
import { REDACTION_ROUTES } from './redaction-routes';
import type { RedactionCalls, RedactionTarget } from './redaction-routes';
import { FEEDBACK_ROUTES } from './feedback-routes';
import type { FeedbackCalls, FeedbackTarget } from './feedback-routes';
import { sendFile } from './file-answer';
import type { PublishingTarget } from './publishing-routes';
import type { ComparisonTarget } from './comparison-routes';
import { SEARCH_ROUTES } from './search-routes';
import type { SearchTarget } from './search-routes';
import type { FullTextSearchController } from '../controllers/search/full-text-search.controller';
import type { CollectionChatController } from '../controllers/search/collection-chat.controller';
import type { DocumentComparisonController } from '../controllers/compare/document-comparison.controller';
import type { ReviewController } from '../controllers/review/review.controller';
import type { PublishUnpublishController } from '../controllers/publishing/publish-unpublish.controller';
import type { AudienceAccessRulesController } from '../controllers/publishing/audience-access-rules.controller';
import type { ScheduledPublishingExpiryController } from '../controllers/publishing/scheduled-publishing-expiry.controller';
import type { DownloadExportControlsController } from '../controllers/publishing/download-export-controls.controller';
import type { ReadPublishedDocumentController } from '../controllers/publishing/read-published-document.controller';
import type { DownloadPublishedFileController } from '../controllers/publishing/download-published-file.controller';
import type { SearchCollectionsController } from '../controllers/search/search-collections.controller';
import type { FeedbackAnalyticsController } from '../controllers/documents/feedback-analytics.controller';
import type { QuestionAnsweringController } from '../controllers/documents/question-answering.controller';
import type { ImageExtractionController } from '../controllers/documents/image-extraction.controller';
import type { TableExtractionController } from '../controllers/documents/table-extraction.controller';
import type { StructuredOutputController } from '../controllers/documents/structured-output.controller';
import type { ProcessingProfileSelectionController } from '../controllers/documents/processing-profile-selection.controller';
import type { LargeFileResumableUploadController } from '../controllers/documents/large-file-resumable-upload.controller';
import type { ProcessingStatusTrackingController } from '../controllers/documents/processing-status-tracking.controller';
import type { ClientSuppliedMetadataTagsController } from '../controllers/documents/client-supplied-metadata-tags.controller';
import { parseMultipart, type MultipartPart } from './multipart';
import type { ApiKeysOauthClientsController } from '../controllers/developer/api-keys-oauth-clients.controller';
import type { ApiVersioningBackwardCompatibilityController } from '../controllers/developer/api-versioning-backward-compatibility.controller';
import type { IdempotencyRateLimitHeadersController } from '../controllers/developer/idempotency-rate-limit-headers.controller';
import type { AuditTrailController } from '../controllers/audit-analytics/audit-trail.controller';
import type { ProcessingAnalyticsController } from '../controllers/audit-analytics/processing-analytics.controller';
import type { ConfigurablePipelinesController } from '../controllers/tenancy/configurable-pipelines.controller';
import type { PredefinedPipelinesController } from '../controllers/tenancy/predefined-pipelines.controller';
import type { ModelRoutingFallbackController } from '../controllers/tenancy/model-routing-fallback.controller';
import type { MultiProviderSupportController } from '../controllers/tenancy/multi-provider-support.controller';
import type { SecureLinksController } from '../controllers/identity/secure-links.controller';
import type { UserIdentityFederationController } from '../controllers/identity/user-identity-federation.controller';
import type { RoleBasedAccessControlController } from '../controllers/identity/role-based-access-control.controller';
import type { IsolationTiersController } from '../controllers/tenancy/isolation-tiers.controller';
import type { SubTenantsWorkspacesController } from '../controllers/tenancy/sub-tenants-workspaces.controller';
import type { TenantLevelConfigurationController } from '../controllers/tenancy/tenant-level-configuration.controller';
import type { TenantOnboardingController } from '../controllers/tenancy/tenant-onboarding.controller';
import { SecurityHeaders } from '../interceptors/security-headers.interceptor';

const MAX_BODY_BYTES = 64 * 1024;
/** A refused body up to this size is read and dropped so the answer reaches the sender; a larger one closes the connection. */
const DRAIN_LIMIT_BYTES = 16 * 1024 * 1024;
/** An upload request may carry one file of up to 25 MB plus its text fields (see MAX_UPLOAD_BYTES of the documents library). */
const MAX_UPLOAD_BODY_BYTES = 25 * 1024 * 1024 + 256 * 1024;
/** A batch body: up to 100 MB of files (the largest tenant limit) and the fields; up to 140 parts. */
const MAX_BATCH_BODY_BYTES = 100 * 1024 * 1024 + 512 * 1024;
const MAX_BATCH_PARTS = 140;
/** One part of a resumable upload is at most 8 MB (MAX_PART_BYTES of the documents library). */
const MAX_PART_BODY_BYTES = 8 * 1024 * 1024;
const ID = '([^/]+)';
type OnboardingTarget = 'create' | 'list' | 'get' | 'suspend' | 'reactivate' | 'requestDeletion' | 'cancelDeletion';
type ConfigurationTarget = 'getCurrentTenant' | 'updateCurrentTenant' | 'createTenantExport' | 'updateTenant';
type WorkspaceTarget = 'listWorkspaces' | 'createWorkspace' | 'updateWorkspace' | 'deleteWorkspace';
type RbacTarget = 'listRoles' | 'createRole' | 'updateRole' | 'deleteRole' | 'listUsers' | 'getUser' | 'setUserRoles';
type ProviderTarget = 'listAiProviders' | 'registerAiProvider' | 'updateAiProvider' | 'deleteAiProvider' | 'testAiProvider';
type Target = OnboardingTarget | ConfigurationTarget | WorkspaceTarget | 'setIsolationTier' | 'setTenantKeys' | 'setTenantRegion' | 'exchangeCredentials' | RbacTarget | 'listPermissions' | 'getHostRoleMap' | 'setHostRoleMap' | 'getCurrentUser' | 'getSecuritySettings' | 'setSecuritySettings' | 'createSignedLink' | 'downloadByLink' | ProviderTarget | 'getAiRouting' | 'setAiRouting' | 'listPrompts' | 'createPromptVersion' | 'approvePromptVersion' | 'getAiCost' | 'listGoldenSets' | 'createGoldenSet' | 'runEvaluation' | 'getGuardrails' | 'setGuardrails' | 'listPipelines' | 'listProcessingProfiles' | 'ingestByReference' | 'mergeDocuments' | 'splitDocument' | 'changePages' | 'getOperation' | 'compressDocument' | 'watermarkDocument' | 'protectDocument' | 'setDocumentOutline' | 'flattenDocument' | 'convertToPdfa' | 'getPageImage' | 'listDocuments' | 'getDocument' | 'listDocumentVersions' | 'createDocumentVersion' | 'getDocumentVersion' | 'deleteDocument' | 'setLegalHold' | 'releaseLegalHold' | 'restoreDocument' | 'getContentText' | 'getContentLayout' | 'getContentOcr' | 'getContentStructure' | 'regenerateStructure' | 'getContentTables' | 'getContentImages' | 'getContentFields' | 'getContentInsights' | 'createInsightRequest' | 'createSchemaExtraction' | 'askDocument' | 'analyseFeedback' | SearchTarget | ComparisonTarget | ReviewTarget | PublishingTarget | GenerationTarget | RedactionTarget | FeedbackTarget | 'listEngines' | 'updateEngine' | 'testEngine' | 'listStorageBackends' | 'updateStorageBackend' | 'testStorageBackend' | 'createBatch' | 'listBatches' | 'getBatch' | 'getPipeline' | 'runPipeline' | 'configurePipeline' | 'copyPipeline' | 'listJobs' | 'getJob' | 'rerunJob' | 'cancelJob' | 'getRoutingRules' | 'setRoutingRules' | 'listJobLogs' | 'getPlatformHealth' | 'listPlans' | 'createPlan' | 'changePlan' | 'getTenantQuota' | 'setTenantQuota' | 'getUsageSummary' | 'listLicences' | 'activateLicence' | 'listStatements' | 'createUsageExport' | 'searchAuditEvents' | 'createAuditExport' | 'getProcessingAnalytics' | 'addUsageAdjustment' | 'listApplicationKeys' | 'createApplicationKey' | 'rotateApplicationKey' | 'revokeApplicationKey' | 'listOauthClients' | 'createOauthClient' | 'deleteOauthClient' | 'listApiVersions' | 'getRateLimits' | 'listPortalContent' | 'updatePortalContent' | 'createDocument' | 'getDocumentStatus' | 'updateDocumentMetadata' | 'startResumableUpload' | 'uploadPart' | 'completeResumableUpload';
/** The calls the router can reach: the two tenant controllers, side by side. */
export type TenantCalls = Pick<TenantOnboardingController, OnboardingTarget> & Pick<TenantLevelConfigurationController, ConfigurationTarget> & Pick<SubTenantsWorkspacesController, WorkspaceTarget> & Pick<IsolationTiersController, 'setIsolationTier'> & Pick<BringYourOwnKeysModelsController, 'setTenantKeys'> & Pick<DataResidencyController, 'setTenantRegion'> & Pick<ApplicationAuthenticationController, 'exchangeCredentials'> & Pick<RoleBasedAccessControlController, RbacTarget> & Pick<FineGrainedPermissionsController, 'listPermissions'> & Pick<HostRoleMapController, 'getHostRoleMap' | 'setHostRoleMap'> & Pick<UserIdentityFederationController, 'getCurrentUser' | 'getSecuritySettings' | 'setSecuritySettings'> & Pick<SecureLinksController, 'createSignedLink' | 'downloadByLink'> & Pick<MultiProviderSupportController, ProviderTarget> & Pick<ModelRoutingFallbackController, 'getAiRouting' | 'setAiRouting'> & Pick<PromptLibraryVersioningController, 'listPrompts' | 'createPromptVersion' | 'approvePromptVersion'> & Pick<TokenCostTrackingController, 'getAiCost'> & Pick<EvaluationQualityBenchmarksController, 'listGoldenSets' | 'createGoldenSet' | 'runEvaluation'> & Pick<GuardrailsController, 'getGuardrails' | 'setGuardrails'> & Pick<PredefinedPipelinesController, 'listPipelines' | 'getPipeline' | 'runPipeline'> & Pick<ConfigurablePipelinesController, 'configurePipeline' | 'copyPipeline'> & Pick<AsynchronousJobProcessingController, 'listJobs' | 'getJob'> & Pick<ErrorHandlingRetryController, 'rerunJob'> & Pick<PrioritySchedulingController, 'cancelJob'> & Pick<ConditionalRoutingController, 'getRoutingRules' | 'setRoutingRules'> & Pick<ProcessingLogsController, 'listJobLogs'> & Pick<HealthStatusViewController, 'getPlatformHealth'> & Pick<PlansEntitlementsController, 'listPlans' | 'createPlan' | 'changePlan'> & Pick<QuotasLimitsController, 'getTenantQuota' | 'setTenantQuota'> & Pick<UsageMeteringController, 'getUsageSummary'> & Pick<LicenceManagementOnPremiseController, 'listLicences' | 'activateLicence'> & Pick<UsageReportsExportController, 'listStatements' | 'createUsageExport' | 'addUsageAdjustment'> & Pick<AuditTrailController, 'searchAuditEvents' | 'createAuditExport'> & Pick<ProcessingAnalyticsController, 'getProcessingAnalytics'> & Pick<ApiKeysOauthClientsController, 'listApplicationKeys' | 'createApplicationKey' | 'rotateApplicationKey' | 'revokeApplicationKey' | 'listOauthClients' | 'createOauthClient' | 'deleteOauthClient'> & Pick<ApiVersioningBackwardCompatibilityController, 'listApiVersions'> & Pick<IdempotencyRateLimitHeadersController, 'getRateLimits'> & Pick<DeveloperPortalDocsController, 'listPortalContent' | 'updatePortalContent'> & Pick<SingleFileUploadController, 'createDocument'> & Pick<ProcessingStatusTrackingController, 'getDocumentStatus'> & Pick<ClientSuppliedMetadataTagsController, 'updateDocumentMetadata'> & Pick<LargeFileResumableUploadController, 'startResumableUpload' | 'uploadPart' | 'completeResumableUpload'> & Pick<ProcessingProfileSelectionController, 'listProcessingProfiles'> & Pick<IngestByReferenceController, 'ingestByReference'> & Pick<BulkBatchUploadController, 'createBatch' | 'listBatches' | 'getBatch'> & Pick<MergeSplitController, 'mergeDocuments' | 'splitDocument'> & Pick<PageOperationsController, 'changePages' | 'getOperation'> & Pick<CompressionOptimisationController, 'compressDocument'> & Pick<WatermarkStampingController, 'watermarkDocument'> & Pick<PasswordProtectionController, 'protectDocument'> & Pick<OutlineController, 'setDocumentOutline'> & Pick<FlattenController, 'flattenDocument'> & Pick<PdfaController, 'convertToPdfa'> & Pick<RenderController, 'getPageImage'> & Pick<DocumentCatalogueController, 'listDocuments' | 'getDocument'> & Pick<VersionManagementController, 'listDocumentVersions' | 'createDocumentVersion' | 'getDocumentVersion'> & Pick<DocumentLifecycleStatesController, 'deleteDocument'> & Pick<RetentionLegalHoldController, 'setLegalHold' | 'releaseLegalHold'> & Pick<SoftDeleteRestoreController, 'restoreDocument'> & Pick<PluggableStorageBackendsController, 'listStorageBackends' | 'updateStorageBackend' | 'testStorageBackend'> & Pick<TextExtractionController, 'getContentText'> & Pick<LayoutAnalysisController, 'getContentLayout'> & Pick<OcrForScannedPagesController, 'getContentOcr'> & Pick<PluggableOcrEnginesController, 'listEngines' | 'updateEngine' | 'testEngine'> & Pick<StructuredOutputController, 'getContentStructure' | 'regenerateStructure'> & Pick<TableExtractionController, 'getContentTables'> & Pick<ImageExtractionController, 'getContentImages'> & Pick<FormFieldExtractionController, 'getContentFields'> & Pick<DocumentClassificationController, 'getContentInsights' | 'createInsightRequest'> & Pick<SchemaExtractionController, 'createSchemaExtraction'> & Pick<QuestionAnsweringController, 'askDocument'> & Pick<FeedbackAnalyticsController, 'analyseFeedback'> & Pick<FullTextSearchController, 'searchDocuments'> & Pick<CollectionChatController, 'askCollection'> & Pick<SearchCollectionsController, Exclude<SearchTarget, 'searchDocuments' | 'askCollection'>> & Pick<DocumentComparisonController, ComparisonTarget> & Pick<ReviewController, ReviewTarget> & Pick<PublishUnpublishController, 'publishDocument' | 'unpublishDocument'> & Pick<AudienceAccessRulesController, 'getAudience' | 'setAudience'> & Pick<ScheduledPublishingExpiryController, 'setSchedule'> & Pick<DownloadExportControlsController, 'getControls' | 'setControls'> & Pick<ReadPublishedDocumentController, 'getPublished'> & Pick<DownloadPublishedFileController, 'getPublishedFile'> & GenerationCalls & RedactionCalls & FeedbackCalls;
const ROUTES: ReadonlyArray<{ method: string; pattern: RegExp; target: Target; param?: string; param2?: string; upload?: 'form' | 'part' | 'batch' }> = [
  // The fixed address /tenants/current comes before /tenants/{id}, so "current" is never read as an identifier.
  { method: 'POST', pattern: /^\/api\/v1\/access\/token$/, target: 'exchangeCredentials' },
  { method: 'GET', pattern: /^\/api\/v1\/access\/permissions$/, target: 'listPermissions' },
  { method: 'GET', pattern: /^\/api\/v1\/access\/host-role-map$/, target: 'getHostRoleMap' },
  { method: 'PUT', pattern: /^\/api\/v1\/access\/host-role-map$/, target: 'setHostRoleMap' },
  { method: 'POST', pattern: new RegExp(`^/api/v1/documents/${ID}/links$`), target: 'createSignedLink', param: 'document_id' },
  { method: 'GET', pattern: /^\/api\/v1\/links\/([A-Za-z0-9_.-]{20,700})$/, target: 'downloadByLink', param: 'link_token' },
  { method: 'GET', pattern: /^\/api\/v1\/ai\/routing$/, target: 'getAiRouting' },
  { method: 'PUT', pattern: /^\/api\/v1\/ai\/routing$/, target: 'setAiRouting' },
  { method: 'GET', pattern: /^\/api\/v1\/ai\/cost$/, target: 'getAiCost' },
  { method: 'GET', pattern: /^\/api\/v1\/pipelines$/, target: 'listPipelines' }, ...SEARCH_ROUTES, ...COMPARISON_ROUTES, ...REVIEW_ROUTES, ...PUBLISHING_ROUTES, ...GENERATION_ROUTES, ...REDACTION_ROUTES, ...FEEDBACK_ROUTES,
  { method: 'GET', pattern: /^\/api\/v1\/pipelines\/profiles$/, target: 'listProcessingProfiles' },
  { method: 'GET', pattern: new RegExp(`^/api/v1/pipelines/${ID}$`), target: 'getPipeline', param: 'pipeline_id' },
  { method: 'POST', pattern: new RegExp(`^/api/v1/pipelines/${ID}/runs$`), target: 'runPipeline', param: 'pipeline_id' },
  { method: 'PUT', pattern: new RegExp(`^/api/v1/pipelines/${ID}$`), target: 'configurePipeline', param: 'pipeline_id' },
  { method: 'POST', pattern: new RegExp(`^/api/v1/pipelines/${ID}/copy$`), target: 'copyPipeline', param: 'pipeline_id' },
  { method: 'GET', pattern: new RegExp(`^/api/v1/pipelines/${ID}/routing-rules$`), target: 'getRoutingRules', param: 'pipeline_id' },
  { method: 'PUT', pattern: new RegExp(`^/api/v1/pipelines/${ID}/routing-rules$`), target: 'setRoutingRules', param: 'pipeline_id' },
  { method: 'GET', pattern: /^\/api\/v1\/jobs$/, target: 'listJobs' },
  { method: 'GET', pattern: new RegExp(`^/api/v1/jobs/${ID}$`), target: 'getJob', param: 'job_id' },
  { method: 'POST', pattern: new RegExp(`^/api/v1/jobs/${ID}/rerun$`), target: 'rerunJob', param: 'job_id' },
  { method: 'GET', pattern: new RegExp(`^/api/v1/jobs/${ID}/logs$`), target: 'listJobLogs', param: 'job_id' },
  { method: 'GET', pattern: /^\/api\/v1\/audit\/health$/, target: 'getPlatformHealth' },
  { method: 'GET', pattern: /^\/api\/v1\/usage\/plans$/, target: 'listPlans' },
  { method: 'POST', pattern: /^\/api\/v1\/usage\/plans$/, target: 'createPlan' },
  { method: 'PATCH', pattern: new RegExp(`^/api/v1/usage/plans/${ID}$`), target: 'changePlan', param: 'plan_id' },
  { method: 'GET', pattern: new RegExp(`^/api/v1/usage/tenants/${ID}/quota$`), target: 'getTenantQuota' },
  { method: 'PUT', pattern: new RegExp(`^/api/v1/usage/tenants/${ID}/quota$`), target: 'setTenantQuota' },
  { method: 'GET', pattern: /^\/api\/v1\/usage\/summary$/, target: 'getUsageSummary' },
  { method: 'GET', pattern: /^\/api\/v1\/usage\/licences$/, target: 'listLicences' },
  { method: 'PUT', pattern: new RegExp(`^/api/v1/usage/licences/${ID}$`), target: 'activateLicence', param: 'licence_id' },
  { method: 'GET', pattern: /^\/api\/v1\/usage\/statements$/, target: 'listStatements' },
  { method: 'POST', pattern: /^\/api\/v1\/usage\/statements\/exports$/, target: 'createUsageExport' },
  { method: 'POST', pattern: new RegExp(`^/api/v1/usage/statements/${ID}/adjustments$`), target: 'addUsageAdjustment', param: 'statement_id' },
  { method: 'GET', pattern: /^\/api\/v1\/audit\/events$/, target: 'searchAuditEvents' },
  { method: 'GET', pattern: /^\/api\/v1\/access\/keys$/, target: 'listApplicationKeys' },
  { method: 'POST', pattern: /^\/api\/v1\/access\/keys$/, target: 'createApplicationKey' },
  { method: 'POST', pattern: new RegExp(`^/api/v1/access/keys/${ID}/rotate$`), target: 'rotateApplicationKey', param: 'key_id' },
  { method: 'DELETE', pattern: new RegExp(`^/api/v1/access/keys/${ID}$`), target: 'revokeApplicationKey', param: 'key_id' },
  { method: 'GET', pattern: /^\/api\/v1\/developer\/oauth-clients$/, target: 'listOauthClients' },
  { method: 'POST', pattern: /^\/api\/v1\/developer\/oauth-clients$/, target: 'createOauthClient' },
  { method: 'DELETE', pattern: new RegExp(`^/api/v1/developer/oauth-clients/${ID}$`), target: 'deleteOauthClient', param: 'client_id' },
  { method: 'GET', pattern: /^\/api\/v1\/developer\/versions$/, target: 'listApiVersions' },
  { method: 'GET', pattern: /^\/api\/v1\/developer\/limits$/, target: 'getRateLimits' },
  { method: 'POST', pattern: /^\/api\/v1\/documents$/, target: 'createDocument', upload: 'form' }, ...([['GET', '', 'listStorageBackends'], ['PATCH', `/${ID}`, 'updateStorageBackend'], ['POST', `/${ID}/test`, 'testStorageBackend']] as const).map(([method, tail, target]) => ({ method, pattern: new RegExp(`^/api/v1/engines/storage${tail}$`), target: target as Target, param: 'backend_id' })), ...([['GET', '', 'listEngines'], ['PATCH', `/${ID}`, 'updateEngine'], ['POST', `/${ID}/test`, 'testEngine']] as const).map(([method, tail, target]) => ({ method, pattern: new RegExp(`^/api/v1/engines${tail}$`), target: target as Target, param: 'engine_id' })),
  { method: 'POST', pattern: /^\/api\/v1\/documents\/uploads$/, target: 'startResumableUpload' },
  { method: 'POST', pattern: /^\/api\/v1\/documents\/by-reference$/, target: 'ingestByReference' },
  { method: 'POST', pattern: /^\/api\/v1\/documents\/operations\/merge$/, target: 'mergeDocuments' },
  { method: 'POST', pattern: new RegExp(`^/api/v1/documents/${ID}/operations/split$`), target: 'splitDocument', param: 'document_id' },
  ...(['POST:operations/pages:changePages', 'POST:operations/compress:compressDocument', 'POST:operations/watermark:watermarkDocument', 'POST:operations/protect:protectDocument', 'POST:operations/flatten:flattenDocument', 'POST:operations/pdfa:convertToPdfa', 'PUT:outline:setDocumentOutline', 'POST:content/structure/regenerate:regenerateStructure', 'POST:content/insights:createInsightRequest', 'POST:content/extractions:createSchemaExtraction', 'POST:content/questions:askDocument', 'POST:content/feedback:analyseFeedback'] as const).map((x) => { const [method, path, target] = x.split(':'); return { method, pattern: new RegExp(`^/api/v1/documents/${ID}/${path}$`), target: target as Target, param: 'document_id' }; }),
  { method: 'GET', pattern: new RegExp(`^/api/v1/documents/operations/${ID}$`), target: 'getOperation', param: 'job_id' },
  { method: 'GET', pattern: new RegExp(`^/api/v1/documents/${ID}/pages/([A-Za-z0-9-]{1,20})/image$`), target: 'getPageImage', param: 'document_id', param2: 'page_number' },
  { method: 'POST', pattern: /^\/api\/v1\/batches$/, target: 'createBatch', upload: 'batch' },
  { method: 'GET', pattern: /^\/api\/v1\/batches$/, target: 'listBatches' },
  { method: 'GET', pattern: new RegExp(`^/api/v1/batches/${ID}$`), target: 'getBatch', param: 'batch_id' },
  { method: 'PUT', pattern: new RegExp(`^/api/v1/documents/uploads/${ID}/parts/${ID}$`), target: 'uploadPart', param: 'upload_id', param2: 'part_number', upload: 'part' },
  { method: 'POST', pattern: new RegExp(`^/api/v1/documents/uploads/${ID}/complete$`), target: 'completeResumableUpload', param: 'upload_id' },
  { method: 'GET', pattern: new RegExp(`^/api/v1/documents/${ID}/status$`), target: 'getDocumentStatus', param: 'document_id' },
  ...([['GET', '', 'listDocuments'], ['GET', `/${ID}`, 'getDocument'], ['GET', `/${ID}/versions`, 'listDocumentVersions'], ['POST', `/${ID}/versions`, 'createDocumentVersion'], ['GET', `/${ID}/versions/${ID}`, 'getDocumentVersion'], ['DELETE', `/${ID}`, 'deleteDocument'], ['PUT', `/${ID}/legal-hold`, 'setLegalHold'], ['DELETE', `/${ID}/legal-hold`, 'releaseLegalHold'], ['POST', `/${ID}/restore`, 'restoreDocument'], ['GET', `/${ID}/content/text`, 'getContentText'], ['GET', `/${ID}/content/layout`, 'getContentLayout'], ['GET', `/${ID}/content/ocr`, 'getContentOcr'], ['GET', `/${ID}/content/structure`, 'getContentStructure'], ['GET', `/${ID}/content/tables`, 'getContentTables'], ['GET', `/${ID}/content/images`, 'getContentImages'], ['GET', `/${ID}/content/fields`, 'getContentFields'], ['GET', `/${ID}/content/insights`, 'getContentInsights']] as const).map(([method, tail, target]) => ({ method, pattern: new RegExp(`^/api/v1/documents${tail}$`), target: target as Target, param: 'document_id', param2: 'version_id', ...(target === 'createDocumentVersion' ? { upload: 'form' as const } : {}) })),
  { method: 'PATCH', pattern: new RegExp(`^/api/v1/documents/${ID}$`), target: 'updateDocumentMetadata', param: 'document_id' },
  { method: 'GET', pattern: /^\/api\/v1\/developer\/portal\/content$/, target: 'listPortalContent' },
  { method: 'PUT', pattern: new RegExp(`^/api/v1/developer/portal/content/${ID}$`), target: 'updatePortalContent', param: 'page_id' },
  { method: 'POST', pattern: /^\/api\/v1\/audit\/exports$/, target: 'createAuditExport' },
  { method: 'GET', pattern: /^\/api\/v1\/audit\/analytics\/processing$/, target: 'getProcessingAnalytics' },
  { method: 'POST', pattern: new RegExp(`^/api/v1/jobs/${ID}/cancel$`), target: 'cancelJob', param: 'job_id' },
  { method: 'GET', pattern: /^\/api\/v1\/ai\/guardrails$/, target: 'getGuardrails' },
  { method: 'PUT', pattern: /^\/api\/v1\/ai\/guardrails$/, target: 'setGuardrails' },
  { method: 'GET', pattern: /^\/api\/v1\/ai\/golden-sets$/, target: 'listGoldenSets' },
  { method: 'POST', pattern: /^\/api\/v1\/ai\/golden-sets$/, target: 'createGoldenSet' },
  { method: 'POST', pattern: new RegExp(`^/api/v1/ai/golden-sets/${ID}/runs$`), target: 'runEvaluation', param: 'golden_set_id' },
  { method: 'GET', pattern: /^\/api\/v1\/ai\/prompts$/, target: 'listPrompts' },
  { method: 'POST', pattern: /^\/api\/v1\/ai\/prompts$/, target: 'createPromptVersion' },
  { method: 'POST', pattern: new RegExp(`^/api/v1/ai/prompts/${ID}/approve$`), target: 'approvePromptVersion', param: 'prompt_id' },
  { method: 'GET', pattern: /^\/api\/v1\/ai\/providers$/, target: 'listAiProviders' },
  { method: 'POST', pattern: /^\/api\/v1\/ai\/providers$/, target: 'registerAiProvider' },
  { method: 'PATCH', pattern: new RegExp(`^/api/v1/ai/providers/${ID}$`), target: 'updateAiProvider', param: 'provider_id' },
  { method: 'DELETE', pattern: new RegExp(`^/api/v1/ai/providers/${ID}$`), target: 'deleteAiProvider', param: 'provider_id' },
  { method: 'POST', pattern: new RegExp(`^/api/v1/ai/providers/${ID}/test$`), target: 'testAiProvider', param: 'provider_id' },
  { method: 'GET', pattern: /^\/api\/v1\/access\/me$/, target: 'getCurrentUser' },
  { method: 'GET', pattern: /^\/api\/v1\/access\/security-settings$/, target: 'getSecuritySettings' },
  { method: 'PUT', pattern: /^\/api\/v1\/access\/security-settings$/, target: 'setSecuritySettings' },
  { method: 'GET', pattern: /^\/api\/v1\/access\/roles$/, target: 'listRoles' },
  { method: 'POST', pattern: /^\/api\/v1\/access\/roles$/, target: 'createRole' },
  { method: 'PUT', pattern: new RegExp(`^/api/v1/access/roles/${ID}$`), target: 'updateRole', param: 'role_id' },
  { method: 'DELETE', pattern: new RegExp(`^/api/v1/access/roles/${ID}$`), target: 'deleteRole', param: 'role_id' },
  { method: 'GET', pattern: /^\/api\/v1\/access\/users$/, target: 'listUsers' },
  { method: 'GET', pattern: new RegExp(`^/api/v1/access/users/${ID}$`), target: 'getUser', param: 'user_id' },
  { method: 'PUT', pattern: new RegExp(`^/api/v1/access/users/${ID}/roles$`), target: 'setUserRoles', param: 'user_id' },
  { method: 'GET', pattern: /^\/api\/v1\/tenants\/current$/, target: 'getCurrentTenant' },
  { method: 'PATCH', pattern: /^\/api\/v1\/tenants\/current$/, target: 'updateCurrentTenant' },
  { method: 'POST', pattern: /^\/api\/v1\/tenants\/current\/exports$/, target: 'createTenantExport' },
  { method: 'PATCH', pattern: new RegExp(`^/api/v1/tenants/${ID}$`), target: 'updateTenant' },
  { method: 'PUT', pattern: new RegExp(`^/api/v1/tenants/${ID}/isolation-tier$`), target: 'setIsolationTier' },
  { method: 'PUT', pattern: new RegExp(`^/api/v1/tenants/${ID}/encryption-keys$`), target: 'setTenantKeys' },
  { method: 'PUT', pattern: new RegExp(`^/api/v1/tenants/${ID}/region$`), target: 'setTenantRegion' },
  { method: 'GET', pattern: /^\/api\/v1\/tenants\/current\/workspaces$/, target: 'listWorkspaces' },
  { method: 'POST', pattern: /^\/api\/v1\/tenants\/current\/workspaces$/, target: 'createWorkspace' },
  { method: 'PATCH', pattern: new RegExp(`^/api/v1/tenants/current/workspaces/${ID}$`), target: 'updateWorkspace', param: 'workspace_id' },
  { method: 'DELETE', pattern: new RegExp(`^/api/v1/tenants/current/workspaces/${ID}$`), target: 'deleteWorkspace', param: 'workspace_id' },
  { method: 'POST', pattern: /^\/api\/v1\/tenants$/, target: 'create' },
  { method: 'GET', pattern: /^\/api\/v1\/tenants$/, target: 'list' },
  { method: 'GET', pattern: new RegExp(`^/api/v1/tenants/${ID}$`), target: 'get' },
  { method: 'DELETE', pattern: new RegExp(`^/api/v1/tenants/${ID}$`), target: 'requestDeletion' },
  { method: 'POST', pattern: new RegExp(`^/api/v1/tenants/${ID}/suspend$`), target: 'suspend' },
  { method: 'POST', pattern: new RegExp(`^/api/v1/tenants/${ID}/reactivate$`), target: 'reactivate' },
  { method: 'POST', pattern: new RegExp(`^/api/v1/tenants/${ID}/cancel-deletion$`), target: 'cancelDeletion' },
];

class BodyProblem extends Error {
  constructor(readonly status: number, readonly code: string, readonly field?: { name: string; message: string }) { super(code); }
}

/**
 * HttpRouter
 * Supports the story.
 * In plain words: turns an HTTP request into a tenant call and the answer back into an HTTP response.
 *
 * @story    US-TEN01-004
 * @contract API-TEN-01 to API-TEN-10, API-TEN-12, API-TEN-13, API-TEN-14 to API-TEN-18, API-ACC-17
 * @ac       AC-SEC-PLT-26, AC-SEC-PLT-28
 */
export class HttpRouter {
  private readonly headers = new SecurityHeaders();

  constructor(private readonly controller: TenantCalls, private readonly environment: string) {}

  /** Handle one request; never throws. */
  async handle(req: IncomingMessage, res: ServerResponse): Promise<void> {
    const requestId = randomUUID();
    try {
      const url = new URL(req.url ?? '/', 'http://local');
      const method = (req.method ?? 'GET').toUpperCase();
      const route = this.headers.isBlockedPath(url.pathname, this.environment) ? undefined : this.find(method, url.pathname);
      if (!route) return this.send(res, { status: 404, body: this.failure('NOT_FOUND', 'The address was not found.', requestId) });
      const credential = this.bearer(req);
      // An upload is read only for a caller that sent a credential: the guard refuses the others before any file is read.
      const body = method === 'GET' ? undefined : route.upload ? (credential ? await (route.upload === 'part' ? this.readPart(req) : route.upload === 'batch' ? this.readUpload(req, MAX_BATCH_BODY_BYTES, MAX_BATCH_PARTS) : this.readUpload(req)) : undefined) : await this.readBody(req);
      const call: ApiCall = {
        method, path: url.pathname, requestId, body,
        credential, idempotencyKey: this.one(req.headers['idempotency-key']),
        params: route.id ? { [route.param ?? 'tenant_id']: decodeURIComponent(route.id), ...(route.id2 && route.param2 ? { [route.param2]: decodeURIComponent(route.id2) } : {}) } : undefined,
        query: Object.fromEntries(url.searchParams.entries()),
        clientAddress: req.socket.remoteAddress,
      };
      this.send(res, await runWithAddress(call.clientAddress, () => this.controller[route.target](call)));
    } catch (e) {
      if (e instanceof BodyProblem) {
        // The caller may still be sending: read and drop the rest (for at most 10 seconds) so the answer reaches it instead of a connection reset.
        req.resume();
        req.socket.setTimeout(10_000, () => req.destroy());
        const fields = e.field ? [e.field] : [];
        return this.send(res, { status: e.status, body: this.failure(e.code, e.status === 413 ? 'The request is too large.' : 'One or more fields are not valid.', requestId, fields) }, e.status === 413 && Number(req.headers['content-length'] ?? 0) > DRAIN_LIMIT_BYTES);
      }
      this.send(res, { status: 500, body: this.failure('INTERNAL', 'Something went wrong. Try again later.', requestId) });
    }
  }

  private find(method: string, path: string): { target: Target; id?: string; id2?: string; param?: string; param2?: string; upload?: 'form' | 'part' | 'batch' } | undefined {
    for (const r of ROUTES) {
      const m = r.method === method ? r.pattern.exec(path) : null;
      if (m) return { target: r.target, id: m[1], id2: m[2], param: r.param, param2: r.param2, upload: r.upload };
    }
    return undefined;
  }

  private bearer(req: IncomingMessage): string | undefined {
    const h = this.one(req.headers.authorization);
    return h?.startsWith('Bearer ') ? h.slice(7).trim() || undefined : undefined;
  }

  private one(v: string | string[] | undefined): string | undefined { return Array.isArray(v) ? v[0] : v; }

  private async readBody(req: IncomingMessage): Promise<unknown> {
    if (Number(req.headers['content-length'] ?? 0) > MAX_BODY_BYTES) throw new BodyProblem(413, 'PAYLOAD_TOO_LARGE');
    const chunks: Buffer[] = [];
    let size = 0;
    for await (const chunk of req) {
      size += (chunk as Buffer).length;
      if (size > MAX_BODY_BYTES) throw new BodyProblem(413, 'PAYLOAD_TOO_LARGE');
      chunks.push(chunk as Buffer);
    }
    const text = Buffer.concat(chunks).toString('utf8').trim();
    if (!text) return {};
    try { return JSON.parse(text); } catch { throw new BodyProblem(422, 'VALIDATION_FAILED', { name: '(body)', message: 'is not valid JSON' }); }
  }

  private async readPart(req: IncomingMessage): Promise<Buffer> {
    const type = (this.one(req.headers['content-type']) ?? '').split(';')[0].trim().toLowerCase();
    if (type !== 'application/octet-stream') throw new BodyProblem(422, 'VALIDATION_FAILED', { name: '(body)', message: 'must be application/octet-stream' });
    if (Number(req.headers['content-length'] ?? 0) > MAX_PART_BODY_BYTES) throw new BodyProblem(413, 'PAYLOAD_TOO_LARGE');
    const chunks: Buffer[] = [];
    let size = 0;
    for await (const chunk of req) {
      size += (chunk as Buffer).length;
      if (size > MAX_PART_BODY_BYTES) throw new BodyProblem(413, 'PAYLOAD_TOO_LARGE');
      chunks.push(chunk as Buffer);
    }
    return Buffer.concat(chunks);
  }

  private async readUpload(req: IncomingMessage, limit = MAX_UPLOAD_BODY_BYTES, maxParts?: number): Promise<MultipartPart[]> {
    const type = this.one(req.headers['content-type']) ?? '';
    if (!/^multipart\/form-data\s*;/i.test(type)) throw new BodyProblem(422, 'VALIDATION_FAILED', { name: '(body)', message: 'must be multipart/form-data' });
    if (Number(req.headers['content-length'] ?? 0) > limit) throw new BodyProblem(413, 'PAYLOAD_TOO_LARGE');
    const chunks: Buffer[] = [];
    let size = 0;
    for await (const chunk of req) {
      size += (chunk as Buffer).length;
      if (size > limit) throw new BodyProblem(413, 'PAYLOAD_TOO_LARGE');
      chunks.push(chunk as Buffer);
    }
    try { return parseMultipart(Buffer.concat(chunks), type, maxParts); } catch { throw new BodyProblem(422, 'VALIDATION_FAILED', { name: '(body)', message: 'is not a well formed multipart request' }); }
  }

  private failure(code: string, message: string, requestId: string, fields: unknown[] = []): unknown {
    return { error: { code, message, request_id: requestId, fields } };
  }

  private send(res: ServerResponse, answer: ApiAnswer, close = false): void {
    if (answer.file) return sendFile(res, answer.status, answer.file, this.headers, close);
    const headers = this.headers.apply({ 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...(close ? { Connection: 'close' } : {}) });
    res.writeHead(answer.status, headers).end(JSON.stringify(answer.body));
  }
}
