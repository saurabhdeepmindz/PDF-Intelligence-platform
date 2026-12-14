-- Prompt versions (US-AIG01-007). Every change is a new row; earlier versions stay. At most one active version per slot and scope.
CREATE TABLE "prompts" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "scope_key" TEXT NOT NULL,
  "tenant_id" UUID,
  "task" TEXT NOT NULL,
  "document_type" TEXT,
  "slot" TEXT NOT NULL,
  "version" INTEGER NOT NULL,
  "text" TEXT NOT NULL,
  "state" TEXT NOT NULL,
  "active_slot" TEXT,
  "created_by" UUID NOT NULL,
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT now(),
  "approved_by" UUID,
  "approved_at" TIMESTAMPTZ(6),
  CONSTRAINT "prompts_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "prompts_state_check" CHECK ("state" IN ('draft', 'approved', 'active', 'retired')),
  CONSTRAINT "prompts_version_check" CHECK ("version" >= 1),
  CONSTRAINT "prompts_scope_check" CHECK (("scope_key" = 'platform' AND "tenant_id" IS NULL) OR ("scope_key" <> 'platform' AND "tenant_id" IS NOT NULL AND "scope_key" = "tenant_id"::text)),
  CONSTRAINT "prompts_active_check" CHECK (("state" = 'active') = ("active_slot" IS NOT NULL)),
  CONSTRAINT "prompts_text_check" CHECK (length("text") BETWEEN 10 AND 20000)
);
CREATE UNIQUE INDEX "prompts_scope_key_slot_version_key" ON "prompts"("scope_key", "slot", "version");
CREATE UNIQUE INDEX "prompts_active_slot_key" ON "prompts"("active_slot");
CREATE INDEX "prompts_scope_key_created_at_idx" ON "prompts"("scope_key", "created_at");
ALTER TABLE "prompts" ADD CONSTRAINT "prompts_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
