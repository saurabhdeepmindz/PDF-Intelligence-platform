-- CreateTable
CREATE TABLE "security_settings" (
    "tenant_id" UUID NOT NULL,
    "sso_method" TEXT NOT NULL DEFAULT 'none',
    "issuer" TEXT,
    "audience" TEXT,
    "jwks_uri" TEXT,
    "access_token_minutes" INTEGER NOT NULL DEFAULT 15,
    "session_max_hours" INTEGER NOT NULL DEFAULT 8,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" UUID NOT NULL,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_by" UUID NOT NULL,

    CONSTRAINT "security_settings_pkey" PRIMARY KEY ("tenant_id"),
    CONSTRAINT "security_settings_method_check" CHECK ("sso_method" IN ('none', 'oidc')),
    CONSTRAINT "security_settings_token_minutes_check" CHECK ("access_token_minutes" BETWEEN 5 AND 60),
    CONSTRAINT "security_settings_session_hours_check" CHECK ("session_max_hours" BETWEEN 1 AND 24),
    -- Sign-in cannot be switched on without its issuer, audience and key address.
    CONSTRAINT "security_settings_oidc_complete_check" CHECK ("sso_method" = 'none' OR ("issuer" IS NOT NULL AND "audience" IS NOT NULL AND "jwks_uri" IS NOT NULL))
);

-- AddForeignKey
ALTER TABLE "security_settings" ADD CONSTRAINT "security_settings_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
