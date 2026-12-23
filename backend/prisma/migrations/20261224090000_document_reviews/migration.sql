-- US-REV01-001: the working draft of the review of a document (one per document), with the sections to edit.
CREATE TABLE "document_reviews" (
  "id" UUID NOT NULL,
  "tenant_id" UUID NOT NULL,
  "document_id" UUID NOT NULL,
  "version" INTEGER NOT NULL,
  "structure_version" INTEGER,
  "status" TEXT NOT NULL DEFAULT 'open',
  "revision" INTEGER NOT NULL DEFAULT 1,
  "nodes" JSONB NOT NULL,
  "summary" JSONB NOT NULL,
  "opened_by" TEXT NOT NULL,
  "claimed_by" TEXT,
  "claimed_at" TIMESTAMPTZ(6),
  "assigned_to" TEXT,
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT now(),
  "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT now(),
  CONSTRAINT "document_reviews_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "document_reviews_tenant_id_status_updated_at_idx" ON "document_reviews"("tenant_id", "status", "updated_at");
ALTER TABLE "document_reviews" ADD CONSTRAINT "document_reviews_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "document_reviews" ADD CONSTRAINT "document_reviews_document_id_fkey" FOREIGN KEY ("document_id") REFERENCES "documents"("id") ON DELETE CASCADE ON UPDATE CASCADE;
