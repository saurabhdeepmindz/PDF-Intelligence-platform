-- US-PUB01-008: scheduled publishing and expiry (instants kept in UTC; the tenant time zone is applied when they are read and set).
ALTER TABLE "document_publications" ADD COLUMN "scheduled_publish_at" TIMESTAMPTZ(6);
ALTER TABLE "document_publications" ADD COLUMN "scheduled_expire_at" TIMESTAMPTZ(6);
ALTER TABLE "document_publications" ADD COLUMN "schedule_by" TEXT;
ALTER TABLE "document_publications" ADD COLUMN "schedule_at" TIMESTAMPTZ(6);
ALTER TABLE "document_publications" ADD COLUMN "expired_at" TIMESTAMPTZ(6);
CREATE INDEX "document_publications_scheduled_publish_at_idx" ON "document_publications"("scheduled_publish_at");
CREATE INDEX "document_publications_scheduled_expire_at_idx" ON "document_publications"("scheduled_expire_at");
