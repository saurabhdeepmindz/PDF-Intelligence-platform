-- US-STR01-010: document type profiles of a tenant, versioned (one row per version).
CREATE TABLE "structure_profiles" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "tenant_id" UUID NOT NULL,
    "code" TEXT NOT NULL,
    "version" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "doc_type" TEXT NOT NULL,
    "definition" JSONB NOT NULL,
    "created_by" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "structure_profiles_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "structure_profiles_version_check" CHECK ("version" >= 1),
    CONSTRAINT "structure_profiles_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "structure_profiles_tenant_id_code_version_key" ON "structure_profiles"("tenant_id", "code", "version");
CREATE INDEX "structure_profiles_tenant_id_code_idx" ON "structure_profiles"("tenant_id", "code");
