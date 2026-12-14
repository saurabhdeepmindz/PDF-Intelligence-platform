-- Job steps count their attempts and keep a short error code (US-PIP01-007): "retries used" is attempts minus one, shown on the job.
ALTER TABLE "job_steps" ADD COLUMN "attempts" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "job_steps" ADD COLUMN "error_code" TEXT;
ALTER TABLE "job_steps" ADD CONSTRAINT "job_steps_attempts_check" CHECK ("attempts" >= 0);
