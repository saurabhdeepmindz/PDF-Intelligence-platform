-- US-ING01-007 (ING-07): two more ready-made pipelines so a document can be read without being given a fixed structure ("extract only").
-- {blue}Suggested; KCHSL to confirm the list of ready-made pipelines (FRD query).{/blue}
INSERT INTO "pipelines" ("id", "scope_key", "name", "description", "steps", "predefined") VALUES
  ('00000000-0000-4000-8100-000000000005', 'platform', 'extract-only', 'Digital documents: check the file and read the text, tables and fields; no fixed structure is made.', '[{"step":"validate","enabled":true,"options":{}},{"step":"extract","enabled":true,"options":{}}]', true),
  ('00000000-0000-4000-8100-000000000006', 'platform', 'scanned-extract-only', 'Scanned documents: check the file, recognise the text and read the fields; no fixed structure is made.', '[{"step":"validate","enabled":true,"options":{}},{"step":"ocr","enabled":true,"options":{}},{"step":"extract","enabled":true,"options":{}}]', true)
ON CONFLICT DO NOTHING;
