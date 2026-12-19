# Contract register

Generated from `platform-api.v1.json` (version 1.0.0-draft.1) by `check_contract.py`. Owner and consumer columns are kept by hand.

| ID | Operation | Group | Method | Path | Status | Owner story | Consumer stories |
|---|---|---|---|---|---|---|---|
| API-ACC-01 | listUsers | Identity and access | GET | /api/v1/access/users | draft | draft |  |
| API-ACC-02 | getUser | Identity and access | GET | /api/v1/access/users/{user_id} | draft | draft |  |
| API-ACC-03 | setUserRoles | Identity and access | PUT | /api/v1/access/users/{user_id}/roles | draft | draft |  |
| API-ACC-04 | listRoles | Identity and access | GET | /api/v1/access/roles | draft | draft |  |
| API-ACC-05 | createRole | Identity and access | POST | /api/v1/access/roles | draft | draft |  |
| API-ACC-06 | updateRole | Identity and access | PUT | /api/v1/access/roles/{role_id} | draft | draft |  |
| API-ACC-07 | deleteRole | Identity and access | DELETE | /api/v1/access/roles/{role_id} | draft | draft |  |
| API-ACC-08 | listPermissions | Identity and access | GET | /api/v1/access/permissions | draft | draft |  |
| API-ACC-09 | listApplicationKeys | Identity and access | GET | /api/v1/access/keys | draft | draft |  |
| API-ACC-10 | createApplicationKey | Identity and access | POST | /api/v1/access/keys | draft | draft |  |
| API-ACC-11 | rotateApplicationKey | Identity and access | POST | /api/v1/access/keys/{key_id}/rotate | draft | draft |  |
| API-ACC-12 | revokeApplicationKey | Identity and access | DELETE | /api/v1/access/keys/{key_id} | draft | draft |  |
| API-ACC-13 | getHostRoleMap | Identity and access | GET | /api/v1/access/host-role-map | draft | draft |  |
| API-ACC-14 | setHostRoleMap | Identity and access | PUT | /api/v1/access/host-role-map | draft | draft |  |
| API-ACC-15 | getSecuritySettings | Identity and access | GET | /api/v1/access/security-settings | draft | draft |  |
| API-ACC-16 | updateSecuritySettings | Identity and access | PUT | /api/v1/access/security-settings | draft | draft |  |
| API-ACC-17 | exchangeCredentials | Identity and access | POST | /api/v1/access/token | draft | draft |  |
| API-ACC-18 | getCurrentIdentity | Identity and access | GET | /api/v1/access/me | draft | draft |  |
| API-AIG-01 | listAiProviders | AI gateway admin | GET | /api/v1/ai/providers | draft | draft |  |
| API-AIG-02 | registerAiProvider | AI gateway admin | POST | /api/v1/ai/providers | draft | draft |  |
| API-AIG-03 | updateAiProvider | AI gateway admin | PATCH | /api/v1/ai/providers/{provider_id} | draft | draft |  |
| API-AIG-04 | deleteAiProvider | AI gateway admin | DELETE | /api/v1/ai/providers/{provider_id} | draft | draft |  |
| API-AIG-05 | testAiProvider | AI gateway admin | POST | /api/v1/ai/providers/{provider_id}/test | draft | draft |  |
| API-AIG-06 | getAiRouting | AI gateway admin | GET | /api/v1/ai/routing | draft | draft |  |
| API-AIG-07 | setAiRouting | AI gateway admin | PUT | /api/v1/ai/routing | draft | draft |  |
| API-AIG-08 | listPrompts | AI gateway admin | GET | /api/v1/ai/prompts | draft | draft |  |
| API-AIG-09 | createPromptVersion | AI gateway admin | POST | /api/v1/ai/prompts | draft | draft |  |
| API-AIG-10 | approvePromptVersion | AI gateway admin | POST | /api/v1/ai/prompts/{prompt_id}/approve | draft | draft |  |
| API-AIG-11 | getAiCost | AI gateway admin | GET | /api/v1/ai/cost | draft | draft |  |
| API-AIG-12 | listGoldenSets | AI gateway admin | GET | /api/v1/ai/golden-sets | draft | draft |  |
| API-AIG-13 | createGoldenSet | AI gateway admin | POST | /api/v1/ai/golden-sets | draft | draft |  |
| API-AIG-14 | runEvaluation | AI gateway admin | POST | /api/v1/ai/golden-sets/{golden_set_id}/runs | draft | draft |  |
| API-AIG-15 | getGuardrails | AI gateway admin | GET | /api/v1/ai/guardrails | draft | draft |  |
| API-AIG-16 | setGuardrails | AI gateway admin | PUT | /api/v1/ai/guardrails | draft | draft |  |
| API-AUD-01 | searchAuditEvents | Audit and analytics | GET | /api/v1/audit/events | draft | draft |  |
| API-AUD-02 | createAuditExport | Audit and analytics | POST | /api/v1/audit/exports | draft | draft |  |
| API-AUD-03 | getProcessingAnalytics | Audit and analytics | GET | /api/v1/audit/analytics/processing | draft | draft |  |
| API-AUD-04 | getQualityAnalytics | Audit and analytics | GET | /api/v1/audit/analytics/quality | draft | draft |  |
| API-AUD-05 | getEngagementAnalytics | Audit and analytics | GET | /api/v1/audit/analytics/engagement | draft | draft |  |
| API-AUD-06 | getPlatformHealth | Audit and analytics | GET | /api/v1/audit/health | draft | draft |  |
| API-BAT-01 | createBatch | Batches | POST | /api/v1/batches | draft | draft |  |
| API-BAT-02 | listBatches | Batches | GET | /api/v1/batches | draft | draft |  |
| API-BAT-03 | getBatch | Batches | GET | /api/v1/batches/{batch_id} | draft | draft |  |
| API-CNT-01 | getContentText | Content and results | GET | /api/v1/documents/{document_id}/content/text | draft | draft |  |
| API-CNT-02 | getContentLayout | Content and results | GET | /api/v1/documents/{document_id}/content/layout | draft | draft |  |
| API-CNT-03 | getContentTables | Content and results | GET | /api/v1/documents/{document_id}/content/tables | draft | draft |  |
| API-CNT-04 | getContentImages | Content and results | GET | /api/v1/documents/{document_id}/content/images | draft | draft |  |
| API-CNT-05 | getContentFields | Content and results | GET | /api/v1/documents/{document_id}/content/fields | draft | draft |  |
| API-CNT-06 | getContentStructure | Content and results | GET | /api/v1/documents/{document_id}/content/structure | draft | draft |  |
| API-CNT-07 | regenerateStructure | Content and results | POST | /api/v1/documents/{document_id}/content/structure/regenerate | draft | draft |  |
| API-CNT-08 | getContentOcr | Content and results | GET | /api/v1/documents/{document_id}/content/ocr | draft | draft |  |
| API-CNT-09 | getContentInsights | Content and results | GET | /api/v1/documents/{document_id}/content/insights | draft | draft |  |
| API-CNT-10 | createInsightRequest | Content and results | POST | /api/v1/documents/{document_id}/content/insights | draft | draft |  |
| API-CNT-11 | createSchemaExtraction | Content and results | POST | /api/v1/documents/{document_id}/content/extractions | draft | draft |  |
| API-CNT-12 | askDocument | Content and results | POST | /api/v1/documents/{document_id}/content/questions | draft | draft |  |
| API-DEV-01 | listApiVersions | Developer | GET | /api/v1/developer/versions | draft | draft |  |
| API-DEV-02 | getRateLimits | Developer | GET | /api/v1/developer/limits | draft | draft |  |
| API-DEV-03 | listPortalContent | Developer | GET | /api/v1/developer/portal/content | draft | draft |  |
| API-DEV-04 | updatePortalContent | Developer | PUT | /api/v1/developer/portal/content/{page_id} | draft | draft |  |
| API-DEV-05 | listOauthClients | Developer | GET | /api/v1/developer/oauth-clients | draft | draft |  |
| API-DEV-06 | createOauthClient | Developer | POST | /api/v1/developer/oauth-clients | draft | draft |  |
| API-DEV-07 | deleteOauthClient | Developer | DELETE | /api/v1/developer/oauth-clients/{client_id} | draft | draft |  |
| API-DOC-01 | createDocument | Documents | POST | /api/v1/documents | detailed | detailed |  |
| API-DOC-02 | startResumableUpload | Documents | POST | /api/v1/documents/uploads | draft | draft |  |
| API-DOC-03 | uploadPart | Documents | PUT | /api/v1/documents/uploads/{upload_id}/parts/{part_number} | draft | draft |  |
| API-DOC-04 | completeResumableUpload | Documents | POST | /api/v1/documents/uploads/{upload_id}/complete | draft | draft |  |
| API-DOC-05 | ingestByReference | Documents | POST | /api/v1/documents/by-reference | draft | draft |  |
| API-DOC-06 | listDocuments | Documents | GET | /api/v1/documents | detailed | detailed |  |
| API-DOC-07 | getDocument | Documents | GET | /api/v1/documents/{document_id} | detailed | detailed |  |
| API-DOC-08 | updateDocumentMetadata | Documents | PATCH | /api/v1/documents/{document_id} | draft | draft |  |
| API-DOC-09 | deleteDocument | Documents | DELETE | /api/v1/documents/{document_id} | draft | draft |  |
| API-DOC-10 | restoreDocument | Documents | POST | /api/v1/documents/{document_id}/restore | draft | draft |  |
| API-DOC-11 | getDocumentStatus | Documents | GET | /api/v1/documents/{document_id}/status | detailed | detailed |  |
| API-DOC-12 | listDocumentVersions | Documents | GET | /api/v1/documents/{document_id}/versions | draft | draft |  |
| API-DOC-13 | getDocumentVersion | Documents | GET | /api/v1/documents/{document_id}/versions/{version_id} | draft | draft |  |
| API-DOC-14 | createDocumentVersion | Documents | POST | /api/v1/documents/{document_id}/versions | draft | draft |  |
| API-DOC-15 | setLegalHold | Documents | PUT | /api/v1/documents/{document_id}/legal-hold | draft | draft |  |
| API-DOC-16 | releaseLegalHold | Documents | DELETE | /api/v1/documents/{document_id}/legal-hold | draft | draft |  |
| API-DOC-17 | getPageImage | Documents | GET | /api/v1/documents/{document_id}/pages/{page_number}/image | draft | draft |  |
| API-DOC-18 | mergeDocuments | Documents | POST | /api/v1/documents/operations/merge | draft | draft |  |
| API-DOC-19 | splitDocument | Documents | POST | /api/v1/documents/{document_id}/operations/split | draft | draft |  |
| API-DOC-20 | changePages | Documents | POST | /api/v1/documents/{document_id}/operations/pages | draft | draft |  |
| API-DOC-21 | compressDocument | Documents | POST | /api/v1/documents/{document_id}/operations/compress | draft | draft |  |
| API-DOC-22 | watermarkDocument | Documents | POST | /api/v1/documents/{document_id}/operations/watermark | draft | draft |  |
| API-DOC-23 | protectDocument | Documents | POST | /api/v1/documents/{document_id}/operations/protect | draft | draft |  |
| API-DOC-24 | flattenDocument | Documents | POST | /api/v1/documents/{document_id}/operations/flatten | draft | draft |  |
| API-DOC-25 | setDocumentOutline | Documents | PUT | /api/v1/documents/{document_id}/outline | draft | draft |  |
| API-DOC-26 | createDocumentExport | Documents | POST | /api/v1/documents/{document_id}/exports | draft | draft |  |
| API-DOC-27 | convertToPdf | Documents | POST | /api/v1/documents/convert | draft | draft |  |
| API-DOC-28 | generateDocument | Documents | POST | /api/v1/documents/generate | draft | draft |  |
| API-DOC-29 | createRedaction | Documents | POST | /api/v1/documents/{document_id}/redactions | draft | draft |  |
| API-DOC-30 | verifySignatures | Documents | POST | /api/v1/documents/{document_id}/signatures/verify | draft | draft |  |
| API-DOC-31 | signDocument | Documents | POST | /api/v1/documents/{document_id}/signatures | draft | draft |  |
| API-DOC-32 | compareDocumentVersions | Documents | POST | /api/v1/documents/{document_id}/comparisons | draft | draft |  |
| API-DOC-33 | getComparison | Documents | GET | /api/v1/documents/{document_id}/comparisons/{comparison_id} | draft | draft |  |
| API-DOC-34 | createSignedLink | Documents | POST | /api/v1/documents/{document_id}/links | draft | draft |  |
| API-DOC-35 | downloadByLink | Documents | GET | /api/v1/links/{link_token} | draft | draft |  |
| API-DOC-36 | getDocumentOperation | Documents | GET | /api/v1/documents/operations/{job_id} | draft | draft |  |
| API-DOC-37 | convertToPdfa | Documents | POST | /api/v1/documents/{document_id}/operations/pdfa | draft | draft |  |
| API-ENG-01 | listEngines | Engines and storage | GET | /api/v1/engines | draft | draft |  |
| API-ENG-02 | updateEngine | Engines and storage | PATCH | /api/v1/engines/{engine_id} | draft | draft |  |
| API-ENG-03 | testEngine | Engines and storage | POST | /api/v1/engines/{engine_id}/test | draft | draft |  |
| API-ENG-04 | listStorageBackends | Engines and storage | GET | /api/v1/engines/storage | draft | draft |  |
| API-ENG-05 | updateStorageBackend | Engines and storage | PATCH | /api/v1/engines/storage/{backend_id} | draft | draft |  |
| API-ENG-06 | testStorageBackend | Engines and storage | POST | /api/v1/engines/storage/{backend_id}/test | draft | draft |  |
| API-FBK-01 | createFeedback | Feedback | POST | /api/v1/feedback | draft | draft |  |
| API-FBK-02 | listFeedback | Feedback | GET | /api/v1/feedback | draft | draft |  |
| API-FBK-03 | getFeedback | Feedback | GET | /api/v1/feedback/{feedback_id} | draft | draft |  |
| API-FBK-04 | createFeedbackReply | Feedback | POST | /api/v1/feedback/{feedback_id}/replies | draft | draft |  |
| API-FBK-05 | setFeedbackStatus | Feedback | PUT | /api/v1/feedback/{feedback_id}/status | draft | draft |  |
| API-FBK-06 | createFeedbackExport | Feedback | POST | /api/v1/feedback/exports | draft | draft |  |
| API-FBK-07 | createFeedbackWindow | Feedback | POST | /api/v1/feedback/windows | draft | draft |  |
| API-JOB-01 | listJobs | Jobs | GET | /api/v1/jobs | draft | draft |  |
| API-JOB-02 | getJob | Jobs | GET | /api/v1/jobs/{job_id} | draft | draft |  |
| API-JOB-03 | rerunJob | Jobs | POST | /api/v1/jobs/{job_id}/rerun | draft | draft |  |
| API-JOB-04 | listJobLogs | Jobs | GET | /api/v1/jobs/{job_id}/logs | draft | draft |  |
| API-JOB-05 | cancelJob | Jobs | POST | /api/v1/jobs/{job_id}/cancel | draft | draft |  |
| API-PIP-01 | listPipelines | Pipelines and profiles | GET | /api/v1/pipelines | draft | draft |  |
| API-PIP-02 | getPipeline | Pipelines and profiles | GET | /api/v1/pipelines/{pipeline_id} | draft | draft |  |
| API-PIP-03 | copyPipeline | Pipelines and profiles | POST | /api/v1/pipelines/{pipeline_id}/copy | draft | draft |  |
| API-PIP-04 | configurePipeline | Pipelines and profiles | PUT | /api/v1/pipelines/{pipeline_id} | draft | draft |  |
| API-PIP-05 | runPipeline | Pipelines and profiles | POST | /api/v1/pipelines/{pipeline_id}/runs | draft | draft |  |
| API-PIP-06 | listProcessingProfiles | Pipelines and profiles | GET | /api/v1/pipelines/profiles | draft | draft |  |
| API-PIP-07 | getRoutingRules | Pipelines and profiles | GET | /api/v1/pipelines/{pipeline_id}/routing-rules | draft | draft |  |
| API-PIP-08 | setRoutingRules | Pipelines and profiles | PUT | /api/v1/pipelines/{pipeline_id}/routing-rules | draft | draft |  |
| API-REV-01 | listReviewQueue | Review and publishing | GET | /api/v1/reviews/queue | draft | draft |  |
| API-REV-02 | getReview | Review and publishing | GET | /api/v1/reviews/{review_id} | draft | draft |  |
| API-REV-03 | editNode | Review and publishing | PATCH | /api/v1/reviews/{review_id}/nodes/{node_id} | draft | draft |  |
| API-REV-04 | applyNodeOperation | Review and publishing | POST | /api/v1/reviews/{review_id}/node-operations | draft | draft |  |
| API-REV-05 | correctExtraction | Review and publishing | PATCH | /api/v1/reviews/{review_id}/extractions/{extraction_id} | draft | draft |  |
| API-REV-06 | listReviewHistory | Review and publishing | GET | /api/v1/reviews/{review_id}/history | draft | draft |  |
| API-REV-07 | approveReview | Review and publishing | POST | /api/v1/reviews/{review_id}/approve | draft | draft |  |
| API-REV-08 | rejectReview | Review and publishing | POST | /api/v1/reviews/{review_id}/reject | draft | draft |  |
| API-REV-09 | publishDocument | Review and publishing | POST | /api/v1/reviews/{review_id}/publish | draft | draft |  |
| API-REV-10 | unpublishDocument | Review and publishing | POST | /api/v1/reviews/{review_id}/unpublish | draft | draft |  |
| API-REV-11 | getAudience | Review and publishing | GET | /api/v1/reviews/{review_id}/audience | draft | draft |  |
| API-REV-12 | setAudience | Review and publishing | PUT | /api/v1/reviews/{review_id}/audience | draft | draft |  |
| API-REV-13 | setPublishSchedule | Review and publishing | PUT | /api/v1/reviews/{review_id}/schedule | draft | draft |  |
| API-SRC-01 | searchDocuments | Search and collections | POST | /api/v1/search/query | draft | draft |  |
| API-SRC-02 | askCollection | Search and collections | POST | /api/v1/search/ask | draft | draft |  |
| API-SRC-03 | listCollections | Search and collections | GET | /api/v1/search/collections | draft | draft |  |
| API-SRC-04 | createCollection | Search and collections | POST | /api/v1/search/collections | draft | draft |  |
| API-SRC-05 | getCollection | Search and collections | GET | /api/v1/search/collections/{collection_id} | draft | draft |  |
| API-SRC-06 | updateCollection | Search and collections | PATCH | /api/v1/search/collections/{collection_id} | draft | draft |  |
| API-SRC-07 | deleteCollection | Search and collections | DELETE | /api/v1/search/collections/{collection_id} | draft | draft |  |
| API-SRC-08 | addDocumentToCollection | Search and collections | PUT | /api/v1/search/collections/{collection_id}/documents/{document_id} | draft | draft |  |
| API-SRC-09 | removeDocumentFromCollection | Search and collections | DELETE | /api/v1/search/collections/{collection_id}/documents/{document_id} | draft | draft |  |
| API-SYS-01 | getLiveness | System | GET | /health/live | draft | draft |  |
| API-SYS-02 | getReadiness | System | GET | /health/ready | draft | draft |  |
| API-TEN-01 | createTenant | Tenants and settings | POST | /api/v1/tenants | draft | draft |  |
| API-TEN-02 | listTenants | Tenants and settings | GET | /api/v1/tenants | draft | draft |  |
| API-TEN-03 | getTenant | Tenants and settings | GET | /api/v1/tenants/{tenant_id} | draft | draft |  |
| API-TEN-04 | updateTenant | Tenants and settings | PATCH | /api/v1/tenants/{tenant_id} | draft | draft |  |
| API-TEN-05 | suspendTenant | Tenants and settings | POST | /api/v1/tenants/{tenant_id}/suspend | draft | draft |  |
| API-TEN-06 | reactivateTenant | Tenants and settings | POST | /api/v1/tenants/{tenant_id}/reactivate | draft | draft |  |
| API-TEN-07 | requestTenantDeletion | Tenants and settings | DELETE | /api/v1/tenants/{tenant_id} | draft | draft |  |
| API-TEN-08 | cancelTenantDeletion | Tenants and settings | POST | /api/v1/tenants/{tenant_id}/cancel-deletion | draft | draft |  |
| API-TEN-09 | getCurrentTenant | Tenants and settings | GET | /api/v1/tenants/current | draft | draft |  |
| API-TEN-10 | updateCurrentTenant | Tenants and settings | PATCH | /api/v1/tenants/current | draft | draft |  |
| API-TEN-11 | setTenantRegion | Tenants and settings | PUT | /api/v1/tenants/{tenant_id}/region | draft | draft |  |
| API-TEN-12 | setIsolationTier | Tenants and settings | PUT | /api/v1/tenants/{tenant_id}/isolation-tier | draft | draft |  |
| API-TEN-13 | setTenantKeys | Tenants and settings | PUT | /api/v1/tenants/{tenant_id}/encryption-keys | draft | draft |  |
| API-TEN-14 | listWorkspaces | Tenants and settings | GET | /api/v1/tenants/current/workspaces | draft | draft |  |
| API-TEN-15 | createWorkspace | Tenants and settings | POST | /api/v1/tenants/current/workspaces | draft | draft |  |
| API-TEN-16 | updateWorkspace | Tenants and settings | PATCH | /api/v1/tenants/current/workspaces/{workspace_id} | draft | draft |  |
| API-TEN-17 | deleteWorkspace | Tenants and settings | DELETE | /api/v1/tenants/current/workspaces/{workspace_id} | draft | draft |  |
| API-TEN-18 | createTenantExport | Tenants and settings | POST | /api/v1/tenants/current/exports | draft | draft |  |
| API-USG-01 | listPlans | Plans and usage | GET | /api/v1/usage/plans | draft | draft |  |
| API-USG-02 | createPlan | Plans and usage | POST | /api/v1/usage/plans | draft | draft |  |
| API-USG-03 | updatePlan | Plans and usage | PATCH | /api/v1/usage/plans/{plan_id} | draft | draft |  |
| API-USG-04 | getTenantQuota | Plans and usage | GET | /api/v1/usage/tenants/{tenant_id}/quota | draft | draft |  |
| API-USG-05 | setTenantQuota | Plans and usage | PUT | /api/v1/usage/tenants/{tenant_id}/quota | draft | draft |  |
| API-USG-06 | getUsageSummary | Plans and usage | GET | /api/v1/usage/summary | draft | draft |  |
| API-USG-07 | listUsageStatements | Plans and usage | GET | /api/v1/usage/statements | draft | draft |  |
| API-USG-08 | createUsageExport | Plans and usage | POST | /api/v1/usage/statements/exports | draft | draft |  |
| API-USG-09 | listLicences | Plans and usage | GET | /api/v1/usage/licences | draft | draft |  |
| API-USG-10 | activateLicence | Plans and usage | PUT | /api/v1/usage/licences/{licence_id} | draft | draft |  |
| API-USG-11 | createUsageAdjustment | Plans and usage | POST | /api/v1/usage/statements/{statement_id}/adjustments | draft | draft |  |
| API-WHK-01 | registerWebhook | Events and webhooks | POST | /api/v1/webhooks | draft | draft |  |
| API-WHK-02 | listWebhooks | Events and webhooks | GET | /api/v1/webhooks | draft | draft |  |
| API-WHK-03 | getWebhook | Events and webhooks | GET | /api/v1/webhooks/{webhook_id} | draft | draft |  |
| API-WHK-04 | updateWebhook | Events and webhooks | PATCH | /api/v1/webhooks/{webhook_id} | draft | draft |  |
| API-WHK-05 | deleteWebhook | Events and webhooks | DELETE | /api/v1/webhooks/{webhook_id} | draft | draft |  |
| API-WHK-06 | testWebhook | Events and webhooks | POST | /api/v1/webhooks/{webhook_id}/test | draft | draft |  |
| API-WHK-07 | listWebhookDeliveries | Events and webhooks | GET | /api/v1/webhooks/{webhook_id}/deliveries | draft | draft |  |
| API-WHK-08 | resendWebhookDelivery | Events and webhooks | POST | /api/v1/webhooks/{webhook_id}/deliveries/{delivery_id}/resend | draft | draft |  |
| API-WHK-09 | listEventTypes | Events and webhooks | GET | /api/v1/webhooks/events | draft | draft |  |
| API-WHK-10 | getNotificationPreferences | Events and webhooks | GET | /api/v1/webhooks/notifications/preferences | draft | draft |  |
| API-WHK-11 | updateNotificationPreferences | Events and webhooks | PUT | /api/v1/webhooks/notifications/preferences | draft | draft |  |
| API-WHK-12 | listNotificationTemplates | Events and webhooks | GET | /api/v1/webhooks/notifications/templates | draft | draft |  |
| API-WHK-13 | updateNotificationTemplate | Events and webhooks | PUT | /api/v1/webhooks/notifications/templates/{template_id} | draft | draft |  |
| API-WHK-50 | documentUploaded | Webhooks | WEBHOOK | documentUploaded | draft | draft |  |
| API-WHK-51 | documentCompleted | Webhooks | WEBHOOK | documentCompleted | draft | draft |  |
| API-WHK-52 | documentNeedsReview | Webhooks | WEBHOOK | documentNeedsReview | draft | draft |  |
| API-WHK-53 | documentFailed | Webhooks | WEBHOOK | documentFailed | draft | draft |  |
| API-WHK-54 | documentPublished | Webhooks | WEBHOOK | documentPublished | draft | draft |  |
| API-WHK-55 | reviewApproved | Webhooks | WEBHOOK | reviewApproved | draft | draft |  |
| API-WHK-56 | feedbackCreated | Webhooks | WEBHOOK | feedbackCreated | draft | draft |  |
| API-WHK-57 | jobFailed | Webhooks | WEBHOOK | jobFailed | draft | draft |  |

Operations: 196.
