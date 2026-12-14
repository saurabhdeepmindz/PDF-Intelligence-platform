/**
 * @file    index.ts
 * @module  EPIC-AIG-01 AI providers, routing, prompts, cost and quality
 *
 * @description
 * The only door of the AI provider records. In plain words: other code imports the contract and the database class from here.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-AIG-01-ai-gateway-and-prompts-v0.1.md
 * @lld-file      docs/modules/AIG/lld/EPIC-AIG-01/LLD-EPIC-AIG-01-ai-gateway-and-prompts-v0.1.md
 * @pseudo-source docs/modules/AIG/lld/EPIC-AIG-01/pseudo-code/backend/libs/tenancy/src/repositories/multi-provider-support/index.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-AIG01-004
 * @ac       AC-AIG-01, AC-AIG-02, AC-AIG-03, AC-SEC-PADM-10-01 to AC-SEC-PADM-10-05
 * @contract API-AIG-01, API-AIG-02, API-AIG-03, API-AIG-04, API-AIG-05
 * @subtask  ST-AIG01-004-BE-03
 */


export * from './contract';
export { PrismaMultiProviderSupportRepository } from './database';
