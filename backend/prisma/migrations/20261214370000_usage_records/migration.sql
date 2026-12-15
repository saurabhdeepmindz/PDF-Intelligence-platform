-- One row for each thing that was counted for a tenant (US-USG01-004). The same source counted twice is stored once.
CREATE TABLE "usage_records" (
  "id"          UUID NOT NULL DEFAULT gen_random_uuid(),
  "tenant_id"   UUID NOT NULL,
  "metric"      TEXT NOT NULL,
  "quantity"    INTEGER NOT NULL,
  "source_type" TEXT NOT NULL,
  "source_id"   TEXT NOT NULL,
  "occurred_at" TIMESTAMPTZ(6) NOT NULL,
  "recorded_at" TIMESTAMPTZ(6) NOT NULL DEFAULT now(),
  CONSTRAINT "usage_records_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "usage_records_metric_check" CHECK ("metric" IN ('documents', 'pages', 'ocr_pages', 'ai_tokens', 'storage_mb', 'api_calls')),
  CONSTRAINT "usage_records_source_type_check" CHECK ("source_type" IN ('job', 'document', 'ai_call', 'api_call', 'storage_reading')),
  CONSTRAINT "usage_records_quantity_check" CHECK ("quantity" >= 1)
);
CREATE UNIQUE INDEX "usage_records_tenant_id_metric_source_type_source_id_key" ON "usage_records"("tenant_id", "metric", "source_type", "source_id");
CREATE INDEX "usage_records_tenant_id_occurred_at_idx" ON "usage_records"("tenant_id", "occurred_at");
ALTER TABLE "usage_records" ADD CONSTRAINT "usage_records_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
