-- US-OPS01-001: the page count of a document (read at upload) and the table of requests to change documents.
ALTER TABLE "documents" ADD COLUMN "page_count" INTEGER;

CREATE TABLE "document_operations" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "tenant_id" UUID NOT NULL,
    "kind" TEXT NOT NULL,
    "source_ids" UUID[],
    "params" JSONB NOT NULL DEFAULT '{}',
    "state" TEXT NOT NULL DEFAULT 'queued',
    "result_ids" UUID[] DEFAULT ARRAY[]::UUID[],
    "requested_by" UUID NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "document_operations_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "document_operations_state_check" CHECK ("state" IN ('queued', 'running', 'completed', 'failed', 'cancelled')),
    CONSTRAINT "document_operations_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
CREATE INDEX "document_operations_tenant_id_created_at_id_idx" ON "document_operations"("tenant_id", "created_at", "id");
