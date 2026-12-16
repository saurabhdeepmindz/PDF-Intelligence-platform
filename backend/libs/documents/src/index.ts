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
export { DOCUMENT_RULES, DOCUMENT_STATUSES, PROFILES, DEFAULT_PROFILE, MAX_UPLOAD_BYTES, MAX_TITLE, MAX_TAGS, MAX_METADATA_ENTRIES, checkFile, checkTags, checkMetadata, isPdf, safeName, sha256 } from './document-rules';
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
