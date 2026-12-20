-- US-EXT01-005: what belongs to the whole document and not to a page (the outline now; links and file properties later).
ALTER TABLE "extracted_content" ADD COLUMN "extras" JSONB NOT NULL DEFAULT '{}';
