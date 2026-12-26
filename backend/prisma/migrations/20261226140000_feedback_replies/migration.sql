-- US-FBK01-005: replies to feedback (a reply shows when it was edited)
CREATE TABLE "feedback_replies" (
  "id" UUID NOT NULL,
  "tenant_id" UUID NOT NULL,
  "feedback_id" UUID NOT NULL,
  "author_id" TEXT NOT NULL,
  "body" TEXT NOT NULL,
  "created_at" TIMESTAMPTZ(6) NOT NULL,
  "edited_at" TIMESTAMPTZ(6),
  CONSTRAINT "feedback_replies_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "feedback_replies_tenant_id_feedback_id_created_at_idx" ON "feedback_replies"("tenant_id", "feedback_id", "created_at");
ALTER TABLE "feedback_replies" ADD CONSTRAINT "feedback_replies_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
