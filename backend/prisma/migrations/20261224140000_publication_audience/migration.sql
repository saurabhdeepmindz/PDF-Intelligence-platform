-- US-PUB01-002: who may see the published document (all users, or chosen roles and groups named by the consuming application).
ALTER TABLE "document_publications" ADD COLUMN "audience_mode" TEXT NOT NULL DEFAULT 'all';
ALTER TABLE "document_publications" ADD COLUMN "audience_roles" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[];
ALTER TABLE "document_publications" ADD COLUMN "audience_groups" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[];
ALTER TABLE "document_publications" ADD COLUMN "audience_by" TEXT;
ALTER TABLE "document_publications" ADD COLUMN "audience_at" TIMESTAMPTZ(6);
