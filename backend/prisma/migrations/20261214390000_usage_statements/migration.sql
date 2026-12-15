-- Monthly usage statements and their adjustments (US-USG01-007). A statement that was issued never changes; a correction is a separate adjustment.
CREATE TABLE "usage_statements" (
  "id"        UUID NOT NULL DEFAULT gen_random_uuid(),
  "tenant_id" UUID NOT NULL,
  "period"    TEXT NOT NULL,
  "lines"     JSONB NOT NULL,
  "issued_at" TIMESTAMPTZ(6) NOT NULL DEFAULT now(),
  "issued_by" UUID,
  CONSTRAINT "usage_statements_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "usage_statements_period_check" CHECK ("period" ~ '^(20[0-9][0-9]|2[1-9][0-9][0-9])-(0[1-9]|1[0-2])$'),
  CONSTRAINT "usage_statements_lines_check" CHECK (jsonb_typeof("lines") = 'array')
);
CREATE UNIQUE INDEX "usage_statements_tenant_id_period_key" ON "usage_statements"("tenant_id", "period");
ALTER TABLE "usage_statements" ADD CONSTRAINT "usage_statements_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

CREATE TABLE "usage_adjustments" (
  "id"           UUID NOT NULL DEFAULT gen_random_uuid(),
  "statement_id" UUID NOT NULL,
  "lines"        JSONB NOT NULL,
  "reason"       TEXT NOT NULL,
  "issued_at"    TIMESTAMPTZ(6) NOT NULL DEFAULT now(),
  "issued_by"    UUID,
  CONSTRAINT "usage_adjustments_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "usage_adjustments_lines_check" CHECK (jsonb_typeof("lines") = 'array' AND jsonb_array_length("lines") >= 1),
  CONSTRAINT "usage_adjustments_reason_check" CHECK (char_length("reason") BETWEEN 3 AND 500)
);
CREATE INDEX "usage_adjustments_statement_id_idx" ON "usage_adjustments"("statement_id");
ALTER TABLE "usage_adjustments" ADD CONSTRAINT "usage_adjustments_statement_id_fkey" FOREIGN KEY ("statement_id") REFERENCES "usage_statements"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Once written, a statement or an adjustment cannot be changed (FR-184.3); a correction is a new adjustment.
CREATE FUNCTION usage_issued_rows_do_not_change() RETURNS trigger AS $$
BEGIN
  RAISE EXCEPTION 'an issued usage statement or adjustment cannot be changed' USING ERRCODE = '23514';
END;
$$ LANGUAGE plpgsql;
CREATE TRIGGER usage_statements_no_update BEFORE UPDATE ON "usage_statements" FOR EACH ROW EXECUTE FUNCTION usage_issued_rows_do_not_change();
CREATE TRIGGER usage_adjustments_no_update BEFORE UPDATE ON "usage_adjustments" FOR EACH ROW EXECUTE FUNCTION usage_issued_rows_do_not_change();
