-- US-DOC01-008: a legal hold on a document. While the hold stands, no route and no purge removes the document.
ALTER TABLE "documents" ADD COLUMN "legal_hold_at" TIMESTAMPTZ(6);
ALTER TABLE "documents" ADD COLUMN "legal_hold_by" UUID;
ALTER TABLE "documents" ADD COLUMN "legal_hold_reason" TEXT;
