-- US-PUB01-006: download, print and copy allowed or blocked for each document.
ALTER TABLE "document_publications" ADD COLUMN "allow_download" BOOLEAN NOT NULL DEFAULT true;
ALTER TABLE "document_publications" ADD COLUMN "allow_print" BOOLEAN NOT NULL DEFAULT true;
ALTER TABLE "document_publications" ADD COLUMN "allow_copy" BOOLEAN NOT NULL DEFAULT true;
ALTER TABLE "document_publications" ADD COLUMN "controls_by" TEXT;
ALTER TABLE "document_publications" ADD COLUMN "controls_at" TIMESTAMPTZ(6);
