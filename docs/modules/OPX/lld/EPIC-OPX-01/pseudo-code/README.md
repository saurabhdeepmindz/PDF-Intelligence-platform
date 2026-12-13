# Pseudo-code of EPIC-OPX-01

Status pseudo. Written 11 Dec 2026 from `LLD-EPIC-OPX-01-deployment-scalability-and-operations-v0.1.md` (v0.1). One file per class of the LLD file tables; bodies are `TODO` steps; `/prd` copies the files of the stories in a sprint into the source tree.

| File | Class | Stories | Sub-tasks |
|---|---|---|---|
| backend/apps/platform-api/src/controllers/tenancy/cloud-deployment.controller.ts | CloudDeploymentController | US-OPX01-001 | ST-OPX01-001-BE-01 |
| backend/libs/tenancy/src/services/cloud-deployment.service.ts | CloudDeploymentService | US-OPX01-001 | ST-OPX01-001-BE-02 |
| backend/libs/tenancy/src/repositories/cloud-deployment/contract.ts | CloudDeploymentRepository | US-OPX01-001 | ST-OPX01-001-BE-03 |
| backend/libs/tenancy/src/repositories/cloud-deployment/database.ts | CloudDeploymentRepository | US-OPX01-001 | ST-OPX01-001-BE-03 |
| backend/libs/tenancy/src/repositories/cloud-deployment/index.ts | barrel | US-OPX01-001 | ST-OPX01-001-BE-03 |
| backend/apps/platform-api/src/dtos/tenancy/cloud-deployment.dto.ts | CloudDeploymentDto | US-OPX01-001 | ST-OPX01-001-BE-04 |
| backend/libs/tenancy/src/services/on-premise-deployment.rules.ts | OnPremiseDeploymentRules | US-OPX01-002 | ST-OPX01-002-BE-01 |
| backend/libs/tenancy/src/policies/on-premise-deployment.policy.ts | OnPremiseDeploymentPolicy | US-OPX01-002 | ST-OPX01-002-BE-02 |
| backend/libs/tenancy/src/services/air-gapped-mode.rules.ts | AirGappedModeRules | US-OPX01-003 | ST-OPX01-003-BE-01 |
| backend/libs/tenancy/src/policies/air-gapped-mode.policy.ts | AirGappedModePolicy | US-OPX01-003 | ST-OPX01-003-BE-02 |
| backend/libs/tenancy/src/services/horizontal-scalability.rules.ts | HorizontalScalabilityRules | US-OPX01-004 | ST-OPX01-004-BE-01 |
| backend/libs/tenancy/src/policies/horizontal-scalability.policy.ts | HorizontalScalabilityPolicy | US-OPX01-004 | ST-OPX01-004-BE-02 |
| backend/libs/tenancy/src/services/high-availability-disaster-recovery.rules.ts | HighAvailabilityDisasterRecoveryRules | US-OPX01-005 | ST-OPX01-005-BE-01 |
| backend/libs/tenancy/src/policies/high-availability-disaster-recovery.policy.ts | HighAvailabilityDisasterRecoveryPolicy | US-OPX01-005 | ST-OPX01-005-BE-02 |
| backend/libs/tenancy/src/services/zero-downtime-upgrades.rules.ts | ZeroDowntimeUpgradesRules | US-OPX01-006 | ST-OPX01-006-BE-01 |
| backend/libs/tenancy/src/policies/zero-downtime-upgrades.policy.ts | ZeroDowntimeUpgradesPolicy | US-OPX01-006 | ST-OPX01-006-BE-02 |
| backend/libs/tenancy/src/services/configurable-sizing-profiles.rules.ts | ConfigurableSizingProfilesRules | US-OPX01-007 | ST-OPX01-007-BE-01 |
| backend/libs/tenancy/src/policies/configurable-sizing-profiles.policy.ts | ConfigurableSizingProfilesPolicy | US-OPX01-007 | ST-OPX01-007-BE-02 |
| tests/security/opx/test_security.py | OPXSecurityPack | US-OPX01-008 | ST-OPX01-008-IN-01 |
