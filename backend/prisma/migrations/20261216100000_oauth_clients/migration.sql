-- US-DEV01-007 (FR-187): OAuth clients of a tenant; only a salted hash of the secret is kept.
CREATE TABLE "oauth_clients" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "tenant_id" UUID NOT NULL,
  "client_id" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "secret_hash" TEXT NOT NULL,
  "redirect_uris" TEXT[] DEFAULT ARRAY[]::TEXT[],
  "scopes" TEXT[] DEFAULT ARRAY[]::TEXT[],
  "last_used_at" TIMESTAMPTZ(6),
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "created_by" UUID NOT NULL,
  CONSTRAINT "oauth_clients_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "oauth_clients_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "oauth_clients_name_check" CHECK (char_length("name") BETWEEN 2 AND 80)
);
CREATE UNIQUE INDEX "oauth_clients_client_id_key" ON "oauth_clients"("client_id");
CREATE INDEX "oauth_clients_tenant_id_created_at_id_idx" ON "oauth_clients"("tenant_id", "created_at", "id");
