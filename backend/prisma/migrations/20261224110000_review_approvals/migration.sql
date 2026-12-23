-- US-REV01-005: the levels of approval of a review: how many levels are given in this round, and every decision (who, which level, approved or returned, the reason, when).
ALTER TABLE "document_reviews" ADD COLUMN "approval_level" INTEGER NOT NULL DEFAULT 0;
CREATE TABLE "review_approvals" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "tenant_id" UUID NOT NULL,
  "review_id" UUID NOT NULL,
  "level" INTEGER NOT NULL,
  "decision" TEXT NOT NULL,
  "actor_id" TEXT NOT NULL,
  "reason" TEXT,
  "revision" INTEGER NOT NULL,
  "at" TIMESTAMPTZ(6) NOT NULL DEFAULT now(),
  CONSTRAINT "review_approvals_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "review_approvals_tenant_id_review_id_at_idx" ON "review_approvals"("tenant_id", "review_id", "at");
ALTER TABLE "review_approvals" ADD CONSTRAINT "review_approvals_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "review_approvals" ADD CONSTRAINT "review_approvals_review_id_fkey" FOREIGN KEY ("review_id") REFERENCES "document_reviews"("id") ON DELETE CASCADE ON UPDATE CASCADE;
