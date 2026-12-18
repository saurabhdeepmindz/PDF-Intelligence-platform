-- US-VAL01-005: a document can be Quarantined (active content found or reported by the scanner); it is not processed.
ALTER TABLE "documents" DROP CONSTRAINT "documents_status_check";
ALTER TABLE "documents" ADD CONSTRAINT "documents_status_check" CHECK ("status" IN ('Uploaded', 'Queued', 'Processing', 'Needs Review', 'Completed', 'Failed', 'Quarantined'));
ALTER TABLE "document_status_events" DROP CONSTRAINT "document_status_events_status_check";
ALTER TABLE "document_status_events" ADD CONSTRAINT "document_status_events_status_check" CHECK ("status" IN ('Uploaded', 'Queued', 'Processing', 'Needs Review', 'Completed', 'Failed', 'Quarantined'));
