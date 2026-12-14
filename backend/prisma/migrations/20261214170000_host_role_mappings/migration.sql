-- CreateTable
CREATE TABLE "host_role_mappings" (
    "tenant_id" UUID NOT NULL,
    "host_role" TEXT NOT NULL,
    "role_id" UUID NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" UUID NOT NULL,

    CONSTRAINT "host_role_mappings_pkey" PRIMARY KEY ("tenant_id", "host_role", "role_id"),
    CONSTRAINT "host_role_mappings_host_role_check" CHECK (char_length("host_role") BETWEEN 1 AND 80)
);

-- CreateIndex
CREATE INDEX "host_role_mappings_role_id_idx" ON "host_role_mappings"("role_id");
-- A host role differing only in letter case is the same host role inside a tenant.
CREATE UNIQUE INDEX "host_role_mappings_one_per_case" ON "host_role_mappings"("tenant_id", lower("host_role"), "role_id");

-- AddForeignKey
ALTER TABLE "host_role_mappings" ADD CONSTRAINT "host_role_mappings_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "host_role_mappings" ADD CONSTRAINT "host_role_mappings_role_id_fkey" FOREIGN KEY ("role_id") REFERENCES "roles"("id") ON DELETE CASCADE ON UPDATE CASCADE;
