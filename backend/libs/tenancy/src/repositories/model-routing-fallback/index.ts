/**
 * @file    index.ts
 * @module  EPIC-AIG-01 AI providers, routing, prompts, cost and quality
 *
 * @description
 * The only door of the routing records. In plain words: other code imports the contract and the database class from here.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-AIG-01-ai-gateway-and-prompts-v0.1.md
 * @lld-file      docs/modules/AIG/lld/EPIC-AIG-01/LLD-EPIC-AIG-01-ai-gateway-and-prompts-v0.1.md
 * @pseudo-source docs/modules/AIG/lld/EPIC-AIG-01/pseudo-code/backend/libs/tenancy/src/repositories/model-routing-fallback/index.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-AIG01-006
 * @ac       AC-AIG-06, AC-AIG-07, AC-SEC-AIG-01, AC-SEC-AIG-02, AC-SEC-AIG-03, AC-SEC-AIG-04
 * @contract API-AIG-06, API-AIG-07
 * @subtask  ST-AIG01-006-BE-03
 */


export * from './contract';
export { PrismaModelRoutingFallbackRepository } from './database';
