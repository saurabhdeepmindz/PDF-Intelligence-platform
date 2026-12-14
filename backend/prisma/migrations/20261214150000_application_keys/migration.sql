-- CreateTable
CREATE TABLE "application_keys" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "tenant_id" UUID NOT NULL,
    "key_id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "secret_hash" TEXT NOT NULL,
    "allowed_operations" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "expires_at" TIMESTAMPTZ(6),
    "revoked_at" TIMESTAMPTZ(6),
    "last_used_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" UUID NOT NULL,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_by" UUID NOT NULL,

    CONSTRAINT "application_keys_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "application_keys_hash_check" CHECK ("secret_hash" LIKE 'scrypt$%')
);

-- CreateIndex
CREATE UNIQUE INDEX "application_keys_key_id_key" ON "application_keys"("key_id");
CREATE INDEX "application_keys_tenant_id_created_at_id_idx" ON "application_keys"("tenant_id", "created_at", "id");

-- AddForeignKey
ALTER TABLE "application_keys" ADD CONSTRAINT "application_keys_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
