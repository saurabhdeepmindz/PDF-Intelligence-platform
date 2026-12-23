-- US-CMP01-004: the feedback of the earlier version that was carried to the new version, kept with the comparison.
ALTER TABLE "document_comparisons" ADD COLUMN "carried" JSONB NOT NULL DEFAULT '[]';
