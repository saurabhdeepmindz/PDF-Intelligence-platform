-- Pipelines and jobs (US-PIP01-005). Four ready-made pipelines belong to the platform and are the same in every environment (fixed identifiers).
CREATE TABLE "pipelines" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "scope_key" TEXT NOT NULL,
  "tenant_id" UUID,
  "name" TEXT NOT NULL,
  "description" TEXT NOT NULL,
  "steps" JSONB NOT NULL,
  "predefined" BOOLEAN NOT NULL DEFAULT false,
  "version" INTEGER NOT NULL DEFAULT 1,
  "copy_of" UUID,
  "created_by" UUID,
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT now(),
  "updated_by" UUID,
  "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT now(),
  CONSTRAINT "pipelines_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "pipelines_scope_check" CHECK (("scope_key" = 'platform' AND "tenant_id" IS NULL) OR ("scope_key" <> 'platform' AND "tenant_id" IS NOT NULL AND "scope_key" = "tenant_id"::text)),
  CONSTRAINT "pipelines_predefined_check" CHECK ("predefined" = false OR "scope_key" = 'platform'),
  CONSTRAINT "pipelines_steps_check" CHECK (jsonb_typeof("steps") = 'array' AND jsonb_array_length("steps") BETWEEN 1 AND 12),
  CONSTRAINT "pipelines_version_check" CHECK ("version" >= 1)
);
CREATE UNIQUE INDEX "pipelines_scope_key_name_key" ON "pipelines"("scope_key", "name");
ALTER TABLE "pipelines" ADD CONSTRAINT "pipelines_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

CREATE TABLE "jobs" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "tenant_id" UUID NOT NULL,
  "pipeline_id" UUID NOT NULL,
  "pipeline_version" INTEGER NOT NULL,
  "document_id" UUID NOT NULL,
  "state" TEXT NOT NULL DEFAULT 'queued',
  "requested_by" UUID NOT NULL,
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT now(),
  "started_at" TIMESTAMPTZ(6),
  "finished_at" TIMESTAMPTZ(6),
  CONSTRAINT "jobs_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "jobs_state_check" CHECK ("state" IN ('queued', 'running', 'succeeded', 'failed', 'cancelled'))
);
CREATE INDEX "jobs_tenant_id_created_at_idx" ON "jobs"("tenant_id", "created_at");
ALTER TABLE "jobs" ADD CONSTRAINT "jobs_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "jobs" ADD CONSTRAINT "jobs_pipeline_id_fkey" FOREIGN KEY ("pipeline_id") REFERENCES "pipelines"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

CREATE TABLE "job_steps" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "job_id" UUID NOT NULL,
  "position" INTEGER NOT NULL,
  "step" TEXT NOT NULL,
  "state" TEXT NOT NULL DEFAULT 'queued',
  "started_at" TIMESTAMPTZ(6),
  "finished_at" TIMESTAMPTZ(6),
  CONSTRAINT "job_steps_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "job_steps_state_check" CHECK ("state" IN ('queued', 'running', 'succeeded', 'failed', 'skipped', 'cancelled'))
);
CREATE UNIQUE INDEX "job_steps_job_id_position_key" ON "job_steps"("job_id", "position");
ALTER TABLE "job_steps" ADD CONSTRAINT "job_steps_job_id_fkey" FOREIGN KEY ("job_id") REFERENCES "jobs"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- {blue}Suggested ready-made pipelines; KCHSL to confirm the list (FRD query).{/blue}
INSERT INTO "pipelines" ("id", "scope_key", "name", "description", "steps", "predefined") VALUES
  ('00000000-0000-4000-8100-000000000001', 'platform', 'standard', 'Digital documents: check the file, read the fields, give the result a fixed structure.', '["validate","extract","structure"]', true),
  ('00000000-0000-4000-8100-000000000002', 'platform', 'scanned', 'Scanned documents: check the file, recognise the text, read the fields, give the result a fixed structure.', '["validate","ocr","extract","structure"]', true),
  ('00000000-0000-4000-8100-000000000003', 'platform', 'reviewed', 'Digital documents with a person checking the result before it is published.', '["validate","extract","structure","review","publish"]', true),
  ('00000000-0000-4000-8100-000000000004', 'platform', 'scanned-reviewed', 'Scanned documents with a person checking the result before it is published.', '["validate","ocr","extract","structure","review","publish"]', true);
