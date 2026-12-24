-- US-GEN01-001: the exports of the structured content of a document (the file is kept in the document storage).
CREATE TABLE "document_exports" (
  "id" UUID NOT NULL,
  "tenant_id" UUID NOT NULL,
  "document_id" UUID NOT NULL,
  "format" TEXT NOT NULL,
  "version" INTEGER NOT NULL,
  "revision" INTEGER,
  "source" TEXT NOT NULL,
  "node_count" INTEGER NOT NULL,
  "file_name" TEXT NOT NULL,
  "content_type" TEXT NOT NULL,
  "size_bytes" INTEGER NOT NULL,
  "sha256" TEXT NOT NULL,
  "storage_key" TEXT NOT NULL,
  "created_by" TEXT NOT NULL,
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT now(),
  CONSTRAINT "document_exports_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "document_exports_tenant_id_document_id_created_at_idx" ON "document_exports"("tenant_id", "document_id", "created_at");
ALTER TABLE "document_exports" ADD CONSTRAINT "document_exports_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "document_exports" ADD CONSTRAINT "document_exports_document_id_fkey" FOREIGN KEY ("document_id") REFERENCES "documents"("id") ON DELETE CASCADE ON UPDATE CASCADE;
