-- US-REV01-008: the corrections of a reviewer to an extracted table, form field or key-value pair: the machine value is kept beside the corrected value, marked human-verified.
CREATE TABLE "review_corrections" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "tenant_id" UUID NOT NULL,
  "review_id" UUID NOT NULL,
  "extraction_id" TEXT NOT NULL,
  "kind" TEXT NOT NULL,
  "original" JSONB NOT NULL,
  "current" JSONB NOT NULL,
  "verified_by" TEXT NOT NULL,
  "verified_at" TIMESTAMPTZ(6) NOT NULL DEFAULT now(),
  CONSTRAINT "review_corrections_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "review_corrections_review_id_extraction_id_key" ON "review_corrections"("review_id", "extraction_id");
CREATE INDEX "review_corrections_tenant_id_review_id_idx" ON "review_corrections"("tenant_id", "review_id");
ALTER TABLE "review_corrections" ADD CONSTRAINT "review_corrections_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "review_corrections" ADD CONSTRAINT "review_corrections_review_id_fkey" FOREIGN KEY ("review_id") REFERENCES "document_reviews"("id") ON DELETE CASCADE ON UPDATE CASCADE;
