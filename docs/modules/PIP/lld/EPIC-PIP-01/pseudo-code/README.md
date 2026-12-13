# Pseudo-code of EPIC-PIP-01

Status pseudo. Written 11 Dec 2026 from `LLD-EPIC-PIP-01-pipelines-and-jobs-v0.1.md` (v0.1). One file per class of the LLD file tables; bodies are `TODO` steps; `/prd` copies the files of the stories in a sprint into the source tree.

| File | Class | Stories | Sub-tasks |
|---|---|---|---|
| frontend/src/features/pipelines/components/PipelinesAndProfilesPage/PipelinesAndProfilesPage.tsx | PipelinesAndProfilesPage | US-PIP01-001, US-PIP01-003 | ST-PIP01-001-FE-01, ST-PIP01-003-FE-01 |
| frontend/src/features/pipelines/hooks/usePipelinesAndProfiles.ts | usePipelinesAndProfiles | US-PIP01-001, US-PIP01-003 | ST-PIP01-001-FE-02, ST-PIP01-003-FE-02 |
| frontend/src/features/pipelines/services/pipelinesandprofiles.service.ts | PipelinesAndProfilesService | US-PIP01-001, US-PIP01-003 | ST-PIP01-001-FE-03, ST-PIP01-003-FE-03 |
| frontend/src/features/pipelines/schemas/pipelinesandprofiles.schema.ts | PipelinesAndProfilesSchema | US-PIP01-001, US-PIP01-003 | ST-PIP01-001-FE-04, ST-PIP01-003-FE-04 |
| frontend/src/features/pipelines/components/JobsAndLogsPage/JobsAndLogsPage.tsx | JobsAndLogsPage | US-PIP01-002, US-PIP01-004 | ST-PIP01-002-FE-01, ST-PIP01-004-FE-01 |
| frontend/src/features/pipelines/hooks/useJobsAndLogs.ts | useJobsAndLogs | US-PIP01-002, US-PIP01-004 | ST-PIP01-002-FE-02, ST-PIP01-004-FE-02 |
| frontend/src/features/pipelines/services/jobsandlogs.service.ts | JobsAndLogsService | US-PIP01-002, US-PIP01-004 | ST-PIP01-002-FE-03, ST-PIP01-004-FE-03 |
| frontend/src/features/pipelines/schemas/jobsandlogs.schema.ts | JobsAndLogsSchema | US-PIP01-002, US-PIP01-004 | ST-PIP01-002-FE-04, ST-PIP01-004-FE-04 |
| backend/apps/platform-api/src/controllers/tenancy/predefined-pipelines.controller.ts | PredefinedPipelinesController | US-PIP01-005 | ST-PIP01-005-BE-01 |
| backend/libs/tenancy/src/services/predefined-pipelines.service.ts | PredefinedPipelinesService | US-PIP01-005 | ST-PIP01-005-BE-02 |
| backend/libs/tenancy/src/repositories/predefined-pipelines/contract.ts | PredefinedPipelinesRepository | US-PIP01-005 | ST-PIP01-005-BE-03 |
| backend/libs/tenancy/src/repositories/predefined-pipelines/database.ts | PredefinedPipelinesRepository | US-PIP01-005 | ST-PIP01-005-BE-03 |
| backend/libs/tenancy/src/repositories/predefined-pipelines/index.ts | barrel | US-PIP01-005 | ST-PIP01-005-BE-03 |
| backend/apps/platform-api/src/dtos/tenancy/predefined-pipelines.dto.ts | PredefinedPipelinesDto | US-PIP01-005 | ST-PIP01-005-BE-04 |
| ai/libs/pipeline/predefined_pipelines_step.py | PredefinedPipelinesStep | US-PIP01-005 | ST-PIP01-005-BE-05 |
| backend/apps/platform-api/src/controllers/tenancy/configurable-pipelines.controller.ts | ConfigurablePipelinesController | US-PIP01-006 | ST-PIP01-006-BE-01 |
| backend/libs/tenancy/src/services/configurable-pipelines.service.ts | ConfigurablePipelinesService | US-PIP01-006 | ST-PIP01-006-BE-02 |
| backend/libs/tenancy/src/repositories/configurable-pipelines/contract.ts | ConfigurablePipelinesRepository | US-PIP01-006 | ST-PIP01-006-BE-03 |
| backend/libs/tenancy/src/repositories/configurable-pipelines/database.ts | ConfigurablePipelinesRepository | US-PIP01-006 | ST-PIP01-006-BE-03 |
| backend/libs/tenancy/src/repositories/configurable-pipelines/index.ts | barrel | US-PIP01-006 | ST-PIP01-006-BE-03 |
| backend/apps/platform-api/src/dtos/tenancy/configurable-pipelines.dto.ts | ConfigurablePipelinesDto | US-PIP01-006 | ST-PIP01-006-BE-04 |
| ai/libs/queues/configurable_pipelines_step.py | ConfigurablePipelinesStep | US-PIP01-006 | ST-PIP01-006-BE-05 |
| backend/apps/platform-api/src/controllers/tenancy/asynchronous-job-processing.controller.ts | AsynchronousJobProcessingController | US-PIP01-007 | ST-PIP01-007-BE-01 |
| backend/libs/tenancy/src/services/asynchronous-job-processing.service.ts | AsynchronousJobProcessingService | US-PIP01-007 | ST-PIP01-007-BE-02 |
| backend/libs/tenancy/src/repositories/asynchronous-job-processing/contract.ts | AsynchronousJobProcessingRepository | US-PIP01-007 | ST-PIP01-007-BE-03 |
| backend/libs/tenancy/src/repositories/asynchronous-job-processing/database.ts | AsynchronousJobProcessingRepository | US-PIP01-007 | ST-PIP01-007-BE-03 |
| backend/libs/tenancy/src/repositories/asynchronous-job-processing/index.ts | barrel | US-PIP01-007 | ST-PIP01-007-BE-03 |
| backend/apps/platform-api/src/dtos/tenancy/asynchronous-job-processing.dto.ts | AsynchronousJobProcessingDto | US-PIP01-007 | ST-PIP01-007-BE-04 |
| ai/libs/pipelines/asynchronous_job_processing_step.py | AsynchronousJobProcessingStep | US-PIP01-007 | ST-PIP01-007-BE-05 |
| backend/apps/platform-api/src/controllers/tenancy/error-handling-retry.controller.ts | ErrorHandlingRetryController | US-PIP01-008 | ST-PIP01-008-BE-01 |
| backend/libs/tenancy/src/services/error-handling-retry.service.ts | ErrorHandlingRetryService | US-PIP01-008 | ST-PIP01-008-BE-02 |
| backend/libs/tenancy/src/repositories/error-handling-retry/contract.ts | ErrorHandlingRetryRepository | US-PIP01-008 | ST-PIP01-008-BE-03 |
| backend/libs/tenancy/src/repositories/error-handling-retry/database.ts | ErrorHandlingRetryRepository | US-PIP01-008 | ST-PIP01-008-BE-03 |
| backend/libs/tenancy/src/repositories/error-handling-retry/index.ts | barrel | US-PIP01-008 | ST-PIP01-008-BE-03 |
| backend/apps/platform-api/src/dtos/tenancy/error-handling-retry.dto.ts | ErrorHandlingRetryDto | US-PIP01-008 | ST-PIP01-008-BE-04 |
| ai/libs/pipeline/error_handling_retry_step.py | ErrorHandlingRetryStep | US-PIP01-008 | ST-PIP01-008-BE-05 |
| backend/apps/platform-api/src/controllers/tenancy/priority-scheduling.controller.ts | PrioritySchedulingController | US-PIP01-009 | ST-PIP01-009-BE-01 |
| backend/libs/tenancy/src/services/priority-scheduling.service.ts | PrioritySchedulingService | US-PIP01-009 | ST-PIP01-009-BE-02 |
| backend/libs/tenancy/src/repositories/priority-scheduling/contract.ts | PrioritySchedulingRepository | US-PIP01-009 | ST-PIP01-009-BE-03 |
| backend/libs/tenancy/src/repositories/priority-scheduling/database.ts | PrioritySchedulingRepository | US-PIP01-009 | ST-PIP01-009-BE-03 |
| backend/libs/tenancy/src/repositories/priority-scheduling/index.ts | barrel | US-PIP01-009 | ST-PIP01-009-BE-03 |
| backend/apps/platform-api/src/dtos/tenancy/priority-scheduling.dto.ts | PrioritySchedulingDto | US-PIP01-009 | ST-PIP01-009-BE-04 |
| ai/libs/queues/priority_scheduling_step.py | PrioritySchedulingStep | US-PIP01-009 | ST-PIP01-009-BE-05 |
| backend/libs/tenancy/src/services/custom-steps-plug-ins.rules.ts | CustomStepsPlugInsRules | US-PIP01-010 | ST-PIP01-010-BE-01 |
| backend/libs/tenancy/src/policies/custom-steps-plug-ins.policy.ts | CustomStepsPlugInsPolicy | US-PIP01-010 | ST-PIP01-010-BE-02 |
| ai/libs/pipelines/custom_steps_plug_ins_step.py | CustomStepsPlugInsStep | US-PIP01-010 | ST-PIP01-010-BE-03 |
| backend/apps/platform-api/src/controllers/tenancy/conditional-routing.controller.ts | ConditionalRoutingController | US-PIP01-011 | ST-PIP01-011-BE-01 |
| backend/libs/tenancy/src/services/conditional-routing.service.ts | ConditionalRoutingService | US-PIP01-011 | ST-PIP01-011-BE-02 |
| backend/libs/tenancy/src/repositories/conditional-routing/contract.ts | ConditionalRoutingRepository | US-PIP01-011 | ST-PIP01-011-BE-03 |
| backend/libs/tenancy/src/repositories/conditional-routing/database.ts | ConditionalRoutingRepository | US-PIP01-011 | ST-PIP01-011-BE-03 |
| backend/libs/tenancy/src/repositories/conditional-routing/index.ts | barrel | US-PIP01-011 | ST-PIP01-011-BE-03 |
| backend/apps/platform-api/src/dtos/tenancy/conditional-routing.dto.ts | ConditionalRoutingDto | US-PIP01-011 | ST-PIP01-011-BE-04 |
| ai/libs/pipeline/conditional_routing_step.py | ConditionalRoutingStep | US-PIP01-011 | ST-PIP01-011-BE-05 |
| backend/apps/platform-api/src/controllers/tenancy/processing-logs.controller.ts | ProcessingLogsController | US-PIP01-012 | ST-PIP01-012-BE-01 |
| backend/libs/tenancy/src/services/processing-logs.service.ts | ProcessingLogsService | US-PIP01-012 | ST-PIP01-012-BE-02 |
| backend/libs/tenancy/src/repositories/processing-logs/contract.ts | ProcessingLogsRepository | US-PIP01-012 | ST-PIP01-012-BE-03 |
| backend/libs/tenancy/src/repositories/processing-logs/database.ts | ProcessingLogsRepository | US-PIP01-012 | ST-PIP01-012-BE-03 |
| backend/libs/tenancy/src/repositories/processing-logs/index.ts | barrel | US-PIP01-012 | ST-PIP01-012-BE-03 |
| backend/apps/platform-api/src/dtos/tenancy/processing-logs.dto.ts | ProcessingLogsDto | US-PIP01-012 | ST-PIP01-012-BE-04 |
| ai/libs/queues/processing_logs_step.py | ProcessingLogsStep | US-PIP01-012 | ST-PIP01-012-BE-05 |
| tests/security/pip/test_security.py | PIPSecurityPack | US-PIP01-013 | ST-PIP01-013-IN-01 |
