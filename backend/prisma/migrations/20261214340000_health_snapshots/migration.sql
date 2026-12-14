-- Recent health history (US-ADM01-009): one row now and then for the whole platform (tenant_id empty) and one for each tenant that has work; older rows are removed by the writer.
CREATE TABLE "health_snapshots" (
  "id"                  UUID NOT NULL DEFAULT gen_random_uuid(),
  "taken_at"            TIMESTAMPTZ(6) NOT NULL DEFAULT now(),
  "tenant_id"           UUID,
  "queued"              INTEGER NOT NULL,
  "running"             INTEGER NOT NULL,
  "completed_1h"        INTEGER NOT NULL,
  "failed_1h"           INTEGER NOT NULL,
  "oldest_wait_seconds" INTEGER NOT NULL DEFAULT 0,
  "alerts"              JSONB NOT NULL DEFAULT '[]',
  CONSTRAINT "health_snapshots_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "health_snapshots_counts_check" CHECK ("queued" >= 0 AND "running" >= 0 AND "completed_1h" >= 0 AND "failed_1h" >= 0 AND "oldest_wait_seconds" >= 0),
  CONSTRAINT "health_snapshots_alerts_check" CHECK (jsonb_typeof("alerts") = 'array')
);
CREATE INDEX "health_snapshots_tenant_id_taken_at_idx" ON "health_snapshots"("tenant_id", "taken_at");
