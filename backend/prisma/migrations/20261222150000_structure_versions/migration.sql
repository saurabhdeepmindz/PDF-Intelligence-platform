-- US-STR01-009: the structures built for a document, one row per build, numbered within the version of the document.
CREATE TABLE "structure_versions" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "tenant_id" UUID NOT NULL,
    "document_id" UUID NOT NULL,
    "doc_version" INTEGER NOT NULL,
    "number" INTEGER NOT NULL,
    "scope" JSONB NOT NULL,
    "profile" TEXT,
    "model" TEXT NOT NULL,
    "requested_by" TEXT NOT NULL,
    "operation_id" UUID NOT NULL,
    "result" JSONB NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "structure_versions_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "structure_versions_number_check" CHECK ("doc_version" >= 1 AND "number" >= 1),
    CONSTRAINT "structure_versions_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "structure_versions_document_id_fkey" FOREIGN KEY ("document_id") REFERENCES "documents"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "structure_versions_document_id_doc_version_number_key" ON "structure_versions"("document_id", "doc_version", "number");
CREATE INDEX "structure_versions_tenant_id_document_id_idx" ON "structure_versions"("tenant_id", "document_id");
