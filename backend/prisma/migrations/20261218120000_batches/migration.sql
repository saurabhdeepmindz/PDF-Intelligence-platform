-- US-ING01-002: a batch of documents sent together; each document keeps its own row, job and status.
CREATE TABLE "batches" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "tenant_id" UUID NOT NULL,
    "title" TEXT,
    "file_count" INTEGER NOT NULL,
    "total_bytes" INTEGER NOT NULL,
    "refused" JSONB NOT NULL DEFAULT '[]',
    "created_by" UUID NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "batches_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "batches_file_count_check" CHECK ("file_count" >= 1),
    CONSTRAINT "batches_title_check" CHECK ("title" IS NULL OR (char_length("title") >= 1 AND char_length("title") <= 200))
);
CREATE INDEX "batches_tenant_id_created_at_id_idx" ON "batches"("tenant_id", "created_at", "id");
ALTER TABLE "batches" ADD CONSTRAINT "batches_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "documents" ADD COLUMN "batch_id" UUID;
CREATE INDEX "documents_tenant_id_batch_id_idx" ON "documents"("tenant_id", "batch_id");
