-- Reused AI results (US-AIG01-010): tenant-scoped, one row per tenant and key, with an end of life.
CREATE TABLE "ai_cache" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "tenant_id" UUID NOT NULL,
  "cache_key" TEXT NOT NULL,
  "task" TEXT NOT NULL,
  "result" JSONB NOT NULL,
  "hits" INTEGER NOT NULL DEFAULT 0,
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT now(),
  "expires_at" TIMESTAMPTZ(6) NOT NULL,
  CONSTRAINT "ai_cache_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "ai_cache_hits_check" CHECK ("hits" >= 0),
  CONSTRAINT "ai_cache_key_check" CHECK (length("cache_key") = 64)
);
CREATE UNIQUE INDEX "ai_cache_tenant_id_cache_key_key" ON "ai_cache"("tenant_id", "cache_key");
CREATE INDEX "ai_cache_expires_at_idx" ON "ai_cache"("expires_at");
ALTER TABLE "ai_cache" ADD CONSTRAINT "ai_cache_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE CASCADE;
