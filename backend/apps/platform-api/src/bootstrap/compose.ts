/**
 * @file    compose.ts
 * @module  Platform API
 *
 * @description
 * The one place that builds the running API from its parts. In plain words: it makes the database repository, the audit writer,
 * the guard, the service and the controller, and returns the HTTP router. Until sign-in and the audit table are built it can only
 * be made in the test environment, with the sign-in stand-in and in-memory audit and idempotency stores; anything else is refused.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story   US-TEN01-004
 * @subtask ST-TEN01-004-BE-01
 * @status  built
 */
import { randomBytes } from 'node:crypto';
import { BulkBatchUploadController } from '../controllers/documents/bulk-batch-upload.controller';
import { IngestByReferenceController } from '../controllers/documents/ingest-by-reference.controller';
import { MergeSplitController } from '../controllers/documents/merge-split.controller';
import { PageOperationsController } from '../controllers/documents/page-operations.controller';
import { CompressionOptimisationController } from '../controllers/documents/compression-optimisation.controller';
import { WatermarkStampingController } from '../controllers/documents/watermark-stamping.controller';
import { PasswordProtectionController } from '../controllers/documents/password-protection.controller';
import { OutlineController } from '../controllers/documents/outline.controller';
import { FlattenController } from '../controllers/documents/flatten.controller';
import { PdfaController } from '../controllers/documents/pdfa.controller';
import { RenderController } from '../controllers/documents/render.controller';
import { DocumentCatalogueController } from '../controllers/documents/document-catalogue.controller';
import { DocumentLifecycleStatesController } from '../controllers/documents/document-lifecycle-states.controller';
import { RetentionLegalHoldController } from '../controllers/documents/retention-legal-hold.controller';
import { SoftDeleteRestoreController } from '../controllers/documents/soft-delete-restore.controller';
import { PluggableOcrEnginesController } from '../controllers/documents/pluggable-ocr-engines.controller';
import { PluggableStorageBackendsController } from '../controllers/documents/pluggable-storage-backends.controller';
import { TextExtractionController } from '../controllers/documents/text-extraction.controller';
import { LayoutAnalysisController } from '../controllers/documents/layout-analysis.controller';
import { FormFieldExtractionController } from '../controllers/documents/form-field-extraction.controller';
import { DocumentClassificationController } from '../controllers/documents/document-classification.controller';
import { SchemaExtractionController } from '../controllers/documents/schema-extraction.controller';
import { CollectionChatController } from '../controllers/search/collection-chat.controller';
import { DocumentComparisonController } from '../controllers/compare/document-comparison.controller';
import { ReviewController } from '../controllers/review/review.controller';
import { PublishUnpublishController } from '../controllers/publishing/publish-unpublish.controller';
import { PublishUnpublishService, PrismaPublicationsRepository, AudienceAccessRulesService, PrismaAudienceRepository, ScheduledPublishingExpiryService, PrismaScheduleRepository, DownloadExportControlsService, ReadPublishedDocumentService, DownloadPublishedFileService, PublishedGate, PrismaControlsRepository } from '@pdf/publishing';
import { DownloadExportControlsController } from '../controllers/publishing/download-export-controls.controller';
import { ReadPublishedDocumentController } from '../controllers/publishing/read-published-document.controller';
import { DownloadPublishedFileController } from '../controllers/publishing/download-published-file.controller';
import { ExportStructuredOutputController } from '../controllers/generation/export-structured-output.controller';
import { RedactionController } from '../controllers/redaction/redaction.controller';
import { ConsentDataProtectionControlsController } from '../controllers/redaction/consent-data-protection-controls.controller';
import { FeedbackTypesController } from '../controllers/feedback/feedback-types.controller';
import { AnchoredFeedbackController } from '../controllers/feedback/anchored-feedback.controller';
import { StatusWorkflowController } from '../controllers/feedback/status-workflow.controller';
import { ThreadedRepliesController } from '../controllers/feedback/threaded-replies.controller';
import { AdminFeedbackConsoleController } from '../controllers/feedback/admin-feedback-console.controller';
import { AdminFeedbackConsoleService, AnchoredFeedbackService, FeedbackTypesService, PrismaFeedbackItemsRepository, PrismaFeedbackRepliesRepository, PrismaFeedbackStatusesRepository, StatusWorkflowService, ThreadedRepliesService, PrismaFeedbackTypesRepository } from '@pdf/feedback';
import { DigitalESigningController } from '../controllers/redaction/digital-e-signing.controller';
import { DigitalSignatureVerificationController } from '../controllers/redaction/digital-signature-verification.controller';
import { PiiSensitiveDataDetectionController } from '../controllers/redaction/pii-sensitive-data-detection.controller';
import { TemplateBasedPdfGenerationController } from '../controllers/generation/template-based-pdf-generation.controller';
import { ConvertToPdfController } from '../controllers/generation/convert-to-pdf.controller';
import { ScheduledPublishingExpiryController } from '../controllers/publishing/scheduled-publishing-expiry.controller';
import type { PublishableSource, PublishedContent, PublishedFileSource, ThemeSource } from '@pdf/publishing';
import { AudienceAccessRulesController } from '../controllers/publishing/audience-access-rules.controller';
import { SearchCollectionsController } from '../controllers/search/search-collections.controller';
import { FullTextSearchController } from '../controllers/search/full-text-search.controller';
import { FeedbackAnalyticsController } from '../controllers/documents/feedback-analytics.controller';
import { QuestionAnsweringController } from '../controllers/documents/question-answering.controller';
import { ImageExtractionController } from '../controllers/documents/image-extraction.controller';
import { TableExtractionController } from '../controllers/documents/table-extraction.controller';
import { StructuredOutputController } from '../controllers/documents/structured-output.controller';
import { OcrForScannedPagesController } from '../controllers/documents/ocr-for-scanned-pages.controller';
import { VersionManagementController } from '../controllers/documents/version-management.controller';
import { TestModeDocumentFetcher } from '../test-mode/test-document-fetcher';
import { TestModeMalwareScanner } from '../test-mode/test-malware-scanner';
import { TestModePdfOpener } from '../test-mode/test-pdf-opener';
import { feedbackDocumentSource, DataSubjectRequestsService, listerOf, PrismaSubjectRequestsRepository, AiMaskingService, DocumentSigningService, SigningIdentitiesService, PrismaSigningIdentitiesRepository, DigitalSignatureVerificationService, TrustedAuthoritiesService, PrismaTrustedAuthoritiesRepository, RedactionService, PiiSensitiveDataDetectionService, RedactionTypesService, PrismaRedactionsRepository, PrismaRedactionTypesRepository, DocumentTemplatesService, TemplateBasedPdfGenerationService, PrismaTemplatesRepository, ConvertToPdfService, ExportStructuredOutputService, ExportContentSource, PrismaExportsRepository, ReviewCorrectionService, ReviewHistoryService, ReviewApprovalService, ReviewQueueService, ReviewNodeOperationsService, ReviewEditingService, ReviewStructureService, PrismaReviewsRepository, StandInChangeSummaryModel, BulkBatchUploadService, PrismaBulkBatchUploadRepository, MergeSplitService, PageOperationsService, CompressionOptimisationService, WatermarkStampingService, PasswordProtectionService, OutlineService, FlattenService, PdfaService, RenderService, DocumentCatalogueService, PrismaDocumentCatalogueRepository, VersionManagementService, PrismaVersionManagementRepository, DocumentLifecycleStatesService, PrismaDocumentLifecycleStatesRepository, RetentionLegalHoldService, PrismaRetentionLegalHoldRepository, SoftDeleteRestoreService, PrismaSoftDeleteRestoreRepository, PluggableStorageBackendsService, PrismaPluggableStorageBackendsRepository, TextExtractionService, PrismaTextExtractionRepository, LayoutAnalysisService, LargeDocumentService, StandInStructureModel, StructuredOutputService, TableExtractionService, ImageExtractionService, ChartUnderstandingService, StandInChartModel, BarcodeReadingService, FormFieldExtractionService, DocumentClassificationService, DocumentInsightsService, DocumentSummarisationService, EntityExtractionService, StandInEntityExtractor, SchemaExtractionService, StandInExtractionModel, QuestionAnsweringService, StandInQuestionModel, FeedbackAnalyticsService, StandInFeedbackModel, FullTextSearchService, SearchCollectionsService, PrismaCollectionsRepository, CollectionChatService, DocumentComparisonService, PrismaComparisonsRepository, TranslationService, StandInTranslator, KeyPointsService, StandInKeyPointsModel, RewriteService, StandInRewriter, StandInClassifier, StandInSummariser, StructureRegenerationService, PrismaStructureVersionsRepository, PrismaStructureProfilesRepository, PrismaStructureLessonsRepository, NativePdfReader, OcrForScannedPagesService, PrismaOcrResultsRepository, StandInBitmapEngine, StandInHandwriting, PluggableOcrEnginesService, PrismaPluggableOcrEnginesRepository, offlineAdapter, defaultProbes, EncryptedDocumentStorage, DerivedTenantKeys, AesSecretSealer, DocumentOperationsService, PrismaDocumentOperationsRepository, IngestByReferenceService, parseAllowedHosts, DuplicateDetectionService, ClientSuppliedMetadataTagsService, ProcessingProfileSelectionService, LargeFileResumableUploadService, PLATFORM_MAX_FILE_BYTES, PrismaLargeFileResumableUploadRepository, LocalDocumentStorage, PrismaClientSuppliedMetadataTagsRepository, PrismaProcessingStatusTrackingRepository, PrismaSingleFileUploadRepository, ProcessingStatusTrackingService, SingleFileUploadService } from '@pdf/documents';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { ApiKeysOauthClientsService, ApiVersioningBackwardCompatibilityService, IdempotencyRateLimitHeadersService, DeveloperPortalDocsService, PrismaDeveloperPortalDocsRepository, PrismaCredentialsRepository } from '@pdf/developer';
import { DeveloperPortalDocsController } from '../controllers/developer/developer-portal-docs.controller';
import { SingleFileUploadController } from '../controllers/documents/single-file-upload.controller';
import { ProcessingStatusTrackingController } from '../controllers/documents/processing-status-tracking.controller';
import { ProcessingProfileSelectionController } from '../controllers/documents/processing-profile-selection.controller';
import { LargeFileResumableUploadController } from '../controllers/documents/large-file-resumable-upload.controller';
import { ClientSuppliedMetadataTagsController } from '../controllers/documents/client-supplied-metadata-tags.controller';
import { ApiVersioningBackwardCompatibilityController } from '../controllers/developer/api-versioning-backward-compatibility.controller';
import { IdempotencyRateLimitHeadersController } from '../controllers/developer/idempotency-rate-limit-headers.controller';
import { ApiKeysOauthClientsController } from '../controllers/developer/api-keys-oauth-clients.controller';
import { AuditTrailService, AuditWriter, PrismaAuditTrailRepository, PrismaProcessingAnalyticsRepository, ProcessingAnalyticsService } from '@pdf/audit-analytics';
import { ProcessingAnalyticsController } from '../controllers/audit-analytics/processing-analytics.controller';
import { AuditTrailController } from '../controllers/audit-analytics/audit-trail.controller';
import type { PrismaClient } from '@pdf/db';
import { RequestValidator, StateGuard } from '@pdf/security';
import { pipelineOfProfile, effectiveSettings, EvaluationQualityBenchmarksService, GuardrailsService, PrismaGuardrailsRepository, PredefinedPipelinesService, PrismaPredefinedPipelinesRepository, ConfigurablePipelinesService, PrismaConfigurablePipelinesRepository, AsynchronousJobProcessingService, PrismaAsynchronousJobProcessingRepository, ErrorHandlingRetryService, PrismaErrorHandlingRetryRepository, PrioritySchedulingService, PrismaPrioritySchedulingRepository, ConditionalRoutingService, PrismaConditionalRoutingRepository, ProcessingLogsService, PrismaProcessingLogsRepository, PrismaEvaluationQualityBenchmarksRepository, TokenCostTrackingService, PrismaTokenCostTrackingRepository, PromptLibraryVersioningService, PrismaPromptLibraryVersioningRepository, ModelRoutingFallbackService, OnPremisePrivateModelsRules, PrismaModelRoutingFallbackRepository, MultiProviderSupportService, PrismaMultiProviderSupportRepository, BringYourOwnKeysModelsService, DataIsolationRules, DataResidencyService, IsolationTiersService, PrismaTenantKeysRepository, PrismaTenantOnboardingRepository, PrismaSubTenantsWorkspacesRepository, PrismaTenantSettingsRepository, SubTenantsWorkspacesService, TenantLevelConfigurationService, TenantOnboardingService } from '@pdf/tenancy';
import { ApplicationAuthenticationService, FineGrainedPermissionsService, CurrentUserService, HostRoleMapService, KeyRing, SecretKey, SecureLinksService, PrismaSecureLinksRepository, NetworkAccessService, PrismaApplicationKeysRepository, PrismaSecuritySettingsRepository, SecuritySettingsService, PrismaHostRoleMapRepository, PrismaRoleBasedAccessControlRepository, RoleBasedAccessControlService } from '@pdf/identity';
import type { OnboardingSettings } from '@pdf/tenancy';
import { BringYourOwnKeysModelsController } from '../controllers/tenancy/bring-your-own-keys-models.controller';
import { DataResidencyController } from '../controllers/tenancy/data-residency.controller';
import { ApplicationAuthenticationController } from '../controllers/identity/application-authentication.controller';
import { FineGrainedPermissionsController } from '../controllers/identity/fine-grained-permissions.controller';
import { HostRoleMapController } from '../controllers/identity/host-role-map.controller';
import { EvaluationQualityBenchmarksController } from '../controllers/tenancy/evaluation-quality-benchmarks.controller';
import { TokenCostTrackingController } from '../controllers/tenancy/token-cost-tracking.controller';
import { PromptLibraryVersioningController } from '../controllers/tenancy/prompt-library-versioning.controller';
import { GuardrailsController } from '../controllers/tenancy/guardrails.controller';
import { AsynchronousJobProcessingController } from '../controllers/tenancy/asynchronous-job-processing.controller';
import { ErrorHandlingRetryController } from '../controllers/tenancy/error-handling-retry.controller';
import { PrioritySchedulingController } from '../controllers/tenancy/priority-scheduling.controller';
import { ConditionalRoutingController } from '../controllers/tenancy/conditional-routing.controller';
import { ProcessingLogsController } from '../controllers/tenancy/processing-logs.controller';
import { HealthStatusViewController } from '../controllers/admin-console-api/health-status-view.controller';
import { HealthStatusViewService, PrismaHealthStatusViewRepository } from '@pdf/admin-console-api';
import { PlansEntitlementsService, PrismaPlansEntitlementsRepository, PrismaQuotasLimitsRepository, QuotasLimitsService, PrismaUsageMeteringRepository, UsageMeteringService, LicenceManagementOnPremiseService, PrismaLicenceManagementRepository, UsageReportsExportService, PrismaUsageReportsExportRepository } from '@pdf/plans-usage';
import { UsageReportsExportController } from '../controllers/plans-usage/usage-reports-export.controller';
import { LicenceManagementOnPremiseController } from '../controllers/plans-usage/licence-management-on-premise.controller';
import { UsageMeteringController } from '../controllers/plans-usage/usage-metering.controller';
import { QuotasLimitsController } from '../controllers/plans-usage/quotas-limits.controller';
import { PlansEntitlementsController } from '../controllers/plans-usage/plans-entitlements.controller';
import { ConfigurablePipelinesController } from '../controllers/tenancy/configurable-pipelines.controller';
import { PredefinedPipelinesController } from '../controllers/tenancy/predefined-pipelines.controller';
import { ModelRoutingFallbackController } from '../controllers/tenancy/model-routing-fallback.controller';
import { MultiProviderSupportController } from '../controllers/tenancy/multi-provider-support.controller';
import { SecureLinksController } from '../controllers/identity/secure-links.controller';
import { TestModeProviderProbe } from '../test-mode/test-provider-probe';
import { TestModeDocuments } from '../test-mode/test-documents';
import { UserIdentityFederationController } from '../controllers/identity/user-identity-federation.controller';
import { RoleBasedAccessControlController } from '../controllers/identity/role-based-access-control.controller';
import { TestModeUsers } from '../test-mode/test-users';
import { TestModeApplicationKeys } from '../test-mode/test-application-keys';
import { IsolationTiersController } from '../controllers/tenancy/isolation-tiers.controller';
import { SubTenantsWorkspacesController } from '../controllers/tenancy/sub-tenants-workspaces.controller';
import { TenantLevelConfigurationController } from '../controllers/tenancy/tenant-level-configuration.controller';
import { TenantOnboardingController } from '../controllers/tenancy/tenant-onboarding.controller';
import { AccessGuard } from '../guards/access.guard';
import { NetworkAwareGuard } from '../guards/network-aware.guard';
import { HttpRouter } from '../http/http-router';
import { IdempotencyInterceptor } from '../interceptors/idempotency.interceptor';
import { ConsoleSecurityLog, InMemoryExportQueue, InMemoryIdempotencyStore, InMemoryKeyService, InMemoryTokenIssuer, InMemoryUserSessions } from '../test-mode/in-memory-stores';
import { TestModeSessions } from '../test-mode/test-session-verifier';
import type { TestTokens } from '../test-mode/test-session-verifier';

/** The plan the test environment offers (HLD test data set T4). */
export const TEST_PLAN_ID = '11111111-1111-4111-8111-111111111111';
const TEST_SETTINGS: OnboardingSettings = { availableRegions: ['in-mumbai', 'in-hyderabad', 'on-premise'], availableTiers: ['shared', 'dedicated_db'], deletionWaitDays: 30 };
const AUDIT_SETTINGS = { retentionDays: 365, failureThreshold: 5, windowSeconds: 300, alertOwner: 'security-owner' };

export interface ComposeInput { environment: string; /** Folder where uploaded documents are kept until object storage is built. */ documentStorageDir?: string; db: PrismaClient; tokens: TestTokens; testClientSecret?: string; /** The public key of the solution provider that checks licence keys (not a secret). */ licencePublicKey?: string; /** The platform key that seals passwords kept for the worker (SECRET_CIPHER_KEY); the test environment has its own. */ sealKey?: string; /** The platform key that locks stored documents (DOCUMENT_STORAGE_KEY, 16 characters or more); the test environment has its own. */ storageKey?: string }

/** Checks the platform runs once when it starts; each answers a message to log. */
export const STARTUP_CHECKS = new WeakMap<HttpRouter, Array<() => Promise<string>>>();

export function composePlatformApi(input: ComposeInput): HttpRouter {
  if (input.environment !== 'test') throw new Error('PLATFORM_API_NOT_WIRED: sign-in and the audit table are not built yet; start with APP_ENV=test');
  const sessions = new TestModeSessions(input.environment, input.tokens);
  const log = new ConsoleSecurityLog();
  const trail = new PrismaAuditTrailRepository(input.db);
  const audit = new AuditWriter(trail, log, AUDIT_SETTINGS);
  const idempotency = new IdempotencyInterceptor(new InMemoryIdempotencyStore());
  const isolation = new DataIsolationRules(audit);
  const tenants = new PrismaTenantOnboardingRepository(input.db);
  const onboarding = new TenantOnboardingService(tenants, new RequestValidator(), audit, idempotency, new StateGuard(), isolation, TEST_SETTINGS);
  const configuration = new TenantLevelConfigurationService(tenants, new PrismaTenantSettingsRepository(input.db), new RequestValidator(), audit, idempotency, isolation, new InMemoryExportQueue());
  const workspaces = new SubTenantsWorkspacesService(new PrismaSubTenantsWorkspacesRepository(input.db), tenants, new RequestValidator(), audit, idempotency, isolation);
  const tiers = new IsolationTiersService(tenants, new RequestValidator(), audit, idempotency, TEST_SETTINGS);
  const keysService = new BringYourOwnKeysModelsService(tenants, new PrismaTenantKeysRepository(input.db), new InMemoryKeyService(), new RequestValidator(), audit, idempotency);
  const residency = new DataResidencyService(tenants, new RequestValidator(), audit, idempotency, TEST_SETTINGS);
  const applicationKeys = new TestModeApplicationKeys(input.environment, input.testClientSecret ?? '', new PrismaApplicationKeysRepository(input.db));
  const tenantStatus = { statusOf: async (id: string) => (await tenants.find(id))?.status };
  const applicationAuth = new ApplicationAuthenticationService(applicationKeys, tenantStatus, new InMemoryTokenIssuer(), new RequestValidator(), audit);
  const users = new TestModeUsers(input.environment, new PrismaRoleBasedAccessControlRepository(input.db));
  const permissions = new FineGrainedPermissionsService(users, tenantStatus, new RequestValidator(), audit);
  const hostRoleMap = new HostRoleMapService(new PrismaHostRoleMapRepository(input.db), users, tenantStatus, new RequestValidator(), audit, idempotency);
  const settingsRepo = new PrismaSecuritySettingsRepository(input.db);
  const securitySettings = new SecuritySettingsService(settingsRepo, tenantStatus, new RequestValidator(), audit, idempotency);
  const currentUser = new CurrentUserService(users);
  const linkRing = new KeyRing([new SecretKey('link-1', randomBytes(32))], 'link-1');
  const secureLinks = new SecureLinksService(new PrismaSecureLinksRepository(input.db), new TestModeDocuments(input.environment), linkRing, tenantStatus, new RequestValidator(), audit, idempotency);
  const rbac = new RoleBasedAccessControlService(users, tenantStatus, new InMemoryUserSessions(), new RequestValidator(), audit, idempotency);
  const guard = new NetworkAwareGuard(new AccessGuard(sessions, sessions, log, []), new NetworkAccessService(settingsRepo, audit));
  const first = new TenantOnboardingController(guard, onboarding);
  const second = new TenantLevelConfigurationController(guard, configuration);
  const third = new SubTenantsWorkspacesController(guard, workspaces);
  const fourth = new IsolationTiersController(guard, tiers);
  const fifth = new BringYourOwnKeysModelsController(guard, keysService);
  const sixth = new DataResidencyController(guard, residency);
  const seventh = new ApplicationAuthenticationController(applicationAuth);
  const eighth = new RoleBasedAccessControlController(guard, rbac);
  const ninth = new FineGrainedPermissionsController(guard, permissions);
  const tenth = new HostRoleMapController(guard, hostRoleMap);
  const eleventh = new UserIdentityFederationController(guard, securitySettings, currentUser);
  const twelfth = new SecureLinksController(guard, secureLinks);
  const providersService = new MultiProviderSupportService(new PrismaMultiProviderSupportRepository(input.db), new InMemoryKeyService(), new TestModeProviderProbe(), new RequestValidator(), audit, idempotency);
  const thirteenth = new MultiProviderSupportController(guard, providersService);
  const providerRepo = new PrismaMultiProviderSupportRepository(input.db);
  const privateModels = new OnPremisePrivateModelsRules(new PrismaTenantSettingsRepository(input.db), audit);
  const routingService = new ModelRoutingFallbackService(new PrismaModelRoutingFallbackRepository(input.db), providerRepo, { privateOnly: (id) => privateModels.privateOnly(id), statusOf: tenantStatus.statusOf }, new RequestValidator(), audit, idempotency);
  const fourteenth = new ModelRoutingFallbackController(guard, routingService);
  const promptService = new PromptLibraryVersioningService(new PrismaPromptLibraryVersioningRepository(input.db), { statusOf: tenantStatus.statusOf }, new RequestValidator(), audit, idempotency);
  const fifteenth = new PromptLibraryVersioningController(guard, promptService);
  // Usage metering is not built yet (module USG): until it is, the cost stays in the call records and nothing is passed on.
  const costService = new TokenCostTrackingService(new PrismaTokenCostTrackingRepository(input.db), providerRepo, { addAiUsage: async () => undefined }, new RequestValidator(), audit);
  const sixteenth = new TokenCostTrackingController(guard, costService);
  const evaluationService = new EvaluationQualityBenchmarksService(new PrismaEvaluationQualityBenchmarksRepository(input.db), new PrismaPromptLibraryVersioningRepository(input.db), providerRepo, { privateOnly: (id) => privateModels.privateOnly(id), statusOf: tenantStatus.statusOf }, new RequestValidator(), audit, idempotency);
  const seventeenth = new EvaluationQualityBenchmarksController(guard, evaluationService);
  const guardrailsService = new GuardrailsService(new PrismaGuardrailsRepository(input.db), { statusOf: tenantStatus.statusOf }, new RequestValidator(), audit, idempotency);
  const eighteenth = new GuardrailsController(guard, guardrailsService);
  // The document modules and the queue are not built yet: until they are, any valid document identifier is accepted and the queued jobs wait in the database.
  const pipelinesService = new PredefinedPipelinesService(new PrismaPredefinedPipelinesRepository(input.db), { exists: async () => true }, { enqueue: async () => undefined }, { statusOf: tenantStatus.statusOf }, new RequestValidator(), audit, idempotency);
  const nineteenth = new PredefinedPipelinesController(guard, pipelinesService);
  // Uploads: the bytes go to a folder (stand-in for object storage) and the job is made by the pipeline service on the ready-made pipeline the profile names.
  const startJob = async (caller: Parameters<typeof pipelinesService.runPipeline>[0], documentId: string, profile: string, key?: string): Promise<{ jobId: string }> => {
    const pipeline = pipelineOfProfile(profile);
    if (!pipeline) throw new Error('PIPELINE_NOT_FOUND');
    const run = await pipelinesService.runPipeline(caller, { pipeline_id: pipeline.id }, { document_ids: [documentId] }, key ? `upload:${key}` : undefined);
    return { jobId: run.jobs[0].jobId };
  };
  // What the tenant settings say about uploads: default profile, largest file, modules switched on.
  const tenantSettingsRepo = new PrismaTenantSettingsRepository(input.db);
  const ingestionSettings = { of: async (tenantId: string) => { const v = effectiveSettings(await tenantSettingsRepo.find(tenantId)).values; return { defaultProfile: v.default_profile, maxUploadBytes: Math.min(PLATFORM_MAX_FILE_BYTES, v.max_upload_mb * 1024 * 1024), enabledModules: v.enabled_modules, duplicatePolicy: v.duplicate_policy, reuseDuplicateResults: v.reuse_duplicate_results, allowedHosts: parseAllowedHosts(v.allowed_source_hosts), maxBatchFiles: v.max_batch_files, maxBatchBytes: v.max_batch_mb * 1024 * 1024, maxPages: v.max_pages, conformanceStandards: v.conformance_standards === 'none' ? [] : v.conformance_standards.split(','), conformanceBlock: v.conformance_block }; } };
  const documentsRepo = new PrismaSingleFileUploadRepository(input.db);
  const duplicates = new DuplicateDetectionService(documentsRepo);
  const documentStorage = new EncryptedDocumentStorage(new LocalDocumentStorage(input.documentStorageDir ?? join(tmpdir(), 'pdfi-documents')), new DerivedTenantKeys(input.storageKey ?? 'test-only-document-storage-key'), audit);
  const templatesRepo = new PrismaTemplatesRepository(input.db);
  const uploadService = new SingleFileUploadService(documentsRepo, documentStorage, { start: startJob }, tenantStatus, new RequestValidator(), audit, idempotency, ingestionSettings, duplicates, new TestModePdfOpener(input.environment), new TestModeMalwareScanner(input.environment));
  const thirtyEighth = new SingleFileUploadController(guard, uploadService);
    const forty1st = new LargeFileResumableUploadController(guard, new LargeFileResumableUploadService(new PrismaLargeFileResumableUploadRepository(input.db), documentsRepo, documentStorage, { start: startJob }, ingestionSettings, tenantStatus, new RequestValidator(), audit, idempotency, duplicates));
  const forty4th = new BulkBatchUploadController(guard, new BulkBatchUploadService(new PrismaBulkBatchUploadRepository(input.db), documentsRepo, documentStorage, { start: startJob }, new ProcessingStatusTrackingService(new PrismaProcessingStatusTrackingRepository(input.db), new RequestValidator(), audit), tenantStatus, new RequestValidator(), audit, idempotency, ingestionSettings, duplicates));
  const forty3rd = new IngestByReferenceController(guard, new IngestByReferenceService(documentsRepo, new PrismaProcessingStatusTrackingRepository(input.db), documentStorage, { start: startJob }, new TestModeDocumentFetcher(input.environment), tenantStatus, new RequestValidator(), audit, idempotency, ingestionSettings, duplicates, new TestModePdfOpener(input.environment), new TestModeMalwareScanner(input.environment)));
  // The merge or split itself is done by a worker that is not built yet: the request is kept and queued.
  const operationsRepo = new PrismaDocumentOperationsRepository(input.db);
  const fortyFifth = new MergeSplitController(guard, new MergeSplitService(operationsRepo, documentsRepo, tenantStatus, new RequestValidator(), audit, idempotency));
  const fortySixth = new PageOperationsController(guard, new PageOperationsService(operationsRepo, documentsRepo, tenantStatus, audit, idempotency), new DocumentOperationsService(operationsRepo));
  const fortySeventh = new CompressionOptimisationController(guard, new CompressionOptimisationService(operationsRepo, documentsRepo, tenantStatus, new RequestValidator(), audit, idempotency));
  const fortyEighth = new WatermarkStampingController(guard, new WatermarkStampingService(operationsRepo, documentsRepo, tenantStatus, audit, idempotency));
  const fortyNinth = new PasswordProtectionController(guard, new PasswordProtectionService(operationsRepo, documentsRepo, tenantStatus, audit, idempotency, new AesSecretSealer(input.sealKey ?? 'test-only-sealing-key-not-secret')));
  const fiftieth = new OutlineController(guard, new OutlineService(operationsRepo, documentsRepo, tenantStatus, audit, idempotency));
  const fiftyFirst = new FlattenController(guard, new FlattenService(operationsRepo, documentsRepo, tenantStatus, audit, idempotency));
  const fiftySecond = new PdfaController(guard, new PdfaService(operationsRepo, documentsRepo, tenantStatus, audit, idempotency));
  const fiftyThird = new RenderController(guard, new RenderService(operationsRepo, documentsRepo, tenantStatus, audit, idempotency));
  const catalogueRepo = new PrismaDocumentCatalogueRepository(input.db);
  const fiftyFourth = new DocumentCatalogueController(guard, new DocumentCatalogueService(catalogueRepo, documentsRepo, new PrismaProcessingStatusTrackingRepository(input.db), tenantStatus, new RequestValidator(), audit));
  const fiftySixth = new DocumentLifecycleStatesController(guard, new DocumentLifecycleStatesService(new PrismaDocumentLifecycleStatesRepository(input.db), tenantStatus, new RequestValidator(), audit));
  const fiftySeventh = new RetentionLegalHoldController(guard, new RetentionLegalHoldService(new PrismaRetentionLegalHoldRepository(input.db), tenantStatus, new RequestValidator(), audit, { of: async (tenantId: string) => ({ documentYears: effectiveSettings(await tenantSettingsRepo.find(tenantId)).values.document_retention_years }) }, documentStorage));
  const fiftyEighth = new SoftDeleteRestoreController(guard, new SoftDeleteRestoreService(new PrismaSoftDeleteRestoreRepository(input.db), new PrismaRetentionLegalHoldRepository(input.db), tenantStatus, new RequestValidator(), audit, idempotency, { of: async (tenantId: string) => ({ days: effectiveSettings(await tenantSettingsRepo.find(tenantId)).values.restore_window_days }) }, documentStorage));
  const storageBackends = new PluggableStorageBackendsService(new PrismaPluggableStorageBackendsRepository(input.db), defaultProbes(input.documentStorageDir ?? join(tmpdir(), 'pdfi-documents')), new AesSecretSealer(input.sealKey ?? 'test-only-sealing-key-not-secret'), new RequestValidator(), audit, idempotency);
  const fiftyNinth = new PluggableStorageBackendsController(guard, storageBackends);
  const textExtraction = new TextExtractionService(new PrismaTextExtractionRepository(input.db), documentsRepo, documentStorage, new NativePdfReader(), tenantStatus, new RequestValidator(), audit);
  const sixtieth = new TextExtractionController(guard, textExtraction);
  const sixtyFirst = new LayoutAnalysisController(guard, new LayoutAnalysisService(textExtraction));
  const ocrEngine = new StandInBitmapEngine();
  const ocrEngines = new PluggableOcrEnginesService(new PrismaPluggableOcrEnginesRepository(input.db), [offlineAdapter(ocrEngine)], new AesSecretSealer(input.sealKey ?? 'test-only-sealing-key-not-secret'), new RequestValidator(), audit, idempotency, { of: async (tenantId: string) => { const v = effectiveSettings(await tenantSettingsRepo.find(tenantId)).values; return { engine: v.ocr_engine, allowCloud: v.ocr_allow_cloud }; } });
  const sixtyThird = new PluggableOcrEnginesController(guard, ocrEngines);
  const layoutReader = new LayoutAnalysisService(textExtraction);
  const structureModel = new StandInStructureModel();
  const structureSettings = { of: async (tenantId: string) => { const v = effectiveSettings(await tenantSettingsRepo.find(tenantId)).values; return { aiLimit: v.structure_ai_limit, chunks: { size: v.structure_chunk_pages, overlap: v.structure_chunk_overlap, retries: v.structure_chunk_retries }, flagBelowPercent: v.structure_flag_below, learning: v.structure_learning }; } };
  const structureLessons = new PrismaStructureLessonsRepository(input.db);
  const structureVersions = new PrismaStructureVersionsRepository(input.db);
  const formFields = new FormFieldExtractionService(layoutReader, documentsRepo, documentStorage, audit);
  const sixtySeventh = new FormFieldExtractionController(guard, formFields);
  const imageReader = new ImageExtractionService(layoutReader, documentsRepo, documentStorage, new ChartUnderstandingService(new StandInChartModel()), new BarcodeReadingService(), audit);
  const sixtySixth = new ImageExtractionController(guard, imageReader);
  const tableReader = new TableExtractionService(layoutReader, audit);
  const sixtyFifth = new TableExtractionController(guard, tableReader);
  const structuredOutput = new StructuredOutputService(layoutReader, new LargeDocumentService(layoutReader, structureModel), structureSettings, undefined, structureVersions, structureLessons);
  const sixtyFourth = new StructuredOutputController(guard, structuredOutput, new StructureRegenerationService(operationsRepo, documentsRepo, tenantStatus, new RequestValidator(), audit, idempotency, layoutReader, structureVersions, { rules: null, [structureModel.id]: structureModel }, structureModel.id, structureSettings, undefined, new PrismaStructureProfilesRepository(input.db), structureLessons));
  const sixtyEighth = new DocumentClassificationController(guard, new DocumentInsightsService(layoutReader, new DocumentClassificationService(new StandInClassifier(), audit), new DocumentSummarisationService(new StandInSummariser(), structuredOutput), new EntityExtractionService(new StandInEntityExtractor(), structuredOutput), operationsRepo, documentsRepo, tenantStatus, audit, idempotency, { translation: new TranslationService(new StandInTranslator(), structuredOutput, audit), keyPoints: new KeyPointsService(new StandInKeyPointsModel(), structuredOutput, audit), rewrite: new RewriteService(new StandInRewriter(), structuredOutput, audit) }));
  const sixtyNinth = new SchemaExtractionController(guard, new SchemaExtractionService(new StandInExtractionModel(), layoutReader, structuredOutput, audit));
  const aiMasking = new AiMaskingService(new PrismaRedactionTypesRepository(input.db), audit);
  const seventieth = new QuestionAnsweringController(guard, new QuestionAnsweringService(new StandInQuestionModel(), layoutReader, structuredOutput, audit, aiMasking));
  const collectionsRepo = new PrismaCollectionsRepository(input.db);
  const searching = new FullTextSearchService({ list: (t, q) => catalogueRepo.list(t, q), find: (t, id) => documentsRepo.find(t, id) }, structuredOutput, audit, undefined, undefined, collectionsRepo);
  const seventySecond = new FullTextSearchController(guard, searching);
  const seventyFourth = new CollectionChatController(guard, new CollectionChatService(searching, new StandInQuestionModel(), audit, aiMasking));
  const seventyFifth = new DocumentComparisonController(guard, new DocumentComparisonService(documentsRepo, new PrismaVersionManagementRepository(input.db), documentStorage, new NativePdfReader(), new PrismaComparisonsRepository(input.db), audit, new StandInChangeSummaryModel()));
  const reviewsRepo = new PrismaReviewsRepository(input.db);
  const reviewStructure = new ReviewStructureService(documentsRepo, structuredOutput, reviewsRepo, audit);
  const seventySixth = new ReviewController(guard, reviewStructure, new ReviewEditingService(documentsRepo, reviewsRepo, audit), new ReviewNodeOperationsService(documentsRepo, reviewsRepo, audit), new ReviewQueueService({ documents: documentsRepo, catalogue: catalogueRepo, opener: reviewStructure, reviews: reviewsRepo, settings: structureSettings, audit }), new ReviewApprovalService(documentsRepo, reviewsRepo, { of: async (tenantId: string) => ({ approvalLevels: effectiveSettings(await tenantSettingsRepo.find(tenantId)).values.review_approval_levels }) }, audit), new ReviewHistoryService(documentsRepo, reviewsRepo, audit), new ReviewCorrectionService(documentsRepo, reviewsRepo, { tables: async (who, documentId) => (await tableReader.getContentTables(who, { document_id: documentId }, {})).tables, fields: async (who, documentId) => { const f = await formFields.getContentFields(who, { document_id: documentId }, {}); return { fields: f.fields, pairs: f.pairs }; } }, audit));
  const publishable: PublishableSource = { find: async (tenantId, id) => { const d = await documentsRepo.find(tenantId, id); const r = d && d.tenantId === tenantId ? await reviewsRepo.find(tenantId, d.id) : undefined; return r ? { documentId: r.documentId, version: r.version, revision: r.revision, status: r.status } : undefined; } };
  const seventySeventh = new PublishUnpublishController(guard, new PublishUnpublishService(publishable, new PrismaPublicationsRepository(input.db), audit));
  const seventyEighth = new AudienceAccessRulesController(guard, new AudienceAccessRulesService(publishable, new PrismaAudienceRepository(input.db), audit));
  const seventyNinth = new ScheduledPublishingExpiryController(guard, new ScheduledPublishingExpiryService(publishable, new PrismaScheduleRepository(input.db), { of: async (tenantId: string) => effectiveSettings(await tenantSettingsRepo.find(tenantId)).values.time_zone }, audit));
  const eightieth = new DownloadExportControlsController(guard, new DownloadExportControlsService(publishable, new PrismaControlsRepository(input.db), audit));
  const publishedContent: PublishedContent = { find: async (tenantId, id) => { const d = await documentsRepo.find(tenantId, id); const r = d && d.tenantId === tenantId ? await reviewsRepo.find(tenantId, d.id) : undefined; return d && r ? { status: r.status, version: r.version, revision: r.revision, title: d.title, nodes: r.nodes.filter((n) => !n.removed).map((n) => ({ id: n.id, parentId: n.parentId, level: n.level, order: n.order, number: n.number, title: n.title, text: n.text, page: n.source ? n.source.page : null })) } : undefined; } };
  const viewerTheme: ThemeSource = { of: async (tenantId) => { const v = effectiveSettings(await tenantSettingsRepo.find(tenantId)).values; return { textColour: v.viewer_text_colour, backgroundColour: v.viewer_background_colour, font: v.viewer_font, logoUrl: v.viewer_logo_url, productName: v.product_name, mainColour: v.main_colour }; } };
  const publishedGate = new PublishedGate(new PrismaPublicationsRepository(input.db), new PrismaScheduleRepository(input.db), new AudienceAccessRulesService(publishable, new PrismaAudienceRepository(input.db), audit), audit);
  const publishedControls = new DownloadExportControlsService(publishable, new PrismaControlsRepository(input.db), audit);
  const eighty1st = new ReadPublishedDocumentController(guard, new ReadPublishedDocumentService(publishedGate, publishedContent, publishedControls, viewerTheme));
  const publishedFiles: PublishedFileSource = { find: async (tenantId, id) => { const d = await documentsRepo.find(tenantId, id); const r = d && d.tenantId === tenantId ? await reviewsRepo.find(tenantId, d.id) : undefined; return d && r ? { status: r.status, version: r.version, revision: r.revision, name: d.originalName, contentType: d.contentType, read: () => documentStorage.read(tenantId, d.storageKey) } : undefined; } };
  const eighty3rd = new ExportStructuredOutputController(guard, new ExportStructuredOutputService(documentsRepo, new ExportContentSource(reviewsRepo, structuredOutput, { tables: async (who, id) => (await tableReader.getContentTables(who, { document_id: id }, {})).tables, pictures: async (who, id) => { const r = await imageReader.getContentImages(who, { document_id: id }, { previews: 'false', charts: 'true' }); return [...r.images.map((i) => ({ kind: 'picture' as const, page: i.page })), ...r.charts.map((k) => ({ kind: 'chart' as const, page: k.page }))]; } }), new PrismaExportsRepository(input.db), documentStorage, audit, undefined, { allowed: async (tenantId: string) => effectiveSettings(await tenantSettingsRepo.find(tenantId)).values.allow_draft_assembly }));
  const eighty5th = new TemplateBasedPdfGenerationController(guard, new DocumentTemplatesService(templatesRepo, audit), new TemplateBasedPdfGenerationService(templatesRepo, uploadService, documentsRepo, audit));
  const eighty4th = new ConvertToPdfController(guard, new ConvertToPdfService(uploadService, audit));
  const eighty2nd = new DownloadPublishedFileController(guard, new DownloadPublishedFileService(publishedGate, publishedFiles, publishedControls, audit));
  const seventyThird = new SearchCollectionsController(guard, new SearchCollectionsService(collectionsRepo, documentsRepo, audit));
  const seventyFirst = new FeedbackAnalyticsController(guard, new FeedbackAnalyticsService(new StandInFeedbackModel(), layoutReader, structuredOutput, audit));
  const sixtySecond = new OcrForScannedPagesController(guard, new OcrForScannedPagesService(textExtraction, new PrismaOcrResultsRepository(input.db), documentsRepo, documentStorage, ocrEngine, { of: async (tenantId: string) => ({ languages: effectiveSettings(await tenantSettingsRepo.find(tenantId)).values.ocr_languages.split(','), flagBelow: effectiveSettings(await tenantSettingsRepo.find(tenantId)).values.ocr_flag_below }) }, audit, new StandInHandwriting(ocrEngine), ocrEngines));
  const versionService = new VersionManagementService(new PrismaVersionManagementRepository(input.db), documentsRepo, documentStorage, { start: startJob }, tenantStatus, new RequestValidator(), audit, idempotency, ingestionSettings, new TestModePdfOpener(input.environment), new TestModeMalwareScanner(input.environment));
  const fiftyFifth = new VersionManagementController(guard, versionService);
  const redactionTypesRepo = new PrismaRedactionTypesRepository(input.db);
  const redactionsRepo = new PrismaRedactionsRepository(input.db);
  const eighty6th = new PiiSensitiveDataDetectionController(guard, new PiiSensitiveDataDetectionService(documentsRepo, structuredOutput, redactionsRepo, redactionTypesRepo, audit), new RedactionTypesService(redactionTypesRepo, audit));
  const eighty7th = new RedactionController(guard, new RedactionService(documentsRepo, structuredOutput, redactionsRepo, { addVersion: async (who, id, file, key) => { const r = await versionService.createDocumentVersion(who, { document_id: id }, { fields: {}, file }, key); return { version: r.version.version }; } }, { required: async (tenantId: string) => effectiveSettings(await tenantSettingsRepo.find(tenantId)).values.require_redaction_review }, audit));
  const trustedRepo = new PrismaTrustedAuthoritiesRepository(input.db);
  const eighty8th = new DigitalSignatureVerificationController(guard, new DigitalSignatureVerificationService(documentsRepo, documentStorage, trustedRepo, audit), new TrustedAuthoritiesService(trustedRepo, audit));
  const signingSealer = new AesSecretSealer(input.sealKey ?? 'test-only-sealing-key-not-secret');
  const identitiesRepo = new PrismaSigningIdentitiesRepository(input.db);
  const eighty9th = new DigitalESigningController(guard, new DocumentSigningService(documentsRepo, documentStorage, identitiesRepo, signingSealer, { addVersion: async (who, id, file, key) => { const r = await versionService.createDocumentVersion(who, { document_id: id }, { fields: {}, file }, key); return { version: r.version.version }; } }, audit), new SigningIdentitiesService(identitiesRepo, signingSealer, audit));
  const feedbackTypes = new FeedbackTypesService(new PrismaFeedbackTypesRepository(input.db), audit);
  const ninety1st = new FeedbackTypesController(guard, feedbackTypes);
  const feedbackPublications = new PrismaPublicationsRepository(input.db);
  const feedbackItems = new PrismaFeedbackItemsRepository(input.db); const feedbackStatuses = new PrismaFeedbackStatusesRepository(input.db); const feedbackReplies = new PrismaFeedbackRepliesRepository(input.db);
  const statusWorkflow = new StatusWorkflowService(feedbackItems, feedbackStatuses, audit);
  const ninety2nd = new AnchoredFeedbackController(guard, new AnchoredFeedbackService(feedbackDocumentSource(documentsRepo, structuredOutput, async (tenantId, id) => (await feedbackPublications.find(tenantId, id))?.status === 'published'), feedbackTypes, feedbackItems, audit, undefined, (tenantId) => statusWorkflow.initialKey(tenantId)));
  const ninety3rd = new AdminFeedbackConsoleController(guard, new AdminFeedbackConsoleService(feedbackItems, feedbackReplies, feedbackStatuses, audit));
  const ninety5th = new StatusWorkflowController(guard, statusWorkflow); const ninety4th = new ThreadedRepliesController(guard, new ThreadedRepliesService(feedbackItems, feedbackReplies, audit));
  const ninetieth = new ConsentDataProtectionControlsController(guard, new DataSubjectRequestsService(listerOf(catalogueRepo), structuredOutput, { addVersion: async (who, id, file, key) => { const r = await versionService.createDocumentVersion(who, { document_id: id }, { fields: {}, file }, key); return { version: r.version.version }; } }, new PrismaSubjectRequestsRepository(input.db), audit));
  const forty2nd = new ProcessingProfileSelectionController(guard, new ProcessingProfileSelectionService(ingestionSettings));
  const configurableService = new ConfigurablePipelinesService(new PrismaConfigurablePipelinesRepository(input.db), { statusOf: tenantStatus.statusOf }, new RequestValidator(), audit, idempotency);
  const twentieth = new ConfigurablePipelinesController(guard, configurableService);
  // The tenant setting for step time limits is not built yet: the defaults apply.
  const jobsService = new AsynchronousJobProcessingService(new PrismaAsynchronousJobProcessingRepository(input.db), { overrides: async () => ({}) }, new RequestValidator(), audit);
  const twentyFirst = new AsynchronousJobProcessingController(guard, jobsService);
  // The tenant setting for the keeping time of logs is not built yet: the default applies.
  const logsService = new ProcessingLogsService(new PrismaProcessingLogsRepository(input.db), new PrismaAsynchronousJobProcessingRepository(input.db), { daysOf: async () => undefined }, new RequestValidator(), audit);
  // The tenant setting for retries and the event channel are not built yet: the defaults apply and the failed event goes nowhere.
  const retryService = new ErrorHandlingRetryService(new PrismaErrorHandlingRetryRepository(input.db), { overrides: async () => ({}) }, { enqueue: async () => undefined }, { raise: async () => undefined }, { statusOf: tenantStatus.statusOf }, new RequestValidator(), audit, idempotency, logsService);
  const twentySecond = new ErrorHandlingRetryController(guard, retryService);
  const twentyThird = new PrioritySchedulingController(guard, new PrioritySchedulingService(new PrismaPrioritySchedulingRepository(input.db), new RequestValidator(), audit, idempotency, () => new Date(), logsService));
  const twentyFourth = new ConditionalRoutingController(guard, new ConditionalRoutingService(new PrismaConditionalRoutingRepository(input.db), { statusOf: tenantStatus.statusOf }, new RequestValidator(), audit, idempotency));
  const twentyFifth = new ProcessingLogsController(guard, logsService);
  // The notification channel is not built yet: alerts go nowhere until it is.
  const twentySixth = new HealthStatusViewController(guard, new HealthStatusViewService(new PrismaHealthStatusViewRepository(input.db), new RequestValidator(), audit, { raise: async () => undefined }));
  const plansService = new PlansEntitlementsService(new PrismaPlansEntitlementsRepository(input.db), new RequestValidator(), audit, idempotency, () => new Date(), input.environment === 'test' ? 100_000 : undefined);
  const twentySeventh = new PlansEntitlementsController(guard, plansService);
  // Warnings need the notification channel, which is not built yet: they go nowhere until it is.
  const usageRecords = new PrismaUsageMeteringRepository(input.db);
  const quotasService = new QuotasLimitsService(new PrismaQuotasLimitsRepository(input.db), plansService, new RequestValidator(), audit, idempotency, { warn: async () => undefined }, usageRecords);
  const twentyEighth = new QuotasLimitsController(guard, quotasService);
  // Nothing counts yet: the workers and the intake call `record` of this service when they are built.
  const twentyNinth = new UsageMeteringController(guard, new UsageMeteringService(usageRecords, quotasService, new RequestValidator(), audit));
  // Expiry warnings need the notification channel, which is not built yet: they go nowhere until it is.
  const thirtieth = new LicenceManagementOnPremiseController(guard, new LicenceManagementOnPremiseService(new PrismaLicenceManagementRepository(input.db), input.licencePublicKey, new RequestValidator(), audit, idempotency, { warn: async () => undefined }));
  // The export file is made by a worker that is not built yet; the job is queued on the stand-in queue.
  const thirtyFirst = new UsageReportsExportController(guard, new UsageReportsExportService(new PrismaUsageReportsExportRepository(input.db), usageRecords, new InMemoryExportQueue(), new RequestValidator(), audit, idempotency));
  const thirtySecond = new AuditTrailController(guard, new AuditTrailService(trail, new InMemoryExportQueue(), new RequestValidator(), audit, idempotency));
  const thirtyThird = new ProcessingAnalyticsController(guard, new ProcessingAnalyticsService(new PrismaProcessingAnalyticsRepository(input.db), usageRecords, new RequestValidator(), audit));
  const credentials = new PrismaCredentialsRepository(input.db);
  const thirtyFourth = new ApiKeysOauthClientsController(guard, new ApiKeysOauthClientsService(credentials, new RequestValidator(), audit));
  const thirtyFifth = new ApiVersioningBackwardCompatibilityController(guard, new ApiVersioningBackwardCompatibilityService(new RequestValidator(), audit));
  const requestLimits = { requestsPerMinute: async (tenantId: string) => { const l = (await quotasService.limitsFor(tenantId)).find((x) => x.key === 'api_requests_per_minute'); return l ? { hard: l.hard, soft: l.soft, source: l.hardSource } : undefined; } };
  const thirtyNinth = new ProcessingStatusTrackingController(guard, new ProcessingStatusTrackingService(new PrismaProcessingStatusTrackingRepository(input.db), new RequestValidator(), audit));
  const fortieth = new ClientSuppliedMetadataTagsController(guard, new ClientSuppliedMetadataTagsService(new PrismaClientSuppliedMetadataTagsRepository(input.db), new RequestValidator(), audit, idempotency));
  const thirtySeventh = new DeveloperPortalDocsController(guard, new DeveloperPortalDocsService(new PrismaDeveloperPortalDocsRepository(input.db), new RequestValidator(), audit, idempotency));
  const thirtySixth = new IdempotencyRateLimitHeadersController(guard, new IdempotencyRateLimitHeadersService(requestLimits, credentials, new RequestValidator(), audit));
  const router = new HttpRouter({
    create: (c) => first.create(c), list: (c) => first.list(c), get: (c) => first.get(c), suspend: (c) => first.suspend(c), reactivate: (c) => first.reactivate(c),
    requestDeletion: (c) => first.requestDeletion(c), cancelDeletion: (c) => first.cancelDeletion(c),
    getCurrentTenant: (c) => second.getCurrentTenant(c), updateCurrentTenant: (c) => second.updateCurrentTenant(c),
    createTenantExport: (c) => second.createTenantExport(c), updateTenant: (c) => second.updateTenant(c),
    setIsolationTier: (c) => fourth.setIsolationTier(c), setTenantKeys: (c) => fifth.setTenantKeys(c), setTenantRegion: (c) => sixth.setTenantRegion(c), exchangeCredentials: (c) => seventh.exchangeCredentials(c),
    listRoles: (c) => eighth.listRoles(c), createRole: (c) => eighth.createRole(c), updateRole: (c) => eighth.updateRole(c), deleteRole: (c) => eighth.deleteRole(c),
    getAiCost: (c) => sixteenth.getAiCost(c),
    createBatch: (c) => forty4th.createBatch(c), listBatches: (c) => forty4th.listBatches(c), getBatch: (c) => forty4th.getBatch(c), ingestByReference: (c) => forty3rd.ingestByReference(c), mergeDocuments: (c) => fortyFifth.mergeDocuments(c), splitDocument: (c) => fortyFifth.splitDocument(c), changePages: (c) => fortySixth.changePages(c), getOperation: (c) => fortySixth.getOperation(c), compressDocument: (c) => fortySeventh.compressDocument(c), watermarkDocument: (c) => fortyEighth.watermarkDocument(c), protectDocument: (c) => fortyNinth.protectDocument(c), setDocumentOutline: (c) => fiftieth.setDocumentOutline(c), flattenDocument: (c) => fiftyFirst.flattenDocument(c), convertToPdfa: (c) => fiftySecond.convertToPdfa(c), getPageImage: (c) => fiftyThird.getPageImage(c), listDocuments: (c) => fiftyFourth.listDocuments(c), getDocument: (c) => fiftyFourth.getDocument(c), listDocumentVersions: (c) => fiftyFifth.listDocumentVersions(c), createDocumentVersion: (c) => fiftyFifth.createDocumentVersion(c), getDocumentVersion: (c) => fiftyFifth.getDocumentVersion(c), deleteDocument: (c) => fiftySixth.deleteDocument(c), setLegalHold: (c) => fiftySeventh.setLegalHold(c), releaseLegalHold: (c) => fiftySeventh.releaseLegalHold(c), restoreDocument: (c) => fiftyEighth.restoreDocument(c), listStorageBackends: (c) => fiftyNinth.listStorageBackends(c), updateStorageBackend: (c) => fiftyNinth.updateStorageBackend(c), testStorageBackend: (c) => fiftyNinth.testStorageBackend(c), getContentText: (c) => sixtieth.getContentText(c), getContentLayout: (c) => sixtyFirst.getContentLayout(c), getContentOcr: (c) => sixtySecond.getContentOcr(c), getContentStructure: (c) => sixtyFourth.getContentStructure(c), regenerateStructure: (c) => sixtyFourth.regenerateStructure(c), getContentTables: (c) => sixtyFifth.getContentTables(c), getContentImages: (c) => sixtySixth.getContentImages(c), getContentFields: (c) => sixtySeventh.getContentFields(c), getContentInsights: (c) => sixtyEighth.getContentInsights(c), createInsightRequest: (c) => sixtyEighth.createInsightRequest(c), createSchemaExtraction: (c) => sixtyNinth.createSchemaExtraction(c), askDocument: (c) => seventieth.askDocument(c), analyseFeedback: (c) => seventyFirst.analyseFeedback(c), searchDocuments: (c) => seventySecond.searchDocuments(c), askCollection: (c) => seventyFourth.askCollection(c), listCollections: (c) => seventyThird.listCollections(c), createCollection: (c) => seventyThird.createCollection(c), getCollection: (c) => seventyThird.getCollection(c), updateCollection: (c) => seventyThird.updateCollection(c), deleteCollection: (c) => seventyThird.deleteCollection(c), addToCollection: (c) => seventyThird.addToCollection(c), removeFromCollection: (c) => seventyThird.removeFromCollection(c), compareDocumentVersions: (c) => seventyFifth.compareDocumentVersions(c), getComparison: (c) => seventyFifth.getComparison(c), listQueue: (c) => seventySixth.listQueue(c), getHistory: (c) => seventySixth.getHistory(c), correctExtraction: (c) => seventySixth.correctExtraction(c), approveReview: (c) => seventySixth.approveReview(c), rejectReview: (c) => seventySixth.rejectReview(c), publishDocument: (c) => seventySeventh.publishDocument(c), unpublishDocument: (c) => seventySeventh.unpublishDocument(c), getAudience: (c) => seventyEighth.getAudience(c), setAudience: (c) => seventyEighth.setAudience(c), setSchedule: (c) => seventyNinth.setSchedule(c), getControls: (c) => eightieth.getControls(c), setControls: (c) => eightieth.setControls(c), getPublished: (c) => eighty1st.getPublished(c), getPublishedFile: (c) => eighty2nd.getPublishedFile(c), createDocumentExport: (c) => eighty3rd.createDocumentExport(c), getDocumentExportFile: (c) => eighty3rd.getDocumentExportFile(c), convertToPdf: (c) => eighty4th.convertToPdf(c), createTemplate: (c) => eighty5th.createTemplate(c), listTemplates: (c) => eighty5th.listTemplates(c), generateDocument: (c) => eighty5th.generateDocument(c), createRedaction: (c) => eighty6th.createRedaction(c), verifySignatures: (c) => eighty8th.verifySignatures(c), signDocument: (c) => eighty9th.signDocument(c), createDataSubjectRequest: (c) => ninetieth.createDataSubjectRequest(c), listDataSubjectRequests: (c) => ninetieth.listDataSubjectRequests(c), getDataSubjectRequest: (c) => ninetieth.getDataSubjectRequest(c), createFeedbackType: (c) => ninety1st.createFeedbackType(c), listFeedbackTypes: (c) => ninety1st.listFeedbackTypes(c), updateFeedbackType: (c) => ninety1st.updateFeedbackType(c), createFeedback: (c) => ninety2nd.createFeedback(c), listFeedback: (c) => ninety3rd.listFeedback(c), getFeedback: (c) => ninety3rd.getFeedback(c), createFeedbackReply: (c) => ninety4th.createFeedbackReply(c), editFeedbackReply: (c) => ninety4th.editFeedbackReply(c), listFeedbackStatuses: (c) => ninety5th.listFeedbackStatuses(c), replaceFeedbackStatuses: (c) => ninety5th.replaceFeedbackStatuses(c), setFeedbackStatus: (c) => ninety5th.setFeedbackStatus(c), createSigningIdentity: (c) => eighty9th.createSigningIdentity(c), listSigningIdentities: (c) => eighty9th.listSigningIdentities(c), deleteSigningIdentity: (c) => eighty9th.deleteSigningIdentity(c), createTrustedAuthority: (c) => eighty8th.createTrustedAuthority(c), listTrustedAuthorities: (c) => eighty8th.listTrustedAuthorities(c), deleteTrustedAuthority: (c) => eighty8th.deleteTrustedAuthority(c), addRedactionItems: (c) => eighty7th.addRedactionItems(c), decideRedaction: (c) => eighty7th.decideRedaction(c), applyRedaction: (c) => eighty7th.applyRedaction(c), getRedaction: (c) => eighty6th.getRedaction(c), createRedactionType: (c) => eighty6th.createRedactionType(c), listRedactionTypes: (c) => eighty6th.listRedactionTypes(c), getReview: (c) => seventySixth.getReview(c), editNode: (c) => seventySixth.editNode(c), operateNodes: (c) => seventySixth.operateNodes(c), listEngines: (c) => sixtyThird.listEngines(c), updateEngine: (c) => sixtyThird.updateEngine(c), testEngine: (c) => sixtyThird.testEngine(c), listProcessingProfiles: (c) => forty2nd.listProcessingProfiles(c), listPipelines: (c) => nineteenth.listPipelines(c), getPipeline: (c) => nineteenth.getPipeline(c), runPipeline: (c) => nineteenth.runPipeline(c),
    configurePipeline: (c) => twentieth.configurePipeline(c), copyPipeline: (c) => twentieth.copyPipeline(c),
    listJobs: (c) => twentyFirst.listJobs(c), getJob: (c) => twentyFirst.getJob(c), rerunJob: (c) => twentySecond.rerunJob(c), cancelJob: (c) => twentyThird.cancelJob(c), listJobLogs: (c) => twentyFifth.listJobLogs(c), getPlatformHealth: (c) => twentySixth.getPlatformHealth(c), listPlans: (c) => twentySeventh.listPlans(c), createPlan: (c) => twentySeventh.createPlan(c), changePlan: (c) => twentySeventh.changePlan(c), getTenantQuota: (c) => twentyEighth.getTenantQuota(c), setTenantQuota: (c) => twentyEighth.setTenantQuota(c), getUsageSummary: (c) => twentyNinth.getUsageSummary(c), listLicences: (c) => thirtieth.listLicences(c), activateLicence: (c) => thirtieth.activateLicence(c), listStatements: (c) => thirtyFirst.listStatements(c), createUsageExport: (c) => thirtyFirst.createUsageExport(c), addUsageAdjustment: (c) => thirtyFirst.addUsageAdjustment(c), searchAuditEvents: (c) => thirtySecond.searchAuditEvents(c), createAuditExport: (c) => thirtySecond.createAuditExport(c), getProcessingAnalytics: (c) => thirtyThird.getProcessingAnalytics(c),listApplicationKeys: (c) => thirtyFourth.listApplicationKeys(c), createApplicationKey: (c) => thirtyFourth.createApplicationKey(c), rotateApplicationKey: (c) => thirtyFourth.rotateApplicationKey(c), revokeApplicationKey: (c) => thirtyFourth.revokeApplicationKey(c), listOauthClients: (c) => thirtyFourth.listOauthClients(c), createOauthClient: (c) => thirtyFourth.createOauthClient(c), deleteOauthClient: (c) => thirtyFourth.deleteOauthClient(c), listApiVersions: (c) => thirtyFifth.listApiVersions(c), getRateLimits: (c) => thirtySixth.getRateLimits(c), createDocument: (c) => thirtyEighth.createDocument(c), startResumableUpload: (c) => forty1st.startResumableUpload(c), uploadPart: (c) => forty1st.uploadPart(c), completeResumableUpload: (c) => forty1st.completeResumableUpload(c), getDocumentStatus: (c) => thirtyNinth.getDocumentStatus(c), updateDocumentMetadata: (c) => fortieth.updateDocumentMetadata(c), listPortalContent: (c) => thirtySeventh.listPortalContent(c), updatePortalContent: (c) => thirtySeventh.updatePortalContent(c), getRoutingRules: (c) => twentyFourth.getRoutingRules(c), setRoutingRules: (c) => twentyFourth.setRoutingRules(c),
    getGuardrails: (c) => eighteenth.getGuardrails(c), setGuardrails: (c) => eighteenth.setGuardrails(c),
    listGoldenSets: (c) => seventeenth.listGoldenSets(c), createGoldenSet: (c) => seventeenth.createGoldenSet(c), runEvaluation: (c) => seventeenth.runEvaluation(c),
    listPrompts: (c) => fifteenth.listPrompts(c), createPromptVersion: (c) => fifteenth.createPromptVersion(c), approvePromptVersion: (c) => fifteenth.approvePromptVersion(c),
    getAiRouting: (c) => fourteenth.getAiRouting(c), setAiRouting: (c) => fourteenth.setAiRouting(c),
    listAiProviders: (c) => thirteenth.listAiProviders(c), registerAiProvider: (c) => thirteenth.registerAiProvider(c), updateAiProvider: (c) => thirteenth.updateAiProvider(c), deleteAiProvider: (c) => thirteenth.deleteAiProvider(c), testAiProvider: (c) => thirteenth.testAiProvider(c),
    listPermissions: (c) => ninth.listPermissions(c), createSignedLink: (c) => twelfth.createSignedLink(c), downloadByLink: (c) => twelfth.downloadByLink(c), getCurrentUser: (c) => eleventh.getCurrentUser(c), getSecuritySettings: (c) => eleventh.getSecuritySettings(c), setSecuritySettings: (c) => eleventh.setSecuritySettings(c), getHostRoleMap: (c) => tenth.getHostRoleMap(c), setHostRoleMap: (c) => tenth.setHostRoleMap(c), listUsers: (c) => eighth.listUsers(c), getUser: (c) => eighth.getUser(c), setUserRoles: (c) => eighth.setUserRoles(c),
    listWorkspaces: (c) => third.listWorkspaces(c), createWorkspace: (c) => third.createWorkspace(c),
    updateWorkspace: (c) => third.updateWorkspace(c), deleteWorkspace: (c) => third.deleteWorkspace(c),
  }, input.environment);
  STARTUP_CHECKS.set(router, [async () => { const r = await storageBackends.startupCheck(); return `${r.ok ? 'storage ok' : 'STORAGE PROBLEM'}: ${r.message}`; }]);
  return router;
}
