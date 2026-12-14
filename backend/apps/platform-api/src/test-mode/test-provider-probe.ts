/**
 * @file    test-provider-probe.ts
 * @module  EPIC-AIG-01 AI providers, routing, prompts, cost and quality
 *
 * @description
 * Test-mode stand-in of the provider check. In plain words: the real check is a call the AI gateway makes to the provider; in test mode no outside call is made, and the answer follows the address: a host with "unreachable" cannot be reached, one with "refused" refuses the key, any other answers.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-AIG01-004
 * @subtask  ST-AIG01-004-BE-01
 */
import type { ProviderProbePort } from '@pdf/tenancy';

export class TestModeProviderProbe implements ProviderProbePort {
  async probe(target: { baseUrl?: string }): Promise<{ outcome: 'ok' | 'unreachable' | 'refused' }> {
    const url = target.baseUrl ?? '';
    if (url.includes('unreachable')) return { outcome: 'unreachable' };
    if (url.includes('refused')) return { outcome: 'refused' };
    return { outcome: 'ok' };
  }
}
