-- US-DOC01-007: the lifecycle state of a document (Draft, In Review, Approved, Published, Archived, Deleted) and every change of it with the person, time and comment.
ALTER TABLE "documents" ADD COLUMN "lifecycle_state" TEXT NOT NULL DEFAULT 'Draft';
ALTER TABLE "documents" ADD CONSTRAINT "documents_lifecycle_state_check" CHECK ("lifecycle_state" IN ('Draft', 'In Review', 'Approved', 'Published', 'Archived', 'Deleted'));
CREATE TABLE "document_lifecycle_events" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "tenant_id" UUID NOT NULL,
    "document_id" UUID NOT NULL,
    "from_state" TEXT NOT NULL,
    "to_state" TEXT NOT NULL,
    "comment" TEXT,
    "actor_id" UUID NOT NULL,
    "at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "document_lifecycle_events_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "document_lifecycle_events_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "document_lifecycle_events_document_id_fkey" FOREIGN KEY ("document_id") REFERENCES "documents"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX "document_lifecycle_events_tenant_id_document_id_at_id_idx" ON "document_lifecycle_events"("tenant_id", "document_id", "at", "id");
