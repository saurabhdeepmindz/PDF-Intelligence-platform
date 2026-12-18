-- US-VAL01-006: the kind of PDF (native, scanned, mixed, form-based, image-only), how it was decided, and the class of each page of a mixed file.
ALTER TABLE "documents" ADD COLUMN "classification" TEXT;
ALTER TABLE "documents" ADD COLUMN "classification_source" TEXT;
ALTER TABLE "documents" ADD COLUMN "page_classes" JSONB;
ALTER TABLE "documents" ADD CONSTRAINT "documents_classification_check" CHECK ("classification" IS NULL OR "classification" IN ('native', 'scanned', 'mixed', 'form_based', 'image_only'));
ALTER TABLE "documents" ADD CONSTRAINT "documents_classification_source_check" CHECK ("classification_source" IS NULL OR "classification_source" IN ('detected', 'override'));
