-- US-DOC01-010: the storage backends a deployment can use (local disk, NFS, S3-compatible, Azure, Google Cloud). Exactly one is in use. A secret is kept sealed.
CREATE TABLE "storage_backends" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "kind" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "settings" JSONB NOT NULL DEFAULT '{}',
    "secret_sealed" TEXT,
    "enabled" BOOLEAN NOT NULL DEFAULT false,
    "active" BOOLEAN NOT NULL DEFAULT false,
    "last_test_ok" BOOLEAN,
    "last_test_message" TEXT,
    "last_test_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "storage_backends_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "storage_backends_kind_check" CHECK ("kind" IN ('local', 'nfs', 's3', 'azure', 'gcs'))
);
CREATE UNIQUE INDEX "storage_backends_name_key" ON "storage_backends"("name");
-- Only one backend can be in use.
CREATE UNIQUE INDEX "storage_backends_one_active" ON "storage_backends" ((true)) WHERE "active";
INSERT INTO "storage_backends" ("kind", "name", "enabled", "active") VALUES
  ('local', 'Local disk', true, true),
  ('nfs', 'NFS share', false, false),
  ('s3', 'S3-compatible object storage', false, false),
  ('azure', 'Azure Blob Storage', false, false),
  ('gcs', 'Google Cloud Storage', false, false);
