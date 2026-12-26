-- US-FBK01-003: feedback types of a tenant (retired, never deleted, so old feedback keeps its type)
CREATE TABLE "feedback_types" (
  "id" UUID NOT NULL,
  "tenant_id" UUID NOT NULL,
  "key" TEXT NOT NULL,
  "label" TEXT NOT NULL,
  "labels" JSONB NOT NULL,
  "retired" BOOLEAN NOT NULL,
  "sort" INTEGER NOT NULL,
  "created_by" TEXT,
  "created_at" TIMESTAMPTZ(6) NOT NULL,
  "updated_at" TIMESTAMPTZ(6) NOT NULL,
  CONSTRAINT "feedback_types_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "feedback_types_tenant_id_key_key" ON "feedback_types"("tenant_id", "key");
ALTER TABLE "feedback_types" ADD CONSTRAINT "feedback_types_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
