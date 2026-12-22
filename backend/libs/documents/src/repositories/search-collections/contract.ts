/**
 * @file    contract.ts
 * @module  EPIC-SRC-01 Semantic search and knowledge base
 *
 * @description
 * The store of collections. In plain words: collections and their documents belong to one tenant; a collection holds only references to documents and removing it never touches the documents.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 * @lld           LLD-EPIC-SRC-01-semantic-search-and-knowledge-base-v0.1.md
 * @lld-file      docs/modules/SRC/lld/EPIC-SRC-01/LLD-EPIC-SRC-01-semantic-search-and-knowledge-base-v0.1.md
 * @pseudo-source docs/modules/SRC/lld/EPIC-SRC-01/pseudo-code/backend/libs/documents/src/repositories/search-collections/contract.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-SRC01-004
 * @ac       AC-SRC-15, AC-SRC-16, AC-SRC-17, AC-SRC-18, AC-SRC-19
 * @contract none
 * @subtask  ST-SRC01-004-BE-03
 */


export interface CollectionRow { id: string; tenantId: string; name: string; description: string | null; documentCount: number; createdBy: string; createdAt: Date; updatedAt: Date }
export interface CollectionAfter { name: string; id: string }
export interface Member { documentId: string; addedBy: string; addedAt: Date }

export interface CollectionsRepository {
  /** Keeps a new collection of the tenant; a name already used by the tenant (any letter case) throws COLLECTION_NAME_TAKEN. */
  create(tenantId: string, input: { name: string; description: string | null; createdBy: string }): Promise<CollectionRow>;
  /** The collections of the tenant by name, one page after the given place. */
  list(tenantId: string, limit: number, after?: CollectionAfter): Promise<CollectionRow[]>;
  count(tenantId: string): Promise<number>;
  /** One collection of the tenant; another tenant's collection answers nothing. */
  find(tenantId: string, id: string): Promise<CollectionRow | undefined>;
  /** Changes the name or the description; answers nothing for a collection that is not the tenant's; a name in use throws COLLECTION_NAME_TAKEN. */
  update(tenantId: string, id: string, change: { name?: string; description?: string | null }): Promise<CollectionRow | undefined>;
  /** Deletes the collection and its list of documents (never the documents); false when it is not the tenant's. */
  remove(tenantId: string, id: string): Promise<boolean>;
  /** Puts a document in; answers nothing when the collection is not the tenant's; added is false when it was already in. */
  addDocument(tenantId: string, id: string, documentId: string, addedBy: string): Promise<{ added: boolean; member: Member } | undefined>;
  /** Takes a document out; answers nothing when the collection is not the tenant's, false when the document was not in it. */
  removeDocument(tenantId: string, id: string, documentId: string): Promise<boolean | undefined>;
  /** The documents of one collection, oldest addition first. */
  members(tenantId: string, id: string, limit: number): Promise<Member[]>;
  /** The collections of the tenant among the given ones, and every document that is in at least one of them. */
  documentsOf(tenantId: string, ids: readonly string[]): Promise<{ found: string[]; documentIds: string[] }>;
}
