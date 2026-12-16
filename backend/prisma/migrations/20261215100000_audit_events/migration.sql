-- US-AUD01-004 (FR-186): the audit trail. A line is added and never changed or deleted.
CREATE TABLE "audit_events" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "tenant_id" TEXT NOT NULL,
  "actor_id" TEXT NOT NULL,
  "action" TEXT NOT NULL,
  "result" TEXT NOT NULL,
  "target_id" TEXT,
  "detail" JSONB,
  "at" BIGINT NOT NULL,
  "retain_until" BIGINT NOT NULL,
  "prev_hash" TEXT NOT NULL,
  "hash" TEXT NOT NULL,
  CONSTRAINT "audit_events_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "audit_events_result_check" CHECK ("result" IN ('success', 'failure', 'refused'))
);
CREATE UNIQUE INDEX "audit_events_tenant_id_prev_hash_key" ON "audit_events"("tenant_id", "prev_hash");
CREATE INDEX "audit_events_tenant_id_at_idx" ON "audit_events"("tenant_id", "at");
CREATE INDEX "audit_events_at_idx" ON "audit_events"("at");

CREATE FUNCTION audit_events_are_kept() RETURNS trigger AS $$
BEGIN
  RAISE EXCEPTION 'an audit line cannot be changed or deleted' USING ERRCODE = '23514';
END;
$$ LANGUAGE plpgsql;
CREATE TRIGGER audit_events_no_update BEFORE UPDATE ON "audit_events" FOR EACH ROW EXECUTE FUNCTION audit_events_are_kept();
CREATE TRIGGER audit_events_no_delete BEFORE DELETE ON "audit_events" FOR EACH ROW EXECUTE FUNCTION audit_events_are_kept();
