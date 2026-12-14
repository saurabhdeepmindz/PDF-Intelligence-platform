/**
 * @file    step-plugin.ts
 * @module  EPIC-PIP-01 Pipelines, profiles, jobs and processing logs
 *
 * @description
 * The plug-in contract of processing steps. In plain words: how a project adds its own step, how it is placed in a pipeline like any other, and how it runs with the same limits, only on the data of its own tenant, and without being able to stop the jobs of other tenants.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-PIP01-010
 * @ac       AC-PIP-17, AC-PIP-18, AC-PIP-19, AC-PIP-20
 * @contract none (platform rule)
 * @subtask  ST-PIP01-010-BE-01
 */


import type { FieldRule } from '@pdf/security';
import { STEP_CODES } from './pipeline-rules';

/** FR-140.1: a custom step is named `custom.` and a short lower-case name, so it can never clash with a step of the platform. */
export const CUSTOM_STEP = /^custom\.[a-z][a-z0-9_-]{1,30}$/;
export const MAX_CUSTOM_STEPS = 50;
/** {blue}Suggested limits of a custom step: the same kinds of limits as the platform's own steps.{/blue} */
export const CUSTOM_LIMIT_SECONDS = 300;
export const CUSTOM_RETRIES = 2;

/** The data of one tenant. A custom step gets only this and cannot ask for another tenant's data (FR-140.4). */
export interface TenantData { read(tenantId: string, key: string): Promise<unknown>; write(tenantId: string, key: string, value: unknown): Promise<void> }
export interface StepContext { tenantId: string; jobId: string; documentId: string; options: Record<string, string | number | boolean>; data: TenantData }
export interface StepResult { ok: true; output?: Record<string, unknown> }
export interface StepPlugin {
  code: string;
  title: string;
  /** The options a pipeline may set for this step, in the same field-rule form as the platform's steps. */
  options: Readonly<Record<string, FieldRule>>;
  run(ctx: StepContext): Promise<StepResult>;
}
export type StepOutcome = { ok: true; output?: Record<string, unknown> } | { ok: false; errorCode: 'STEP_TIMEOUT' | 'STEP_ERROR' | 'DATA_REFUSED' };

/** FR-140.1: the plug-ins a project has registered. A code is registered once; it must look like a custom code and must not be a code of the platform. */
export class StepRegistry {
  private readonly plugins = new Map<string, StepPlugin>();
  register(plugin: StepPlugin): void {
    if (!CUSTOM_STEP.test(plugin.code) || (STEP_CODES as readonly string[]).includes(plugin.code)) throw new Error('STEP_CODE_INVALID');
    if (this.plugins.has(plugin.code)) throw new Error('STEP_CODE_TAKEN');
    if (this.plugins.size >= MAX_CUSTOM_STEPS) throw new Error('STEP_LIMIT_REACHED');
    this.plugins.set(plugin.code, plugin);
  }
  get(code: string): StepPlugin | undefined { return this.plugins.get(code); }
  /** Code and option rules of every plug-in: what the pipeline rules need to accept a custom step. */
  optionRules(): Record<string, Readonly<Record<string, FieldRule>>> { return Object.fromEntries([...this.plugins].map(([c, p]) => [c, p.options])); }
  list(): { code: string; title: string }[] { return [...this.plugins.values()].map((p) => ({ code: p.code, title: p.title })); }
}

/** The data door of one job: refuses any other tenant than the job's own (FR-140.4). */
export function scopedData(tenantId: string, inner: TenantData): TenantData {
  const own = (t: string): void => { if (t !== tenantId) throw new Error('CROSS_TENANT_REFUSED'); };
  return { read: async (t, k) => { own(t); return inner.read(t, k); }, write: async (t, k, v) => { own(t); await inner.write(t, k, v); } };
}

/**
 * FR-140.3 and FR-140.5: run a custom step with a time limit, on the data of its own tenant. Whatever the plug-in does (error, refused data, running too long) is
 * turned into an outcome with a short code; nothing is thrown, so one failing step never stops the worker or the jobs of other tenants. The caller reports a failure to the retry rules like any step.
 */
export async function runCustomStep(plugin: StepPlugin, ctx: StepContext, limitSeconds: number = CUSTOM_LIMIT_SECONDS): Promise<StepOutcome> {
  const guarded: StepContext = { ...ctx, data: scopedData(ctx.tenantId, ctx.data) };
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<StepOutcome>((resolve) => { timer = setTimeout(() => resolve({ ok: false, errorCode: 'STEP_TIMEOUT' }), limitSeconds * 1000); });
  const work = plugin.run(guarded).then((r): StepOutcome => ({ ok: true, output: r.output }), (e: unknown): StepOutcome => ({ ok: false, errorCode: (e as Error)?.message === 'CROSS_TENANT_REFUSED' ? 'DATA_REFUSED' : 'STEP_ERROR' }));
  try { return await Promise.race([work, timeout]); } finally { clearTimeout(timer); }
}
