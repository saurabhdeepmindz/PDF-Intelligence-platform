-- US-OCR01-008: the text-recognition engines a deployment can use. Exactly one offline engine is the default; a cloud engine can never be the default.
CREATE TABLE "ocr_engines" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "code" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "settings" JSONB NOT NULL DEFAULT '{}',
    "secret_sealed" TEXT,
    "enabled" BOOLEAN NOT NULL DEFAULT false,
    "is_default" BOOLEAN NOT NULL DEFAULT false,
    "last_test_ok" BOOLEAN,
    "last_test_message" TEXT,
    "last_test_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ocr_engines_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "ocr_engines_kind_check" CHECK ("kind" IN ('offline', 'cloud')),
    CONSTRAINT "ocr_engines_default_offline" CHECK (NOT "is_default" OR "kind" = 'offline')
);
CREATE UNIQUE INDEX "ocr_engines_code_key" ON "ocr_engines"("code");
CREATE UNIQUE INDEX "ocr_engines_name_key" ON "ocr_engines"("name");
CREATE UNIQUE INDEX "ocr_engines_one_default" ON "ocr_engines" ((true)) WHERE "is_default";
INSERT INTO "ocr_engines" ("code", "kind", "name", "enabled", "is_default") VALUES
  ('stand-in-bitmap-1', 'offline', 'Built-in stand-in engine', true, true),
  ('open-source-engine', 'offline', 'Open-source engine (not connected)', false, false),
  ('cloud-engine', 'cloud', 'Cloud engine (not connected)', false, false);
