# Pseudo-code of EPIC-SRC-01

Status pseudo. Written 11 Dec 2026 from `LLD-EPIC-SRC-01-semantic-search-and-knowledge-base-v0.1.md` (v0.1). One file per class of the LLD file tables; bodies are `TODO` steps; `/prd` copies the files of the stories in a sprint into the source tree.

| File | Class | Stories | Sub-tasks |
|---|---|---|---|
| backend/apps/platform-api/src/controllers/tenancy/full-text-search.controller.ts | FullTextSearchController | US-SRC01-001 | ST-SRC01-001-BE-01 |
| backend/libs/tenancy/src/services/full-text-search.service.ts | FullTextSearchService | US-SRC01-001 | ST-SRC01-001-BE-02 |
| backend/libs/tenancy/src/repositories/full-text-search/contract.ts | FullTextSearchRepository | US-SRC01-001 | ST-SRC01-001-BE-03 |
| backend/libs/tenancy/src/repositories/full-text-search/database.ts | FullTextSearchRepository | US-SRC01-001 | ST-SRC01-001-BE-03 |
| backend/libs/tenancy/src/repositories/full-text-search/index.ts | barrel | US-SRC01-001 | ST-SRC01-001-BE-03 |
| backend/apps/platform-api/src/dtos/tenancy/full-text-search.dto.ts | FullTextSearchDto | US-SRC01-001 | ST-SRC01-001-BE-04 |
| ai/libs/search/full_text_search_step.py | FullTextSearchStep | US-SRC01-001 | ST-SRC01-001-BE-05 |
| backend/libs/tenancy/src/services/semantic-vector-search.rules.ts | SemanticVectorSearchRules | US-SRC01-002 | ST-SRC01-002-BE-01 |
| backend/libs/tenancy/src/policies/semantic-vector-search.policy.ts | SemanticVectorSearchPolicy | US-SRC01-002 | ST-SRC01-002-BE-02 |
| ai/libs/search/semantic_vector_search_step.py | SemanticVectorSearchStep | US-SRC01-002 | ST-SRC01-002-BE-03 |
| backend/libs/tenancy/src/services/hybrid-ranking.rules.ts | HybridRankingRules | US-SRC01-003 | ST-SRC01-003-BE-01 |
| backend/libs/tenancy/src/policies/hybrid-ranking.policy.ts | HybridRankingPolicy | US-SRC01-003 | ST-SRC01-003-BE-02 |
| ai/libs/search_index/hybrid_ranking_step.py | HybridRankingStep | US-SRC01-003 | ST-SRC01-003-BE-03 |
| backend/apps/platform-api/src/controllers/tenancy/collections-knowledge-spaces.controller.ts | CollectionsKnowledgeSpacesController | US-SRC01-004 | ST-SRC01-004-BE-01 |
| backend/libs/tenancy/src/services/collections-knowledge-spaces.service.ts | CollectionsKnowledgeSpacesService | US-SRC01-004 | ST-SRC01-004-BE-02 |
| backend/libs/tenancy/src/repositories/collections-knowledge-spaces/contract.ts | CollectionsKnowledgeSpacesRepository | US-SRC01-004 | ST-SRC01-004-BE-03 |
| backend/libs/tenancy/src/repositories/collections-knowledge-spaces/database.ts | CollectionsKnowledgeSpacesRepository | US-SRC01-004 | ST-SRC01-004-BE-03 |
| backend/libs/tenancy/src/repositories/collections-knowledge-spaces/index.ts | barrel | US-SRC01-004 | ST-SRC01-004-BE-03 |
| backend/apps/platform-api/src/dtos/tenancy/collections-knowledge-spaces.dto.ts | CollectionsKnowledgeSpacesDto | US-SRC01-004 | ST-SRC01-004-BE-04 |
| ai/libs/model_gateway/collections_knowledge_spaces_step.py | CollectionsKnowledgeSpacesStep | US-SRC01-004 | ST-SRC01-004-BE-05 |
| backend/apps/platform-api/src/controllers/tenancy/chat-with-document-collections.controller.ts | ChatWithDocumentCollectionsController | US-SRC01-005 | ST-SRC01-005-BE-01 |
| backend/libs/tenancy/src/services/chat-with-document-collections.service.ts | ChatWithDocumentCollectionsService | US-SRC01-005 | ST-SRC01-005-BE-02 |
| backend/libs/tenancy/src/repositories/chat-with-document-collections/contract.ts | ChatWithDocumentCollectionsRepository | US-SRC01-005 | ST-SRC01-005-BE-03 |
| backend/libs/tenancy/src/repositories/chat-with-document-collections/database.ts | ChatWithDocumentCollectionsRepository | US-SRC01-005 | ST-SRC01-005-BE-03 |
| backend/libs/tenancy/src/repositories/chat-with-document-collections/index.ts | barrel | US-SRC01-005 | ST-SRC01-005-BE-03 |
| backend/apps/platform-api/src/dtos/tenancy/chat-with-document-collections.dto.ts | ChatWithDocumentCollectionsDto | US-SRC01-005 | ST-SRC01-005-BE-04 |
| ai/libs/search/chat_with_document_collections_step.py | ChatWithDocumentCollectionsStep | US-SRC01-005 | ST-SRC01-005-BE-05 |
| backend/libs/tenancy/src/services/permission-aware-results.rules.ts | PermissionAwareResultsRules | US-SRC01-006 | ST-SRC01-006-BE-01 |
| backend/libs/tenancy/src/policies/permission-aware-results.policy.ts | PermissionAwareResultsPolicy | US-SRC01-006 | ST-SRC01-006-BE-02 |
| ai/libs/search/permission_aware_results_step.py | PermissionAwareResultsStep | US-SRC01-006 | ST-SRC01-006-BE-03 |
| tests/security/src/test_security.py | SRCSecurityPack | US-SRC01-007 | ST-SRC01-007-IN-01 |
