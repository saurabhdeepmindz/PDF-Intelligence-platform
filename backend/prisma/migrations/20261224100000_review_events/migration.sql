-- US-REV01-002: every change made during a review, with who, what (before and after) and when; kept for the change history.
CREATE TABLE "review_events" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "tenant_id" UUID NOT NULL,
  "review_id" UUID NOT NULL,
  "seq" INTEGER NOT NULL,
  "actor_id" TEXT NOT NULL,
  "kind" TEXT NOT NULL,
  "node_id" TEXT,
  "before" JSONB NOT NULL,
  "after" JSONB NOT NULL,
  "undo_of" INTEGER,
  "at" TIMESTAMPTZ(6) NOT NULL DEFAULT now(),
  CONSTRAINT "review_events_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "review_events_review_id_seq_key" ON "review_events"("review_id", "seq");
CREATE INDEX "review_events_tenant_id_review_id_seq_idx" ON "review_events"("tenant_id", "review_id", "seq");
ALTER TABLE "review_events" ADD CONSTRAINT "review_events_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "review_events" ADD CONSTRAINT "review_events_review_id_fkey" FOREIGN KEY ("review_id") REFERENCES "document_reviews"("id") ON DELETE CASCADE ON UPDATE CASCADE;
