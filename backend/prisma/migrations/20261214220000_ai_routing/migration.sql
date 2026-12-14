-- Model routing (US-AIG01-006): the platform row holds the rules and the time limit; a tenant row holds the providers that tenant forbids.
CREATE TABLE "ai_routing" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "scope_key" TEXT NOT NULL,
  "tenant_id" UUID,
  "rules" JSONB NOT NULL,
  "timeout_seconds" INTEGER NOT NULL DEFAULT 30,
  "forbidden_provider_ids" JSONB NOT NULL,
  "updated_by" UUID NOT NULL,
  "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT now(),
  CONSTRAINT "ai_routing_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "ai_routing_timeout_check" CHECK ("timeout_seconds" BETWEEN 5 AND 120),
  CONSTRAINT "ai_routing_scope_check" CHECK (("scope_key" = 'platform' AND "tenant_id" IS NULL) OR ("scope_key" <> 'platform' AND "tenant_id" IS NOT NULL AND "scope_key" = "tenant_id"::text)),
  CONSTRAINT "ai_routing_rules_array_check" CHECK (jsonb_typeof("rules") = 'array' AND jsonb_typeof("forbidden_provider_ids") = 'array')
);
CREATE UNIQUE INDEX "ai_routing_scope_key_key" ON "ai_routing"("scope_key");
CREATE UNIQUE INDEX "ai_routing_tenant_id_key" ON "ai_routing"("tenant_id");
ALTER TABLE "ai_routing" ADD CONSTRAINT "ai_routing_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
