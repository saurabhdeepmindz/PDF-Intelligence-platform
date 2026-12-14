-- Guardrails (US-AIG01-012): the platform row is the floor; a tenant row can only make it stricter (the service combines them).
CREATE TABLE "guardrail_settings" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "scope_key" TEXT NOT NULL,
  "tenant_id" UUID,
  "filter_rules" JSONB NOT NULL,
  "masking_on" BOOLEAN NOT NULL DEFAULT false,
  "masked_fields" JSONB NOT NULL,
  "hidden_instructions_action" TEXT NOT NULL DEFAULT 'flag',
  "updated_by" UUID NOT NULL,
  "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT now(),
  CONSTRAINT "guardrail_settings_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "guardrail_settings_scope_check" CHECK (("scope_key" = 'platform' AND "tenant_id" IS NULL) OR ("scope_key" <> 'platform' AND "tenant_id" IS NOT NULL AND "scope_key" = "tenant_id"::text)),
  CONSTRAINT "guardrail_settings_action_check" CHECK ("hidden_instructions_action" IN ('flag', 'block')),
  CONSTRAINT "guardrail_settings_arrays_check" CHECK (jsonb_typeof("filter_rules") = 'array' AND jsonb_typeof("masked_fields") = 'array')
);
CREATE UNIQUE INDEX "guardrail_settings_scope_key_key" ON "guardrail_settings"("scope_key");
CREATE UNIQUE INDEX "guardrail_settings_tenant_id_key" ON "guardrail_settings"("tenant_id");
ALTER TABLE "guardrail_settings" ADD CONSTRAINT "guardrail_settings_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
