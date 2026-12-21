-- US-STR01-011: corrections of reviewers that the structuring learns from, one row per kind of document and heading key, for one tenant only.
CREATE TABLE "structure_lessons" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "tenant_id" UUID NOT NULL,
    "doc_type" TEXT NOT NULL DEFAULT '',
    "key" TEXT NOT NULL,
    "verdict" TEXT NOT NULL,
    "level" INTEGER NOT NULL DEFAULT 0,
    "times" INTEGER NOT NULL DEFAULT 1,
    "created_by" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "structure_lessons_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "structure_lessons_verdict_check" CHECK ("verdict" IN ('heading', 'content')),
    CONSTRAINT "structure_lessons_level_check" CHECK ("level" >= 0 AND "level" <= 6),
    CONSTRAINT "structure_lessons_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "structure_lessons_tenant_id_doc_type_key_key" ON "structure_lessons"("tenant_id", "doc_type", "key");
CREATE INDEX "structure_lessons_tenant_id_idx" ON "structure_lessons"("tenant_id");
