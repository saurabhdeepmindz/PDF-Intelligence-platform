-- US-CMP01-005: the regions that differ, page by page, kept with the comparison for the visual comparison.
ALTER TABLE "document_comparisons" ADD COLUMN "visual" JSONB;
