-- Evaluation and quality benchmarks (US-AIG01-011): golden sets and their runs.
CREATE TABLE "golden_sets" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "scope_key" TEXT NOT NULL,
  "tenant_id" UUID,
  "name" TEXT NOT NULL,
  "document_type" TEXT NOT NULL,
  "items" JSONB NOT NULL,
  "last_run" JSONB,
  "created_by" UUID NOT NULL,
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT now(),
  CONSTRAINT "golden_sets_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "golden_sets_items_check" CHECK (jsonb_typeof("items") = 'array'),
  CONSTRAINT "golden_sets_scope_check" CHECK (("scope_key" = 'platform' AND "tenant_id" IS NULL) OR ("scope_key" <> 'platform' AND "tenant_id" IS NOT NULL AND "scope_key" = "tenant_id"::text))
);
CREATE UNIQUE INDEX "golden_sets_scope_key_name_key" ON "golden_sets"("scope_key", "name");
CREATE INDEX "golden_sets_scope_key_created_at_idx" ON "golden_sets"("scope_key", "created_at");
ALTER TABLE "golden_sets" ADD CONSTRAINT "golden_sets_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE TABLE "golden_runs" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "golden_set_id" UUID NOT NULL,
  "scope_key" TEXT NOT NULL,
  "prompt_id" UUID,
  "provider_id" UUID,
  "model" TEXT,
  "state" TEXT NOT NULL,
  "accuracy_permille" INTEGER,
  "worse_count" INTEGER,
  "results" JSONB,
  "compared_to" UUID,
  "requested_by" UUID NOT NULL,
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT now(),
  "completed_at" TIMESTAMPTZ(6),
  CONSTRAINT "golden_runs_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "golden_runs_state_check" CHECK ("state" IN ('queued', 'completed', 'failed')),
  CONSTRAINT "golden_runs_accuracy_check" CHECK ("accuracy_permille" IS NULL OR "accuracy_permille" BETWEEN 0 AND 1000),
  CONSTRAINT "golden_runs_target_check" CHECK ("prompt_id" IS NOT NULL OR "model" IS NOT NULL)
);
CREATE INDEX "golden_runs_golden_set_id_created_at_idx" ON "golden_runs"("golden_set_id", "created_at");
ALTER TABLE "golden_runs" ADD CONSTRAINT "golden_runs_golden_set_id_fkey" FOREIGN KEY ("golden_set_id") REFERENCES "golden_sets"("id") ON DELETE CASCADE ON UPDATE CASCADE;
