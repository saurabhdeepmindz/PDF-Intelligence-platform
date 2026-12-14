-- Processing log of a job (US-PIP01-012): one line for each thing that happened to a job or a step. Read only through the API; lines go away with the job or after the retention period.
CREATE TABLE "job_logs" (
  "id"          UUID NOT NULL DEFAULT gen_random_uuid(),
  "job_id"      UUID NOT NULL,
  "tenant_id"   UUID NOT NULL,
  "position"    INTEGER,
  "step"        TEXT,
  "event"       TEXT NOT NULL,
  "result"      TEXT NOT NULL,
  "error_code"  TEXT,
  "attempt"     INTEGER,
  "started_at"  TIMESTAMPTZ(6),
  "finished_at" TIMESTAMPTZ(6),
  "created_at"  TIMESTAMPTZ(6) NOT NULL DEFAULT now(),
  CONSTRAINT "job_logs_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "job_logs_job_id_fkey" FOREIGN KEY ("job_id") REFERENCES "jobs"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "job_logs_event_check" CHECK ("event" IN ('job.queued', 'step.started', 'step.finished', 'step.retry_scheduled', 'step.failed', 'job.failed', 'job.cancelled', 'job.rerun', 'job.routed')),
  CONSTRAINT "job_logs_result_check" CHECK ("result" IN ('ok', 'retry', 'failed', 'info')),
  CONSTRAINT "job_logs_attempt_check" CHECK ("attempt" IS NULL OR "attempt" >= 1)
);
CREATE INDEX "job_logs_job_id_created_at_id_idx" ON "job_logs"("job_id", "created_at", "id");
CREATE INDEX "job_logs_tenant_id_created_at_idx" ON "job_logs"("tenant_id", "created_at");
