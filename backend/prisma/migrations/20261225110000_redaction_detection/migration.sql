-- US-RDX01-001: proposals of redaction (sensitive data found in a document version), their items, and the data types a tenant added.
CREATE TABLE "redactions" (
  "id" UUID NOT NULL,
  "tenant_id" UUID NOT NULL,
  "document_id" UUID NOT NULL,
  "version" INTEGER NOT NULL,
  "status" TEXT NOT NULL,
  "item_count" INTEGER NOT NULL,
  "flagged" INTEGER NOT NULL,
  "truncated" BOOLEAN NOT NULL DEFAULT false,
  "created_by" TEXT NOT NULL,
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT now(),
  CONSTRAINT "redactions_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "redactions_tenant_id_document_id_created_at_idx" ON "redactions"("tenant_id", "document_id", "created_at");
ALTER TABLE "redactions" ADD CONSTRAINT "redactions_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "redactions" ADD CONSTRAINT "redactions_document_id_fkey" FOREIGN KEY ("document_id") REFERENCES "documents"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE TABLE "redaction_items" (
  "id" UUID NOT NULL,
  "redaction_id" UUID NOT NULL,
  "tenant_id" UUID NOT NULL,
  "type" TEXT NOT NULL,
  "page" INTEGER NOT NULL,
  "block_id" TEXT NOT NULL,
  "start" INTEGER NOT NULL,
  "end" INTEGER NOT NULL,
  "confidence" DOUBLE PRECISION NOT NULL,
  "level" TEXT NOT NULL,
  "needs_review" BOOLEAN NOT NULL,
  "preview" TEXT NOT NULL,
  "decision" TEXT NOT NULL,
  CONSTRAINT "redaction_items_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "redaction_items_redaction_id_page_idx" ON "redaction_items"("redaction_id", "page");
CREATE INDEX "redaction_items_tenant_id_idx" ON "redaction_items"("tenant_id");
ALTER TABLE "redaction_items" ADD CONSTRAINT "redaction_items_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "redaction_items" ADD CONSTRAINT "redaction_items_redaction_id_fkey" FOREIGN KEY ("redaction_id") REFERENCES "redactions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE TABLE "redaction_types" (
  "id" UUID NOT NULL,
  "tenant_id" UUID NOT NULL,
  "name" TEXT NOT NULL,
  "label" TEXT NOT NULL,
  "mask" TEXT NOT NULL,
  "created_by" TEXT NOT NULL,
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT now(),
  CONSTRAINT "redaction_types_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "redaction_types_tenant_id_name_key" ON "redaction_types"("tenant_id", "name");
ALTER TABLE "redaction_types" ADD CONSTRAINT "redaction_types_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
