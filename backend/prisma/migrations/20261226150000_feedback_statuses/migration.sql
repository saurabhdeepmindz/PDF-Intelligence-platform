-- US-FBK01-006: the statuses of a tenant and the history of each change of status
CREATE TABLE "feedback_statuses" (
  "tenant_id" UUID NOT NULL,
  "key" TEXT NOT NULL,
  "label" TEXT NOT NULL,
  "closed" BOOLEAN NOT NULL,
  "position" INTEGER NOT NULL,
  CONSTRAINT "feedback_statuses_pkey" PRIMARY KEY ("tenant_id", "key")
);
ALTER TABLE "feedback_statuses" ADD CONSTRAINT "feedback_statuses_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

CREATE TABLE "feedback_status_changes" (
  "id" UUID NOT NULL,
  "tenant_id" UUID NOT NULL,
  "feedback_id" UUID NOT NULL,
  "from_status" TEXT NOT NULL,
  "to_status" TEXT NOT NULL,
  "actor_id" TEXT NOT NULL,
  "note" TEXT,
  "created_at" TIMESTAMPTZ(6) NOT NULL,
  CONSTRAINT "feedback_status_changes_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "feedback_status_changes_tenant_id_feedback_id_created_at_idx" ON "feedback_status_changes"("tenant_id", "feedback_id", "created_at");
ALTER TABLE "feedback_status_changes" ADD CONSTRAINT "feedback_status_changes_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
