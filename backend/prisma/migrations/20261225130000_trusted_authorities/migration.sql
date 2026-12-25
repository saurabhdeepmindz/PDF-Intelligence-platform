-- US-RDX01-003: certificate authorities a tenant trusts for the check of digital signatures
CREATE TABLE "trusted_authorities" (
  "id" UUID NOT NULL,
  "tenant_id" UUID NOT NULL,
  "name" TEXT NOT NULL,
  "subject" TEXT NOT NULL,
  "fingerprint" TEXT NOT NULL,
  "pem" TEXT NOT NULL,
  "not_after" TIMESTAMPTZ(6) NOT NULL,
  "created_by" TEXT NOT NULL,
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "trusted_authorities_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "trusted_authorities_tenant_id_name_key" ON "trusted_authorities"("tenant_id", "name");
CREATE UNIQUE INDEX "trusted_authorities_tenant_id_fingerprint_key" ON "trusted_authorities"("tenant_id", "fingerprint");
ALTER TABLE "trusted_authorities" ADD CONSTRAINT "trusted_authorities_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
