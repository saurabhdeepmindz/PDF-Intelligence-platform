-- US-ING01-004: the address a document was fetched from (no query part, no credential).
ALTER TABLE "documents" ADD COLUMN "source_location" TEXT;
