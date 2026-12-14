-- CreateTable
CREATE TABLE "tenant_keys" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "tenant_id" UUID NOT NULL,
    "key_ref" TEXT NOT NULL,
    "purpose" TEXT NOT NULL,
    "origin" TEXT NOT NULL,
    "provider" TEXT,
    "rotated_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" UUID NOT NULL,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_by" UUID NOT NULL,

    CONSTRAINT "tenant_keys_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "tenant_keys_purpose_check" CHECK ("purpose" IN ('data', 'provider')),
    CONSTRAINT "tenant_keys_origin_check" CHECK ("origin" IN ('platform', 'customer')),
    CONSTRAINT "tenant_keys_provider_check" CHECK (("purpose" = 'provider') = ("provider" IS NOT NULL))
);

-- One key per tenant, purpose and provider (a data key has no provider).
CREATE UNIQUE INDEX "tenant_keys_one_per_purpose_key" ON "tenant_keys"("tenant_id", "purpose", COALESCE("provider", ''));

-- AddForeignKey
ALTER TABLE "tenant_keys" ADD CONSTRAINT "tenant_keys_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
