-- Conditional routing rules of a pipeline (US-PIP01-011): one row per pipeline holding the ordered list of rules and a version for safe changes.
CREATE TABLE "pipeline_routing_rules" (
  "pipeline_id" UUID NOT NULL,
  "rules"       JSONB NOT NULL DEFAULT '[]',
  "version"     INTEGER NOT NULL DEFAULT 1,
  "updated_by"  UUID NOT NULL,
  "updated_at"  TIMESTAMPTZ(6) NOT NULL DEFAULT now(),
  CONSTRAINT "pipeline_routing_rules_pkey" PRIMARY KEY ("pipeline_id"),
  CONSTRAINT "pipeline_routing_rules_pipeline_id_fkey" FOREIGN KEY ("pipeline_id") REFERENCES "pipelines"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "pipeline_routing_rules_rules_check" CHECK (jsonb_typeof("rules") = 'array' AND jsonb_array_length("rules") <= 20),
  CONSTRAINT "pipeline_routing_rules_version_check" CHECK ("version" >= 1)
);
