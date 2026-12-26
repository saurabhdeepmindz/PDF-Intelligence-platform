-- US-RDX01-004: signing identities of a tenant (certificate in the open, private key sealed)
CREATE TABLE "signing_identities" (
  "id" UUID NOT NULL,
  "tenant_id" UUID NOT NULL,
  "name" TEXT NOT NULL,
  "provider" TEXT NOT NULL,
  "subject" TEXT NOT NULL,
  "issuer" TEXT NOT NULL,
  "fingerprint" TEXT NOT NULL,
  "not_after" TIMESTAMPTZ(6) NOT NULL,
  "certificate_pem" TEXT NOT NULL,
  "sealed_key" TEXT NOT NULL,
  "created_by" TEXT NOT NULL,
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "signing_identities_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "signing_identities_tenant_id_name_key" ON "signing_identities"("tenant_id", "name");
CREATE UNIQUE INDEX "signing_identities_tenant_id_fingerprint_key" ON "signing_identities"("tenant_id", "fingerprint");
ALTER TABLE "signing_identities" ADD CONSTRAINT "signing_identities_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
