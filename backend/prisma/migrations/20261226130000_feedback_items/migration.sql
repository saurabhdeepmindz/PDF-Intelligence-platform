-- US-FBK01-002: feedback left on a place in a document (the place, the version and the author never change)
CREATE TABLE "feedback_items" (
  "id" UUID NOT NULL,
  "tenant_id" UUID NOT NULL,
  "document_id" UUID NOT NULL,
  "version" INTEGER NOT NULL,
  "anchor_kind" TEXT NOT NULL,
  "section_id" TEXT,
  "block_id" TEXT,
  "start" INTEGER,
  "end" INTEGER,
  "quote" TEXT,
  "page" INTEGER,
  "type_key" TEXT NOT NULL,
  "body" TEXT NOT NULL,
  "status" TEXT NOT NULL,
  "visibility" TEXT NOT NULL,
  "author_id" TEXT NOT NULL,
  "created_at" TIMESTAMPTZ(6) NOT NULL,
  CONSTRAINT "feedback_items_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "feedback_items_tenant_id_document_id_created_at_idx" ON "feedback_items"("tenant_id", "document_id", "created_at");
ALTER TABLE "feedback_items" ADD CONSTRAINT "feedback_items_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
