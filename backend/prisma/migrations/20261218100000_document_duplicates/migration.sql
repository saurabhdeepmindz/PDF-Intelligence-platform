-- US-ING01-008: a document stored as a new version of an earlier identical file keeps the number of the first document.
ALTER TABLE "documents" ADD COLUMN "original_id" UUID;
CREATE INDEX "documents_tenant_id_original_id_idx" ON "documents"("tenant_id", "original_id");
