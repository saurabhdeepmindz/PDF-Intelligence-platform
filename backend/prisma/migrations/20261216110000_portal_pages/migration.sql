-- US-DEV01-008 (FR-148): the pages of the developer portal; platform content, shared by every tenant.
CREATE TABLE "portal_pages" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "page_id" TEXT NOT NULL,
  "section" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "body" TEXT NOT NULL,
  "applies_to_version" TEXT NOT NULL,
  "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_by" UUID,
  CONSTRAINT "portal_pages_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "portal_pages_section_check" CHECK ("section" IN ('guide', 'reference', 'sample', 'sandbox')),
  CONSTRAINT "portal_pages_title_check" CHECK (char_length("title") BETWEEN 2 AND 120),
  CONSTRAINT "portal_pages_body_check" CHECK (char_length("body") BETWEEN 1 AND 20000)
);
CREATE UNIQUE INDEX "portal_pages_page_id_key" ON "portal_pages"("page_id");

INSERT INTO "portal_pages" ("page_id", "section", "title", "body", "applies_to_version") VALUES
  ('getting-started', 'guide', 'Getting started', 'Make an application key, keep its secret safe and call the platform with it. This guide is a first draft written by the platform team.', 'v1'),
  ('authentication', 'guide', 'Signing in and application keys', 'Applications sign in with an application key or an OAuth client; people sign in through the single sign-on of their organisation. This guide is a first draft.', 'v1'),
  ('api-reference', 'reference', 'API reference', 'The reference is made from the published specification so that it never disagrees with the platform.', 'v1'),
  ('code-samples', 'sample', 'Code samples', 'Short samples in each language that send a document and read the result. Samples follow with the language libraries.', 'v1'),
  ('sandbox', 'sandbox', 'Sandbox', 'A separate tenant where operations can be tried without touching real data. The sandbox is reset on a schedule.', 'v1');
