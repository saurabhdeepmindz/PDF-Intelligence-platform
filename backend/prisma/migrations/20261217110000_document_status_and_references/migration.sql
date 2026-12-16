-- US-ING01-006 (ING-06): an external reference number and owner information are kept with a document.
-- US-ING01-009 (ING-09): every change of a document status is recorded with its time.
ALTER TABLE "documents" ADD COLUMN "external_ref" TEXT, ADD COLUMN "owner" TEXT;
ALTER TABLE "documents" ADD CONSTRAINT "documents_external_ref_check" CHECK ("external_ref" IS NULL OR char_length("external_ref") BETWEEN 1 AND 100);
ALTER TABLE "documents" ADD CONSTRAINT "documents_owner_check" CHECK ("owner" IS NULL OR char_length("owner") BETWEEN 1 AND 100);

CREATE TABLE "document_status_events" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "document_id" UUID NOT NULL,
  "tenant_id" UUID NOT NULL,
  "status" TEXT NOT NULL,
  "reason" TEXT,
  "at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "document_status_events_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "document_status_events_document_id_fkey" FOREIGN KEY ("document_id") REFERENCES "documents"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "document_status_events_status_check" CHECK ("status" IN ('Uploaded', 'Queued', 'Processing', 'Needs Review', 'Completed', 'Failed'))
);
CREATE INDEX "document_status_events_document_id_at_id_idx" ON "document_status_events"("document_id", "at", "id");
INSERT INTO "document_status_events" ("document_id", "tenant_id", "status", "at") SELECT "id", "tenant_id", "status", "created_at" FROM "documents";
