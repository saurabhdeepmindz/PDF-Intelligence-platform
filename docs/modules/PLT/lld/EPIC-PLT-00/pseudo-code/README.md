# Pseudo-code of EPIC-PLT-00

Status pseudo. Written 11 Dec 2026 (4 files added 12 Dec 2026 for baseline v0.3) from `LLD-EPIC-PLT-00-security-baseline-v0.1.md` (v0.1). One file per class of the LLD file tables; bodies are `TODO` steps; `/prd` copies the files of the stories in a sprint into the source tree.

| File | Class | Stories | Sub-tasks |
|---|---|---|---|
| backend/apps/platform-api/src/guards/access.guard.ts | AccessGuard | US-PLT00-001 | ST-PLT00-001-BE-03 |
| backend/libs/security/src/tenant-scope.filter.ts | TenantScopeFilter | US-PLT00-001 | ST-PLT00-001-BE-04 |
| backend/libs/security/src/request-validator.ts | RequestValidator | US-PLT00-002 | ST-PLT00-002-BE-03 |
| backend/libs/security/src/secret-masker.ts | SecretMasker | US-PLT00-003 | ST-PLT00-003-BE-03 |
| backend/libs/identity/src/services/session-verifier.service.ts | SessionVerifier | US-PLT00-003 | ST-PLT00-003-BE-04 |
| backend/libs/audit-analytics/src/services/audit-writer.service.ts | AuditWriter | US-PLT00-004 | ST-PLT00-004-BE-03 |
| backend/apps/platform-api/src/interceptors/security-headers.interceptor.ts | SecurityHeaders | US-PLT00-005 | ST-PLT00-005-BE-03 |
| scripts/dependency_scan.py | DependencyScan | US-PLT00-005 | ST-PLT00-005-BE-04 |
| backend/libs/security/src/file-inspector.ts | FileInspector | US-PLT00-005 | ST-PLT00-005-BE-05 |
| backend/libs/security/src/outbound-client.ts | OutboundClient | US-PLT00-005 | ST-PLT00-005-BE-06 |
| backend/libs/security/src/state-guard.ts | StateGuard | US-PLT00-006 | ST-PLT00-006-BE-03 |
| backend/apps/platform-api/src/interceptors/idempotency.interceptor.ts | IdempotencyInterceptor | US-PLT00-006 | ST-PLT00-006-BE-04 |
| backend/libs/security/src/rate-limiter.ts | RateLimiter | US-PLT00-006 | ST-PLT00-006-BE-05 |
| backend/libs/identity/src/services/refresh-token-consumer.service.ts | RefreshTokenConsumer | US-PLT00-003 | ST-PLT00-003-BE-05 |
| backend/libs/identity/src/services/session-end.service.ts | SessionEndService | US-PLT00-003 | ST-PLT00-003-BE-06 |
| backend/libs/common/src/after-commit-publisher.ts | AfterCommitPublisher | US-PLT00-006 | ST-PLT00-006-BE-06 |
| backend/libs/common/src/startup-config-check.ts | StartupConfigCheck | US-PLT00-005 | ST-PLT00-005-BE-07 |
