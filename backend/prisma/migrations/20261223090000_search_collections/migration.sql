-- US-SRC01-004: collections of documents (knowledge spaces) of one tenant, and which documents are in them.
CREATE TABLE "search_collections" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "tenant_id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "name_key" TEXT NOT NULL,
    "description" TEXT,
    "created_by" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "search_collections_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "search_collections_name_check" CHECK (char_length("name") BETWEEN 1 AND 100),
    CONSTRAINT "search_collections_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "search_collections_tenant_id_name_key_key" ON "search_collections"("tenant_id", "name_key");
CREATE TABLE "search_collection_documents" (
    "collection_id" UUID NOT NULL,
    "document_id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "added_by" TEXT NOT NULL,
    "added_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "search_collection_documents_pkey" PRIMARY KEY ("collection_id", "document_id"),
    CONSTRAINT "search_collection_documents_collection_id_fkey" FOREIGN KEY ("collection_id") REFERENCES "search_collections"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX "search_collection_documents_tenant_id_document_id_idx" ON "search_collection_documents"("tenant_id", "document_id");
