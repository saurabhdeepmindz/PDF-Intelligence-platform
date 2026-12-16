-- US-ING01-003 (ING-03): a large file is sent as numbered parts and joined into one document.
CREATE TABLE "document_uploads" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "tenant_id" UUID NOT NULL,
  "file_name" TEXT NOT NULL,
  "size_bytes" INTEGER NOT NULL,
  "part_size_bytes" INTEGER NOT NULL,
  "total_parts" INTEGER NOT NULL,
  "sha256" TEXT,
  "fields" JSONB NOT NULL DEFAULT '{}',
  "status" TEXT NOT NULL DEFAULT 'open',
  "expires_at" TIMESTAMPTZ(6) NOT NULL,
  "document_id" UUID,
  "created_by" UUID NOT NULL,
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "document_uploads_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "document_uploads_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "document_uploads_status_check" CHECK ("status" IN ('open', 'completed', 'cancelled', 'expired')),
  CONSTRAINT "document_uploads_size_check" CHECK ("size_bytes" > 0 AND "part_size_bytes" > 0 AND "total_parts" BETWEEN 1 AND 10000)
);
CREATE INDEX "document_uploads_tenant_id_status_idx" ON "document_uploads"("tenant_id", "status");
CREATE INDEX "document_uploads_status_expires_at_idx" ON "document_uploads"("status", "expires_at");

CREATE TABLE "document_upload_parts" (
  "upload_id" UUID NOT NULL,
  "part_number" INTEGER NOT NULL,
  "size_bytes" INTEGER NOT NULL,
  "sha256" TEXT NOT NULL,
  "storage_key" TEXT NOT NULL,
  "received_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "document_upload_parts_pkey" PRIMARY KEY ("upload_id", "part_number"),
  CONSTRAINT "document_upload_parts_upload_id_fkey" FOREIGN KEY ("upload_id") REFERENCES "document_uploads"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "document_upload_parts_number_check" CHECK ("part_number" BETWEEN 1 AND 10000)
);
