/**
 * @file    tenant-life-cycle.ts
 * @module  EPIC-TEN-01 Tenant management, isolation and regions
 *
 * @description
 * The rules of each life-cycle step of a tenant. In plain words: for suspend, reactivate, delete and cancel-delete, which state
 * the tenant moves to and which fields change. The table of allowed steps is checked by StateGuard in the service.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-TEN-01-tenant-management-v0.1.md
 * @lld-file      docs/modules/TEN/lld/EPIC-TEN-01/LLD-EPIC-TEN-01-tenant-management-v0.1.md
 * @pseudo-source docs/modules/TEN/lld/EPIC-TEN-01/pseudo-code/backend/libs/tenancy/src/services/tenant-life-cycle.ts
 * @lld-synced    v0.1
 *
 * @story   US-TEN01-004
 * @subtask ST-TEN01-004-BE-02
 * @status  built
 */
import type { FieldProblem } from '@pdf/security';
import type { TenantRecord } from '../repositories/tenant-onboarding';
import type { Plan } from './tenant-onboarding.types';

const DAY_MS = 86_400_000;

/** The state to come back to: only onboarding, active or suspended can be returned to. */
export function resumable(t: TenantRecord): 'onboarding' | 'active' | 'suspended' {
  return t.status === 'onboarding' || t.status === 'suspended' ? t.status : 'active';
}

export function suspendPlan(t: TenantRecord): Plan {
  return { action: 'tenant.suspended', to: 'suspended', patch: { previousStatus: resumable(t) } };
}

export function reactivatePlan(t: TenantRecord): Plan {
  if (t.status !== 'suspended') throw new Error('TRANSITION_REFUSED');
  return { action: 'tenant.reactivated', to: t.previousStatus ?? 'active', patch: { previousStatus: null } };
}

export function deletionPlan(t: TenantRecord, at: number, waitDays: number): Plan {
  return {
    action: 'tenant.deletion_requested', to: 'deleting',
    patch: { previousStatus: resumable(t), deletionRequestedAt: new Date(at), deletionDueAt: new Date(at + waitDays * DAY_MS) },
  };
}

export function cancelDeletionPlan(t: TenantRecord, at: number): Plan {
  if (t.status !== 'deleting') throw new Error('TRANSITION_REFUSED');
  if (t.deletionDueAt && at > t.deletionDueAt.getTime()) throw new Error('WAITING_PERIOD_OVER');
  return { action: 'tenant.deletion_cancelled', to: t.previousStatus ?? 'active', patch: { previousStatus: null, deletionRequestedAt: null, deletionDueAt: null } };
}

/** A repository refusal about a used name, a used short code or an unknown plan becomes a field error; anything else passes on. */
export function repositoryRefusal(e: unknown): unknown {
  const map: Record<string, FieldProblem> = {
    TENANT_NAME_TAKEN: { field: 'name', problem: 'already used' },
    TENANT_SHORT_CODE_TAKEN: { field: 'shortCode', problem: 'already used' },
    PLAN_NOT_FOUND: { field: 'planId', problem: 'unknown plan' },
  };
  const hit = map[(e as Error)?.message];
  return hit ? Object.assign(new Error('VALIDATION_FAILED'), { fields: [hit] }) : e;
}
