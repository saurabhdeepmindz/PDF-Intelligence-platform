-- Licences of an on-premise installation (US-USG01-008). The key itself is not stored: only its digest and what it allows.
CREATE TABLE "licences" (
  "id"           UUID NOT NULL,
  "key_digest"   TEXT NOT NULL,
  "customer"     TEXT NOT NULL,
  "features"     JSONB NOT NULL DEFAULT '[]',
  "limits"       JSONB NOT NULL DEFAULT '{}',
  "issued_at"    TIMESTAMPTZ(6) NOT NULL,
  "expires_at"   TIMESTAMPTZ(6) NOT NULL,
  "activated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT now(),
  "activated_by" UUID,
  "version"      INTEGER NOT NULL DEFAULT 1,
  CONSTRAINT "licences_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "licences_features_check" CHECK (jsonb_typeof("features") = 'array'),
  CONSTRAINT "licences_limits_check" CHECK (jsonb_typeof("limits") = 'object'),
  CONSTRAINT "licences_dates_check" CHECK ("expires_at" > "issued_at")
);
CREATE UNIQUE INDEX "licences_key_digest_key" ON "licences"("key_digest");
