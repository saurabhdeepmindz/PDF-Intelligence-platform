-- US-CMP01-001: the result of comparing two versions of one document.
CREATE TABLE "document_comparisons" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "tenant_id" UUID NOT NULL,
    "document_id" UUID NOT NULL,
    "from_version" INTEGER NOT NULL,
    "to_version" INTEGER NOT NULL,
    "options" JSONB NOT NULL,
    "stats" JSONB NOT NULL,
    "changes" JSONB NOT NULL,
    "created_by" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "document_comparisons_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "document_comparisons_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "document_comparisons_document_id_fkey" FOREIGN KEY ("document_id") REFERENCES "documents"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX "document_comparisons_tenant_id_document_id_created_at_idx" ON "document_comparisons"("tenant_id", "document_id", "created_at");
