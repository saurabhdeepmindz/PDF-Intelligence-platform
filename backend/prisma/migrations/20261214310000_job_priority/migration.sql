-- Jobs get a priority lane and an optional earliest start (US-PIP01-009): high, normal or low; a scheduled or off-peak run waits until run_after.
ALTER TABLE "jobs" ADD COLUMN "priority" TEXT NOT NULL DEFAULT 'normal';
ALTER TABLE "jobs" ADD COLUMN "run_after" TIMESTAMPTZ(6);
ALTER TABLE "jobs" ADD CONSTRAINT "jobs_priority_check" CHECK ("priority" IN ('high', 'normal', 'low'));
