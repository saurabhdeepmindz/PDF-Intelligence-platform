-- US-GEN01-005: a clean document re-assembled from a review is kept beside the original with its own number; a draft is marked.
ALTER TABLE "document_exports" ADD COLUMN "assembly_no" INTEGER;
ALTER TABLE "document_exports" ADD COLUMN "draft" BOOLEAN NOT NULL DEFAULT false;
CREATE UNIQUE INDEX "document_exports_tenant_id_document_id_assembly_no_key" ON "document_exports"("tenant_id", "document_id", "assembly_no");
