-- AI providers of the platform (US-AIG01-004). Key material is never here: only a reference to the key service.
CREATE TABLE "ai_providers" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "name" TEXT NOT NULL,
  "kind" TEXT NOT NULL,
  "adapter" TEXT NOT NULL,
  "base_url" TEXT,
  "key_ref" TEXT,
  "enabled" BOOLEAN NOT NULL DEFAULT true,
  "health" TEXT,
  "health_checked_at" TIMESTAMPTZ(6),
  "created_by" UUID NOT NULL,
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT now(),
  "updated_by" UUID NOT NULL,
  "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT now(),
  CONSTRAINT "ai_providers_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "ai_providers_kind_check" CHECK ("kind" IN ('cloud', 'local')),
  CONSTRAINT "ai_providers_adapter_check" CHECK ("adapter" IN ('openai', 'anthropic', 'openai_compatible')),
  CONSTRAINT "ai_providers_health_check" CHECK ("health" IS NULL OR "health" IN ('ok', 'unreachable', 'refused')),
  CONSTRAINT "ai_providers_cloud_adapter_check" CHECK ("kind" = 'local' OR "adapter" IN ('openai', 'anthropic')),
  CONSTRAINT "ai_providers_local_url_check" CHECK ("kind" = 'cloud' OR "base_url" IS NOT NULL)
);
CREATE UNIQUE INDEX "ai_providers_name_key" ON "ai_providers"("name");
