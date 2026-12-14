-- CreateTable
CREATE TABLE "workspaces" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "tenant_id" UUID NOT NULL,
    "parent_id" UUID,
    "name" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" UUID NOT NULL,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_by" UUID NOT NULL,

    CONSTRAINT "workspaces_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "workspaces_kind_check" CHECK ("kind" IN ('organisation', 'department', 'project')),
    CONSTRAINT "workspaces_root_check" CHECK (("kind" = 'organisation') = ("parent_id" IS NULL))
);

-- CreateIndex
CREATE INDEX "workspaces_tenant_id_created_at_id_idx" ON "workspaces"("tenant_id", "created_at", "id");

-- Names are unique among the children of one parent (roots share the nil parent), ignoring letter case.
CREATE UNIQUE INDEX "workspaces_sibling_name_key" ON "workspaces"("tenant_id", COALESCE("parent_id", '00000000-0000-0000-0000-000000000000'::uuid), lower("name"));

-- AddForeignKey
ALTER TABLE "workspaces" ADD CONSTRAINT "workspaces_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "workspaces" ADD CONSTRAINT "workspaces_parent_id_fkey" FOREIGN KEY ("parent_id") REFERENCES "workspaces"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
