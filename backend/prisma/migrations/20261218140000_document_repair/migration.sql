-- US-VAL01-003: a repaired copy of a damaged file is kept beside the original; the note says what was repaired and what was not recovered.
ALTER TABLE "documents" ADD COLUMN "repaired_storage_key" TEXT;
ALTER TABLE "documents" ADD COLUMN "repair_note" TEXT;
