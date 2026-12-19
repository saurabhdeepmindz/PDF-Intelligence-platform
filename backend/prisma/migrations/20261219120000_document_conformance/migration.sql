-- US-VAL01-007: the report of the standards check (each standard, whether it is met, the rules not met and the pages affected).
ALTER TABLE "documents" ADD COLUMN "conformance" JSONB;
