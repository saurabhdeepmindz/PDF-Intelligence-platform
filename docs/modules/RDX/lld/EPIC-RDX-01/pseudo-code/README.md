# Pseudo-code of EPIC-RDX-01

Status pseudo. Written 11 Dec 2026 from `LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md` (v0.1). One file per class of the LLD file tables; bodies are `TODO` steps; `/prd` copies the files of the stories in a sprint into the source tree.

| File | Class | Stories | Sub-tasks |
|---|---|---|---|
| backend/apps/platform-api/src/controllers/tenancy/pii-sensitive-data-detection.controller.ts | PIISensitiveDataDetectionController | US-RDX01-001 | ST-RDX01-001-BE-01 |
| backend/libs/tenancy/src/services/pii-sensitive-data-detection.service.ts | PIISensitiveDataDetectionService | US-RDX01-001 | ST-RDX01-001-BE-02 |
| backend/libs/tenancy/src/repositories/pii-sensitive-data-detection/contract.ts | PIISensitiveDataDetectionRepository | US-RDX01-001 | ST-RDX01-001-BE-03 |
| backend/libs/tenancy/src/repositories/pii-sensitive-data-detection/database.ts | PIISensitiveDataDetectionRepository | US-RDX01-001 | ST-RDX01-001-BE-03 |
| backend/libs/tenancy/src/repositories/pii-sensitive-data-detection/index.ts | barrel | US-RDX01-001 | ST-RDX01-001-BE-03 |
| backend/apps/platform-api/src/dtos/tenancy/pii-sensitive-data-detection.dto.ts | PIISensitiveDataDetectionDto | US-RDX01-001 | ST-RDX01-001-BE-04 |
| ai/libs/redaction/pii_sensitive_data_detection_step.py | PIISensitiveDataDetectionStep | US-RDX01-001 | ST-RDX01-001-BE-05 |
| backend/libs/tenancy/src/services/redaction.rules.ts | RedactionRules | US-RDX01-002 | ST-RDX01-002-BE-01 |
| backend/libs/tenancy/src/policies/redaction.policy.ts | RedactionPolicy | US-RDX01-002 | ST-RDX01-002-BE-02 |
| ai/libs/redaction/redaction_step.py | RedactionStep | US-RDX01-002 | ST-RDX01-002-BE-03 |
| backend/apps/platform-api/src/controllers/tenancy/digital-signature-verification.controller.ts | DigitalSignatureVerificationController | US-RDX01-003 | ST-RDX01-003-BE-01 |
| backend/libs/tenancy/src/services/digital-signature-verification.service.ts | DigitalSignatureVerificationService | US-RDX01-003 | ST-RDX01-003-BE-02 |
| backend/libs/tenancy/src/repositories/digital-signature-verification/contract.ts | DigitalSignatureVerificationRepository | US-RDX01-003 | ST-RDX01-003-BE-03 |
| backend/libs/tenancy/src/repositories/digital-signature-verification/database.ts | DigitalSignatureVerificationRepository | US-RDX01-003 | ST-RDX01-003-BE-03 |
| backend/libs/tenancy/src/repositories/digital-signature-verification/index.ts | barrel | US-RDX01-003 | ST-RDX01-003-BE-03 |
| backend/apps/platform-api/src/dtos/tenancy/digital-signature-verification.dto.ts | DigitalSignatureVerificationDto | US-RDX01-003 | ST-RDX01-003-BE-04 |
| ai/libs/model_gateway/digital_signature_verification_step.py | DigitalSignatureVerificationStep | US-RDX01-003 | ST-RDX01-003-BE-05 |
| backend/apps/platform-api/src/controllers/tenancy/digital-e-signing.controller.ts | DigitalESigningController | US-RDX01-004 | ST-RDX01-004-BE-01 |
| backend/libs/tenancy/src/services/digital-e-signing.service.ts | DigitalESigningService | US-RDX01-004 | ST-RDX01-004-BE-02 |
| backend/libs/tenancy/src/repositories/digital-e-signing/contract.ts | DigitalESigningRepository | US-RDX01-004 | ST-RDX01-004-BE-03 |
| backend/libs/tenancy/src/repositories/digital-e-signing/database.ts | DigitalESigningRepository | US-RDX01-004 | ST-RDX01-004-BE-03 |
| backend/libs/tenancy/src/repositories/digital-e-signing/index.ts | barrel | US-RDX01-004 | ST-RDX01-004-BE-03 |
| backend/apps/platform-api/src/dtos/tenancy/digital-e-signing.dto.ts | DigitalESigningDto | US-RDX01-004 | ST-RDX01-004-BE-04 |
| ai/libs/redaction/digital_e_signing_step.py | DigitalESigningStep | US-RDX01-004 | ST-RDX01-004-BE-05 |
| backend/libs/tenancy/src/services/data-masking-for-ai.rules.ts | DataMaskingForAIRules | US-RDX01-005 | ST-RDX01-005-BE-01 |
| backend/libs/tenancy/src/policies/data-masking-for-ai.policy.ts | DataMaskingForAIPolicy | US-RDX01-005 | ST-RDX01-005-BE-02 |
| ai/libs/redaction/data_masking_for_ai_step.py | DataMaskingForAIStep | US-RDX01-005 | ST-RDX01-005-BE-03 |
| backend/apps/platform-api/src/controllers/redaction/consent-data-protection-controls.controller.ts | ConsentDataProtectionControlsController | US-RDX01-006 | ST-RDX01-006-BE-01 |
| backend/libs/documents/src/services/data-subject-requests.service.ts | DataSubjectRequestsService | US-RDX01-006 | ST-RDX01-006-BE-01 |
| backend/libs/documents/src/redaction/subject-request-model.ts | SubjectRequestModel | US-RDX01-006 | ST-RDX01-006-BE-02 |
| backend/libs/documents/src/repositories/data-subject-requests/contract.ts | SubjectRequestsRepository | US-RDX01-006 | ST-RDX01-006-BE-03 |
| backend/libs/documents/src/repositories/data-subject-requests/database.ts | SubjectRequestsRepository | US-RDX01-006 | ST-RDX01-006-BE-03 |
| backend/libs/documents/src/repositories/data-subject-requests/index.ts | barrel | US-RDX01-006 | ST-RDX01-006-BE-03 |
| backend/apps/platform-api/src/dtos/redaction/consent-data-protection-controls.dto.ts | ConsentDataProtectionControlsDto | US-RDX01-006 | ST-RDX01-006-BE-04 |
| ai/libs/model_gateway/consent_data_protection_controls_step.py | ConsentDataProtectionControlsStep | US-RDX01-006 | ST-RDX01-006-BE-05 |
| tests/security/rdx/test_security.py | RDXSecurityPack | US-RDX01-007 | ST-RDX01-007-IN-01 |
