/**
 * @file    index.ts
 * @module  EPIC-GEN-01 Generation, conversion and export
 *
 * @description
 * Public exports of the generation, conversion and export part of the documents library. In plain words: the one place the main index takes the export of structured output from.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @status  skeleton
 */
export { ExportStructuredOutputService, EXPORT_ROLES } from '../services/export-structured-output.service';
export type { ExportFileAnswer } from '../services/export-structured-output.service';
export { PrismaExportsRepository } from '../repositories/export-structured-output';
export type { ExportRow, ExportsRepository } from '../repositories/export-structured-output';
export { InMemoryExports } from '../testing/in-memory-exports';
export { ExportContentSource } from './export-content';
export { EXPORT_FORMATS, exportRequest } from './export-request';
export type { ExportFormat } from './export-request';
export { writeExport } from './export-writers';
export type { ExportContent, ExportNode } from './export-model';
export { crc32 } from './zip-store';
export { DocumentTemplatesService, TEMPLATE_ROLES } from '../services/document-templates.service';
export { TemplateBasedPdfGenerationService, GENERATE_ROLES } from '../services/template-based-pdf-generation.service';
export type { GenerateAnswer } from '../services/template-based-pdf-generation.service';
export { PrismaTemplatesRepository } from '../repositories/document-templates';
export type { TemplateRow, TemplatesRepository } from '../repositories/document-templates';
export { InMemoryTemplates } from '../testing/in-memory-templates';
export { TEMPLATE_KINDS, MAX_ROWS, placeholders, templateRequest, generateRequest, fillRows } from './template/template-model';
export type { TemplateKind } from './template/template-model';
export { ConvertToPdfService, CONVERT_ROLES } from '../services/convert-to-pdf.service';
export type { ConvertAnswer } from '../services/convert-to-pdf.service';
export { convertToPdf, detect, SOURCE_FORMATS } from './convert/convert-to-pdf';
export type { Converted, SourceFormat } from './convert/convert-to-pdf';
export { PiiSensitiveDataDetectionService, REDACTION_ROLES, REVIEW_BELOW } from '../services/pii-sensitive-data-detection.service';
export { RedactionTypesService } from '../services/redaction-types.service';
export { PrismaRedactionsRepository } from '../repositories/redactions';
export type { RedactionRow, RedactionItem, RedactionsRepository } from '../repositories/redactions';
export { PrismaRedactionTypesRepository } from '../repositories/redaction-types';
export type { RedactionTypeRow, RedactionTypesRepository } from '../repositories/redaction-types';
export { InMemoryRedactions, InMemoryRedactionTypes } from '../testing/in-memory-redactions';
export { BUILTIN_TYPES, detect as detectSensitive, verhoeff, previewOf, levelOf } from '../redaction/detectors';
export { detectRequest, customTypeRequest, MAX_ITEMS, MAX_CUSTOM_TYPES } from '../redaction/redaction-model';
export { RedactionService } from '../services/redaction.service';
export type { VersionPort } from '../services/redaction.service';
export { feedbackDocumentSource } from '../services/feedback-document-source';
export type { FeedbackSourceDocument } from '../services/feedback-document-source';
export { chosen, misfits, redactText, redactedPages, redactedPdf, REDACTED_MARK } from '../redaction/redaction-apply';
export { addItemsRequest, decisionsRequest } from '../redaction/redaction-requests';
export { TrustedAuthoritiesService, MAX_AUTHORITIES } from '../services/trusted-authorities.service';
export { DigitalSignatureVerificationService } from '../services/digital-signature-verification.service';
export type { SignatureAnswer } from '../services/digital-signature-verification.service';
export { PrismaTrustedAuthoritiesRepository } from '../repositories/trusted-authorities';
export type { TrustedAuthorityRow, TrustedAuthoritiesRepository } from '../repositories/trusted-authorities';
export { InMemoryTrustedAuthorities } from '../testing/in-memory-trusted-authorities';
export { verifySignatures } from '../signatures/verify-signatures';
export type { SignatureResult, SignatureStatus } from '../signatures/verify-signatures';
export { findSignatures } from '../signatures/pdf-signatures';
export { DataSubjectRequestsService, listerOf } from '../services/data-subject-requests.service';
export type { DocumentLister } from '../services/data-subject-requests.service';
export { PrismaSubjectRequestsRepository } from '../repositories/data-subject-requests';
export type { SubjectRequestRow, SubjectRequestsRepository, SubjectResult } from '../repositories/data-subject-requests';
export { InMemorySubjectRequests } from '../testing/in-memory-subject-requests';
export { subjectRequest, placesOf, KINDS, ERASED_MARK } from '../redaction/subject-request-model';
export { AiMaskingService } from '../services/ai-masking.service';
export { MaskSession, toOriginal } from '../redaction/masking';
export type { MaskSpan, Masked } from '../redaction/masking';
export { SigningIdentitiesService, MAX_IDENTITIES } from '../services/signing-identities.service';
export { DocumentSigningService } from '../services/document-signing.service';
export type { SignedAnswer } from '../services/document-signing.service';
export { PrismaSigningIdentitiesRepository } from '../repositories/signing-identities';
export type { SigningIdentityRow, SigningIdentitiesRepository } from '../repositories/signing-identities';
export { InMemorySigningIdentities } from '../testing/in-memory-signing-identities';
export { BuiltInSigningProvider, providerList } from '../signatures/signing-provider';
export type { SigningProvider, SigningMaterial } from '../signatures/signing-provider';
export { SigningProblem } from '../signatures/pdf-sign';
