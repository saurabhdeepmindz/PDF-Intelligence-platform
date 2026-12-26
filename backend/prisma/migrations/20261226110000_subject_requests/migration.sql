-- US-RDX01-006: data-subject requests of a tenant (the value looked for is never kept)
CREATE TABLE "subject_requests" (
  "id" UUID NOT NULL,
  "tenant_id" UUID NOT NULL,
  "kind" TEXT NOT NULL,
  "status" TEXT NOT NULL,
  "reference" TEXT,
  "purpose" TEXT,
  "identifier_length" INTEGER NOT NULL,
  "received_at" TIMESTAMPTZ(6) NOT NULL,
  "due_at" TIMESTAMPTZ(6) NOT NULL,
  "completed_at" TIMESTAMPTZ(6),
  "documents_scanned" INTEGER NOT NULL,
  "documents_matched" INTEGER NOT NULL,
  "occurrences" INTEGER NOT NULL,
  "versions_made" INTEGER NOT NULL,
  "truncated" BOOLEAN NOT NULL,
  "failure" TEXT,
  "results" JSONB NOT NULL,
  "created_by" TEXT NOT NULL,
  CONSTRAINT "subject_requests_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "subject_requests_tenant_id_received_at_idx" ON "subject_requests"("tenant_id", "received_at");
ALTER TABLE "subject_requests" ADD CONSTRAINT "subject_requests_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
