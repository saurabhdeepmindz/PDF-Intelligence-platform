-- US-EXT01-001: the text and layout read from one version of a document (one row per version).
CREATE TABLE "extracted_content" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "tenant_id" UUID NOT NULL,
    "document_id" UUID NOT NULL,
    "version" INTEGER NOT NULL,
    "engine" TEXT NOT NULL,
    "page_count" INTEGER NOT NULL,
    "pages" JSONB NOT NULL,
    "extracted_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "extracted_content_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "extracted_content_version_check" CHECK ("version" >= 1),
    CONSTRAINT "extracted_content_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "extracted_content_document_id_fkey" FOREIGN KEY ("document_id") REFERENCES "documents"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "extracted_content_document_id_version_key" ON "extracted_content"("document_id", "version");
CREATE INDEX "extracted_content_tenant_id_document_id_idx" ON "extracted_content"("tenant_id", "document_id");
