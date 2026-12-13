# Pseudo-code of EPIC-VAL-01

Status pseudo. Written 11 Dec 2026 from `LLD-EPIC-VAL-01-validation-and-security-scanning-v0.1.md` (v0.1). One file per class of the LLD file tables; bodies are `TODO` steps; `/prd` copies the files of the stories in a sprint into the source tree.

| File | Class | Stories | Sub-tasks |
|---|---|---|---|
| backend/libs/tenancy/src/services/file-type-signature-validation.rules.ts | FileTypeSignatureValidationRules | US-VAL01-001 | ST-VAL01-001-BE-01 |
| backend/libs/tenancy/src/policies/file-type-signature-validation.policy.ts | FileTypeSignatureValidationPolicy | US-VAL01-001 | ST-VAL01-001-BE-02 |
| ai/libs/validation/file_type_signature_validation_step.py | FileTypeSignatureValidationStep | US-VAL01-001 | ST-VAL01-001-BE-03 |
| backend/libs/tenancy/src/services/size-page-count-limits.rules.ts | SizePageCountLimitsRules | US-VAL01-002 | ST-VAL01-002-BE-01 |
| backend/libs/tenancy/src/policies/size-page-count-limits.policy.ts | SizePageCountLimitsPolicy | US-VAL01-002 | ST-VAL01-002-BE-02 |
| ai/libs/validation/size_page_count_limits_step.py | SizePageCountLimitsStep | US-VAL01-002 | ST-VAL01-002-BE-03 |
| backend/libs/tenancy/src/services/corruption-detection-repair.rules.ts | CorruptionDetectionRepairRules | US-VAL01-003 | ST-VAL01-003-BE-01 |
| backend/libs/tenancy/src/policies/corruption-detection-repair.policy.ts | CorruptionDetectionRepairPolicy | US-VAL01-003 | ST-VAL01-003-BE-02 |
| ai/libs/pdf_operations/corruption_detection_repair_step.py | CorruptionDetectionRepairStep | US-VAL01-003 | ST-VAL01-003-BE-03 |
| backend/libs/tenancy/src/services/encrypted-password-protected-handling.rules.ts | EncryptedPasswordProtectedHandlingRules | US-VAL01-004 | ST-VAL01-004-BE-01 |
| backend/libs/tenancy/src/policies/encrypted-password-protected-handling.policy.ts | EncryptedPasswordProtectedHandlingPolicy | US-VAL01-004 | ST-VAL01-004-BE-02 |
| ai/libs/queues/encrypted_password_protected_handling_step.py | EncryptedPasswordProtectedHandlingStep | US-VAL01-004 | ST-VAL01-004-BE-03 |
| backend/libs/tenancy/src/services/malware-active-content-scan.rules.ts | MalwareActiveContentScanRules | US-VAL01-005 | ST-VAL01-005-BE-01 |
| backend/libs/tenancy/src/policies/malware-active-content-scan.policy.ts | MalwareActiveContentScanPolicy | US-VAL01-005 | ST-VAL01-005-BE-02 |
| ai/libs/validation/malware_active_content_scan_step.py | MalwareActiveContentScanStep | US-VAL01-005 | ST-VAL01-005-BE-03 |
| backend/libs/tenancy/src/services/document-profiling.rules.ts | DocumentProfilingRules | US-VAL01-006 | ST-VAL01-006-BE-01 |
| backend/libs/tenancy/src/policies/document-profiling.policy.ts | DocumentProfilingPolicy | US-VAL01-006 | ST-VAL01-006-BE-02 |
| ai/libs/validation/document_profiling_step.py | DocumentProfilingStep | US-VAL01-006 | ST-VAL01-006-BE-03 |
| backend/libs/tenancy/src/services/pdf-standards-conformance-check.rules.ts | PDFStandardsConformanceCheckRules | US-VAL01-007 | ST-VAL01-007-BE-01 |
| backend/libs/tenancy/src/policies/pdf-standards-conformance-check.policy.ts | PDFStandardsConformanceCheckPolicy | US-VAL01-007 | ST-VAL01-007-BE-02 |
| ai/libs/pdf_operations/pdf_standards_conformance_check_step.py | PDFStandardsConformanceCheckStep | US-VAL01-007 | ST-VAL01-007-BE-03 |
| tests/security/val/test_security.py | VALSecurityPack | US-VAL01-008 | ST-VAL01-008-IN-01 |
