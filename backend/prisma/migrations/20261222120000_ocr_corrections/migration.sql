-- US-OCR01-009: corrections of flagged regions made by a reviewer; each entry says who, when, which word, the reading and the correction.
ALTER TABLE "ocr_results" ADD COLUMN "corrections" JSONB NOT NULL DEFAULT '[]';
