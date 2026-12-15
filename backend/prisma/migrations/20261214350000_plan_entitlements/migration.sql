-- Plans carry the features they switch on, their default limits, a status, and one change that waits for the next period (US-USG01-006).
ALTER TABLE "plans"
  ADD COLUMN "features"     JSONB NOT NULL DEFAULT '[]',
  ADD COLUMN "limits"       JSONB NOT NULL DEFAULT '{}',
  ADD COLUMN "status"       TEXT NOT NULL DEFAULT 'active',
  ADD COLUMN "pending"      JSONB,
  ADD COLUMN "pending_from" TIMESTAMPTZ(6),
  ADD COLUMN "updated_at"   TIMESTAMPTZ(6) NOT NULL DEFAULT now(),
  ADD COLUMN "updated_by"   UUID,
  ADD CONSTRAINT "plans_features_check" CHECK (jsonb_typeof("features") = 'array'),
  ADD CONSTRAINT "plans_limits_check" CHECK (jsonb_typeof("limits") = 'object'),
  ADD CONSTRAINT "plans_status_check" CHECK ("status" IN ('active', 'retired')),
  ADD CONSTRAINT "plans_pending_check" CHECK (("pending" IS NULL) = ("pending_from" IS NULL));
