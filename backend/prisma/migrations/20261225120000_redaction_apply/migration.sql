-- US-RDX01-002: a person decides each find (approve, reject) or adds one; applying a proposal makes a new version of the document.
ALTER TABLE "redactions" ADD COLUMN "applied_version" INTEGER;
ALTER TABLE "redactions" ADD COLUMN "applied_by" TEXT;
ALTER TABLE "redactions" ADD COLUMN "applied_at" TIMESTAMPTZ(6);
ALTER TABLE "redaction_items" ADD COLUMN "source" TEXT NOT NULL DEFAULT 'detected';
ALTER TABLE "redaction_items" ADD COLUMN "decided_by" TEXT;
ALTER TABLE "redaction_items" ADD COLUMN "decided_at" TIMESTAMPTZ(6);
