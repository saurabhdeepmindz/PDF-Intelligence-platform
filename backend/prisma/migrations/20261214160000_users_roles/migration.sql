-- CreateTable
CREATE TABLE "users" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "tenant_id" UUID NOT NULL,
    "email" TEXT NOT NULL,
    "display_name" TEXT,
    "identity_subject" TEXT,
    "status" TEXT NOT NULL,
    "last_sign_in_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" UUID NOT NULL,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_by" UUID NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "users_status_check" CHECK ("status" IN ('active', 'disabled'))
);

CREATE TABLE "roles" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "tenant_id" UUID,
    "name" TEXT NOT NULL,
    "standard" BOOLEAN NOT NULL DEFAULT false,
    "scope" TEXT NOT NULL,
    "rights" JSONB NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" UUID NOT NULL,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_by" UUID NOT NULL,

    CONSTRAINT "roles_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "roles_scope_check" CHECK ("scope" IN ('platform', 'tenant')),
    CONSTRAINT "roles_owner_check" CHECK (("standard" = true AND "tenant_id" IS NULL) OR ("standard" = false AND "tenant_id" IS NOT NULL AND "scope" = 'tenant')),
    CONSTRAINT "roles_rights_check" CHECK (jsonb_typeof("rights") = 'array')
);

CREATE TABLE "user_roles" (
    "user_id" UUID NOT NULL,
    "role_id" UUID NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" UUID NOT NULL,

    CONSTRAINT "user_roles_pkey" PRIMARY KEY ("user_id", "role_id")
);

-- CreateIndex
CREATE INDEX "users_tenant_id_created_at_id_idx" ON "users"("tenant_id", "created_at", "id");
-- A person's e-mail is unique inside a tenant, regardless of letter case.
CREATE UNIQUE INDEX "users_one_email_per_tenant" ON "users"("tenant_id", lower("email"));
CREATE INDEX "roles_tenant_id_created_at_id_idx" ON "roles"("tenant_id", "created_at", "id");
-- A role name is unique inside a tenant and among the standard roles, regardless of letter case.
CREATE UNIQUE INDEX "roles_one_name_per_owner" ON "roles"(COALESCE("tenant_id", '00000000-0000-0000-0000-000000000000'::uuid), lower("name"));
CREATE INDEX "user_roles_role_id_idx" ON "user_roles"("role_id");

-- AddForeignKey
ALTER TABLE "users" ADD CONSTRAINT "users_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "roles" ADD CONSTRAINT "roles_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "user_roles" ADD CONSTRAINT "user_roles_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "user_roles" ADD CONSTRAINT "user_roles_role_id_fkey" FOREIGN KEY ("role_id") REFERENCES "roles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- The six standard roles (rights are a suggestion until the owner answers CQ-03).
INSERT INTO "roles" ("id", "tenant_id", "name", "standard", "scope", "rights", "created_by", "updated_by") VALUES
 ('00000000-0000-4000-8000-000000000101', NULL, 'Platform Admin', true, 'platform', '["documents:read","documents:create","documents:update","documents:delete","documents:download","review:read","review:approve","publish:publish","search:read","users:read","users:manage","roles:manage","keys:manage","settings:manage","audit:read"]', '00000000-0000-4000-8000-000000000000', '00000000-0000-4000-8000-000000000000'),
 ('00000000-0000-4000-8000-000000000102', NULL, 'Tenant Admin', true, 'tenant', '["documents:read","documents:create","documents:update","documents:delete","documents:download","review:read","review:approve","publish:publish","search:read","users:read","users:manage","roles:manage","keys:manage","settings:manage","audit:read"]', '00000000-0000-4000-8000-000000000000', '00000000-0000-4000-8000-000000000000'),
 ('00000000-0000-4000-8000-000000000103', NULL, 'Reviewer', true, 'tenant', '["documents:read","review:read","review:approve","search:read"]', '00000000-0000-4000-8000-000000000000', '00000000-0000-4000-8000-000000000000'),
 ('00000000-0000-4000-8000-000000000104', NULL, 'Publisher', true, 'tenant', '["documents:read","documents:download","publish:publish","search:read"]', '00000000-0000-4000-8000-000000000000', '00000000-0000-4000-8000-000000000000'),
 ('00000000-0000-4000-8000-000000000105', NULL, 'Viewer', true, 'tenant', '["documents:read","search:read"]', '00000000-0000-4000-8000-000000000000', '00000000-0000-4000-8000-000000000000'),
 ('00000000-0000-4000-8000-000000000106', NULL, 'Contributor', true, 'tenant', '["documents:read","documents:create","documents:update","search:read"]', '00000000-0000-4000-8000-000000000000', '00000000-0000-4000-8000-000000000000');
