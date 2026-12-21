-- US-OCR01-002: the text recognised from the scanned pages of one version of a document (one row per version).
CREATE TABLE "ocr_results" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "tenant_id" UUID NOT NULL,
    "document_id" UUID NOT NULL,
    "version" INTEGER NOT NULL,
    "engine" TEXT NOT NULL,
    "settings" JSONB NOT NULL DEFAULT '{}',
    "page_count" INTEGER NOT NULL,
    "pages" JSONB NOT NULL,
    "recognised_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ocr_results_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "ocr_results_version_check" CHECK ("version" >= 1),
    CONSTRAINT "ocr_results_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "ocr_results_document_id_fkey" FOREIGN KEY ("document_id") REFERENCES "documents"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "ocr_results_document_id_version_key" ON "ocr_results"("document_id", "version");
CREATE INDEX "ocr_results_tenant_id_document_id_idx" ON "ocr_results"("tenant_id", "document_id");
