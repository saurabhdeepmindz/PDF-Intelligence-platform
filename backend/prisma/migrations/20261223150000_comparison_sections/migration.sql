-- US-CMP01-002: the sections of the two versions, matched by content, kept with the comparison.
ALTER TABLE "document_comparisons" ADD COLUMN "sections" JSONB NOT NULL DEFAULT '[]';
