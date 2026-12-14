-- Token and cost tracking (US-AIG01-009): the price table and one row per AI call.
CREATE TABLE "price_tables" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "provider_id" UUID NOT NULL,
  "model" TEXT NOT NULL,
  "input_price_micro" BIGINT NOT NULL,
  "output_price_micro" BIGINT NOT NULL,
  "currency" TEXT NOT NULL DEFAULT 'INR',
  "valid_from" TIMESTAMPTZ(6) NOT NULL,
  "created_by" UUID NOT NULL,
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT now(),
  CONSTRAINT "price_tables_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "price_tables_price_check" CHECK ("input_price_micro" >= 0 AND "output_price_micro" >= 0)
);
CREATE UNIQUE INDEX "price_tables_provider_id_model_valid_from_key" ON "price_tables"("provider_id", "model", "valid_from");
ALTER TABLE "price_tables" ADD CONSTRAINT "price_tables_provider_id_fkey" FOREIGN KEY ("provider_id") REFERENCES "ai_providers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE TABLE "ai_calls" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "tenant_id" UUID NOT NULL,
  "request_id" TEXT NOT NULL,
  "document_id" UUID,
  "feature" TEXT NOT NULL,
  "task" TEXT NOT NULL,
  "provider_id" UUID NOT NULL,
  "model" TEXT NOT NULL,
  "prompt_id" UUID,
  "prompt_version" INTEGER,
  "input_tokens" INTEGER NOT NULL,
  "output_tokens" INTEGER NOT NULL,
  "cost_micro" BIGINT NOT NULL,
  "currency" TEXT NOT NULL DEFAULT 'INR',
  "priced" BOOLEAN NOT NULL,
  "cached" BOOLEAN NOT NULL DEFAULT false,
  "occurred_at" TIMESTAMPTZ(6) NOT NULL,
  CONSTRAINT "ai_calls_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "ai_calls_tokens_check" CHECK ("input_tokens" >= 0 AND "output_tokens" >= 0 AND "cost_micro" >= 0)
);
CREATE UNIQUE INDEX "ai_calls_tenant_id_request_id_key" ON "ai_calls"("tenant_id", "request_id");
CREATE INDEX "ai_calls_occurred_at_idx" ON "ai_calls"("occurred_at");
CREATE INDEX "ai_calls_tenant_id_occurred_at_idx" ON "ai_calls"("tenant_id", "occurred_at");
ALTER TABLE "ai_calls" ADD CONSTRAINT "ai_calls_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
