-- CreateTable
CREATE TABLE "secure_links" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "tenant_id" UUID NOT NULL,
    "document_id" UUID NOT NULL,
    "purpose" TEXT NOT NULL,
    "expires_at" TIMESTAMPTZ(6) NOT NULL,
    "cancelled_at" TIMESTAMPTZ(6),
    "use_count" INTEGER NOT NULL DEFAULT 0,
    "last_used_at" TIMESTAMPTZ(6),
    "created_by" UUID NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "secure_links_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "secure_links_purpose_check" CHECK ("purpose" IN ('download', 'preview')),
    CONSTRAINT "secure_links_use_count_check" CHECK ("use_count" >= 0)
);

-- CreateIndex
CREATE INDEX "secure_links_tenant_id_document_id_idx" ON "secure_links"("tenant_id", "document_id");

-- AddForeignKey
ALTER TABLE "secure_links" ADD CONSTRAINT "secure_links_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
