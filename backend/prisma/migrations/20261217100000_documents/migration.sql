-- US-ING01-001 (ING-01): one row per document of a tenant. The file itself is kept by the storage port; the row keeps its key, size and content hash.
CREATE TABLE "documents" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "tenant_id" UUID NOT NULL,
  "title" TEXT NOT NULL,
  "description" TEXT,
  "tags" TEXT[] DEFAULT ARRAY[]::TEXT[],
  "metadata" JSONB NOT NULL DEFAULT '{}',
  "profile" TEXT NOT NULL,
  "status" TEXT NOT NULL DEFAULT 'Uploaded',
  "status_reason" TEXT,
  "version" INTEGER NOT NULL DEFAULT 1,
  "original_name" TEXT NOT NULL,
  "content_type" TEXT NOT NULL,
  "size_bytes" INTEGER NOT NULL,
  "content_hash" TEXT NOT NULL,
  "storage_key" TEXT NOT NULL,
  "job_id" UUID,
  "created_by" UUID NOT NULL,
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "deleted_at" TIMESTAMPTZ(6),
  CONSTRAINT "documents_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "documents_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "documents_status_check" CHECK ("status" IN ('Uploaded', 'Queued', 'Processing', 'Needs Review', 'Completed', 'Failed')),
  CONSTRAINT "documents_title_check" CHECK (char_length("title") BETWEEN 1 AND 200),
  CONSTRAINT "documents_hash_check" CHECK ("content_hash" ~ '^[0-9a-f]{64}$')
);
CREATE INDEX "documents_tenant_id_created_at_id_idx" ON "documents"("tenant_id", "created_at", "id");
CREATE INDEX "documents_tenant_id_content_hash_idx" ON "documents"("tenant_id", "content_hash");
