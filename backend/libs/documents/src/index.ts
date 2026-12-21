/**
 * @file    index.ts
 * @module  Documents
 *
 * @description
 * Public exports of the documents library. In plain words: the only file other code imports from.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-11
 *
 * @status  built
 */


export { SingleFileUploadService } from './services/single-file-upload.service';
export type { UploadInput, UploadResult } from './services/single-file-upload.service';
export { PrismaSingleFileUploadRepository } from './repositories/single-file-upload';
export type { SingleFileUploadRepository, DocumentRow, NewDocument } from './repositories/single-file-upload';
export type { DocumentStoragePort, JobStartPort, TenantStatusPort } from './document-ports';
export { LocalDocumentStorage } from './storage/local-document-storage';
export { InMemoryDocuments, InMemoryStorage, FakeJobStart } from './testing/in-memory-documents';
export { DOCUMENT_RULES, DOCUMENT_STATUSES, PROFILES, resolveProfile, MAX_UPLOAD_BYTES, MAX_TITLE, MAX_TAGS, MAX_METADATA_ENTRIES, checkFile, checkTags, checkMetadata, isPdf, safeName, sha256 } from './document-rules';
export type { DocumentStatus, UploadedFile, MetadataValue } from './document-rules';
export { ProcessingStatusTrackingService } from './services/processing-status-tracking.service';
export type { DocumentStatusView } from './services/processing-status-tracking.service';
export { PrismaProcessingStatusTrackingRepository } from './repositories/processing-status-tracking';
export type { ProcessingStatusTrackingRepository, StatusEvent } from './repositories/processing-status-tracking';
export { ClientSuppliedMetadataTagsService } from './services/client-supplied-metadata-tags.service';
export { PrismaClientSuppliedMetadataTagsRepository } from './repositories/client-supplied-metadata-tags';
export type { ClientSuppliedMetadataTagsRepository } from './repositories/client-supplied-metadata-tags';
export { statusOfJob, reasonOf, isFinal } from './status-rules';
export type { JobProgress, StatusView } from './status-rules';
export { checkUpdate } from './metadata-rules';
export type { DocumentPatch } from './metadata-rules';
export { BulkBatchUploadService } from './services/bulk-batch-upload.service';
export type { BatchInput, BatchCreated, BatchSummary, BatchDetail, FileOutcome } from './services/bulk-batch-upload.service';
export { PrismaBulkBatchUploadRepository } from './repositories/bulk-batch-upload';
export * from './repositories/document-operations';
export { MergeSplitService } from './services/merge-split.service';
export { PageOperationsService } from './services/page-operations.service';
export { CompressionOptimisationService } from './services/compression-optimisation.service';
export { WatermarkStampingService } from './services/watermark-stamping.service';
export { PasswordProtectionService } from './services/password-protection.service';
export { OutlineService } from './services/outline.service';
export { FlattenService } from './services/flatten.service';
export { PdfaService } from './services/pdfa.service';
export { RenderService } from './services/render.service';
export { DocumentCatalogueService } from './services/document-catalogue.service';
export { VersionManagementService } from './services/version-management.service';
export { VersionLinkageForDependentDataRules } from './services/version-linkage-for-dependent-data.rules';
export type { VersionLink } from './policies/version-linkage-for-dependent-data.policy';
export type { VersionAdded } from './services/version-management.service';
export { PrismaVersionManagementRepository } from './repositories/version-management';
export type { VersionManagementRepository, VersionRow } from './repositories/version-management';
export { PluggableStorageBackendsService } from './services/pluggable-storage-backends.service';
export type { BackendView, BackendTested } from './services/pluggable-storage-backends.service';
export { PrismaPluggableStorageBackendsRepository } from './repositories/pluggable-storage-backends';
export type { PluggableStorageBackendsRepository, BackendRow } from './repositories/pluggable-storage-backends';
export { InMemoryBackends } from './testing/in-memory-backends';
export { defaultProbes } from './storage/backend-probes';
export type { StorageProbe } from './storage/backend-probes';
export { TextExtractionService } from './services/text-extraction.service';
export type { TextView } from './services/text-extraction.service';
export { PrismaTextExtractionRepository } from './repositories/text-extraction';
export type { TextExtractionRepository, ExtractedContentRow } from './repositories/text-extraction';
export { LayoutAnalysisService } from './services/layout-analysis.service';
export type { LayoutView } from './services/layout-analysis.service';
export { BLOCK_TYPES } from './extraction/layout-analysis.policy';
export { OcrForScannedPagesService } from './services/ocr-for-scanned-pages.service';
export type { OcrView, OcrTenantSettingsPort } from './services/ocr-for-scanned-pages.service';
export { SearchablePdfService } from './services/searchable-pdf.service';
export type { SearchableMade } from './services/searchable-pdf.service';
export { PrismaOcrResultsRepository } from './repositories/ocr-results';
export type { OcrResultsRepository } from './repositories/ocr-results';
export { StandInBitmapEngine } from './ocr/bitmap-engine';
export { StandInHandwriting } from './ocr/handwriting';
export { OcrReviewService } from './services/ocr-review.service';
export { HeadingHierarchyService } from './services/heading-hierarchy.service';
export type { HeadingView } from './services/heading-hierarchy.service';
export { SectionAssociationService } from './services/section-association.service';
export type { SectionView } from './services/section-association.service';
export { NumberingSequenceService } from './services/numbering-sequence.service';
export type { NumberingView, NumberedSection } from './services/numbering-sequence.service';
export { HybridStructureService } from './services/hybrid-structure.service';
export type { HybridView, StructureAiSettings } from './services/hybrid-structure.service';
export { StandInStructureModel } from './structuring/hybrid-structure';
export type { StructureModelPort } from './structuring/hybrid-structure';
export { LargeDocumentService } from './services/large-document.service';
export type { LargeView, ChunkSettingsPort } from './services/large-document.service';
export { StructuredOutputService, DEFAULT_STRUCTURE_SETTINGS } from './services/structured-output.service';
export type { StructureAnswer, StructureSettings } from './services/structured-output.service';
export { LATEST_SCHEMA, SCHEMA_VERSIONS } from './structuring/canonical-output';
export type { CanonicalDocument, Format } from './structuring/canonical-output';
export type { Validation } from './structuring/output-validation';
export type { Review, Flag } from './structuring/review-flags';
export { PluggableOcrEnginesService } from './services/pluggable-ocr-engines.service';
export type { EngineView, EngineTested, OcrEnginePrefsPort } from './services/pluggable-ocr-engines.service';
export { PrismaPluggableOcrEnginesRepository } from './repositories/pluggable-ocr-engines';
export type { PluggableOcrEnginesRepository, EngineRow } from './repositories/pluggable-ocr-engines';
export { offlineAdapter } from './ocr/engine-adapters';
export type { EngineAdapter } from './ocr/engine-adapters';
export type { HandwritingEnginePort } from './ocr/handwriting';
export type { OcrEnginePort, OcrPage, OcrWord, Signature } from './ocr/ocr-model';
export type { DocumentProperties } from './extraction/content-model';
export type { BlockType, LaidBlock, LaidPage, StyleUse } from './extraction/layout-analysis.policy';
export { NativePdfReader } from './extraction/native-pdf-reader';
export { ENGINE, POSITION_UNIT, POSITION_ORIGIN, ContentUnreadable } from './extraction/content-model';
export type { ContentExtractorPort, ExtractedPages, PageContent, TextBlock, BoundingBox } from './extraction/content-model';
export { InMemoryContent } from './testing/in-memory-content';
export { buildPdf } from './testing/pdf-builder';
export { SoftDeleteRestoreService } from './services/soft-delete-restore.service';
export type { RestoreWindowPort, RestoredView, BinView, BinCleanReport } from './services/soft-delete-restore.service';
export { PrismaSoftDeleteRestoreRepository } from './repositories/soft-delete-restore';
export type { SoftDeleteRestoreRepository, BinnedDocument } from './repositories/soft-delete-restore';
export { InMemoryBin } from './testing/in-memory-bin';
export { RetentionLegalHoldService } from './services/retention-legal-hold.service';
export type { HoldView, DueView, PurgeReport, RetentionSettingPort } from './services/retention-legal-hold.service';
export { PrismaRetentionLegalHoldRepository } from './repositories/retention-legal-hold';
export type { RetentionLegalHoldRepository, HoldRow, DueDocument } from './repositories/retention-legal-hold';
export { InMemoryRetention } from './testing/in-memory-retention';
export { DocumentLifecycleStatesService } from './services/document-lifecycle-states.service';
export type { LifecycleSetting, LifecycleSettingPort } from './services/document-lifecycle-states.service';
export { PrismaDocumentLifecycleStatesRepository } from './repositories/document-lifecycle-states';
export type { DocumentLifecycleStatesRepository, LifecycleEvent } from './repositories/document-lifecycle-states';
export { InMemoryLifecycle } from './testing/in-memory-lifecycle';
export { LIFECYCLE_STATES, DEFAULT_TRANSITIONS, DEFAULT_MOVE_ROLES, decideMove } from './policies/document-lifecycle-states.policy';
export type { LifecycleState, Transitions, MoveRoles } from './policies/document-lifecycle-states.policy';
export type { CatalogueEntry } from './services/document-catalogue.service';
export { PrismaDocumentCatalogueRepository } from './repositories/document-catalogue';
export { EncryptedDocumentStorage } from './storage/encrypted-document-storage';
export { DerivedTenantKeys } from './storage/tenant-keys';
export type { TenantKeyPort } from './storage/tenant-keys';
export { AesSecretSealer } from './services/secret-sealer';
export type { SecretSealer } from './services/secret-sealer';
export { DocumentOperationsService } from './services/document-operations.service';
export { checkPageSteps, followSteps } from './operations/page-operations-rules';
export type { OperationAccepted } from './services/merge-split.service';
export { checkMerge, checkSplit, resolveRanges, MERGE_MAX, MERGE_MIN, MAX_PARTS } from './operations/merge-split-rules';
export { IngestByReferenceService } from './services/ingest-by-reference.service';
export { HttpsDocumentFetcher } from './fetch/https-document-fetcher';
export { FetchFailure } from './document-ports';
export type { MalwareScannerPort, OpenResult, PdfOpenerPort, ScanVerdict } from './document-ports';
export type { DocumentFetcherPort } from './document-ports';
export { DuplicateDetectionService } from './services/duplicate-detection.service';
export { DUPLICATE_POLICIES, decideDuplicate } from './duplicate-rules';
export type { DuplicatePolicy, DuplicateVerdict } from './duplicate-rules';
export { parseAllowedHosts } from './reference-rules';
export { ProcessingProfileSelectionService } from './services/processing-profile-selection.service';
export type { ProfileView } from './services/processing-profile-selection.service';
export { LargeFileResumableUploadService } from './services/large-file-resumable-upload.service';
export type { UploadView, PartView, AcceptedView } from './services/large-file-resumable-upload.service';
export { PrismaLargeFileResumableUploadRepository } from './repositories/large-file-resumable-upload';
export type { LargeFileResumableUploadRepository, UploadRow, PartRow } from './repositories/large-file-resumable-upload';
export { InMemoryUploads } from './testing/in-memory-uploads';
export type { IngestionSettingsPort } from './document-ports';
export { PLATFORM_MAX_FILE_BYTES, DEFAULT_PART_BYTES, MIN_PART_BYTES, MAX_PART_BYTES, UPLOAD_LIFETIME_HOURS, MAX_OPEN_UPLOADS, expectedPartSize, totalPartsOf, missingParts, firstMissing } from './resumable-rules';
