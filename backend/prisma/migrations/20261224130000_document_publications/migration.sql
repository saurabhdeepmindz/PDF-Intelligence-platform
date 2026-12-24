-- US-PUB01-001: the publication of a document (one row for each document: one published version at a time).
CREATE TABLE "document_publications" (
  "id" UUID NOT NULL,
  "tenant_id" UUID NOT NULL,
  "document_id" UUID NOT NULL,
  "status" TEXT NOT NULL DEFAULT 'unpublished',
  "version" INTEGER,
  "revision" INTEGER,
  "note" TEXT,
  "published_by" TEXT,
  "published_at" TIMESTAMPTZ(6),
  "unpublished_by" TEXT,
  "unpublished_at" TIMESTAMPTZ(6),
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT now(),
  "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT now(),
  CONSTRAINT "document_publications_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "document_publications_document_id_key" ON "document_publications"("document_id");
CREATE INDEX "document_publications_tenant_id_status_idx" ON "document_publications"("tenant_id", "status");
ALTER TABLE "document_publications" ADD CONSTRAINT "document_publications_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "document_publications" ADD CONSTRAINT "document_publications_document_id_fkey" FOREIGN KEY ("document_id") REFERENCES "documents"("id") ON DELETE CASCADE ON UPDATE CASCADE;
