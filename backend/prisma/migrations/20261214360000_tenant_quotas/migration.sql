-- The limits a platform administrator sets for one tenant on top of the defaults of its plan (US-USG01-005).
CREATE TABLE "tenant_quotas" (
  "tenant_id"  UUID NOT NULL,
  "overrides"  JSONB NOT NULL DEFAULT '{}',
  "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT now(),
  "updated_by" UUID,
  CONSTRAINT "tenant_quotas_pkey" PRIMARY KEY ("tenant_id"),
  CONSTRAINT "tenant_quotas_overrides_check" CHECK (jsonb_typeof("overrides") = 'object')
);
ALTER TABLE "tenant_quotas" ADD CONSTRAINT "tenant_quotas_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE CASCADE;
