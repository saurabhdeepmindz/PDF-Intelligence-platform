"""
@file    test_documents_status_api.py
@module  EPIC-ING-01 Document ingestion, batches and connectors
@description Contract tests of the processing status of a document (API-DOC-11) against the running API in test mode.
@story   US-ING01-009
@ac      AC-ING-38 to AC-ING-41, AC-SEC-ING-01, AC-SEC-ING-02, AC-SEC-ING-04
"""
import json

from test_documents_upload_api import tenant_token, upload
from test_tenants_api import UNKNOWN_ID, assert_error

DOCS = "/api/v1/documents"


def make_document(api, tenant_id, **fields):
    r = upload(api, tenant_token(api, tenant_id), {"title": "Status test", **fields})
    assert r.status_code == 202, r.text
    return r.json()["data"]


def test_TC_ING01_009_C01_a_new_document_is_queued_and_its_history_starts_with_the_upload(api):
    t = api.make_tenant()["id"]
    d = make_document(api, t)
    r = api.as_tenant(t, "GET", f"{DOCS}/{d['document_id']}/status")
    assert r.status_code == 200, r.text
    s = r.json()["data"]
    assert s["document_id"] == d["document_id"] and s["status"] == "Queued" and s["reason"] is None
    assert s["progress_percent"] == 0 and s["steps_total"] == 3 and s["steps_done"] == 0
    assert [h["status"] for h in s["history"]] == ["Uploaded", "Queued"] and all(h["at"] for h in s["history"])


def test_TC_ING01_009_C02_a_cancelled_job_makes_the_document_Failed_with_a_reason_and_the_change_is_recorded_once(api):
    t = api.make_tenant()["id"]
    d = make_document(api, t)
    assert api.as_tenant(t, "POST", f"/api/v1/jobs/{d['job_id']}/cancel").status_code == 200
    first = api.as_tenant(t, "GET", f"{DOCS}/{d['document_id']}/status").json()["data"]
    again = api.as_tenant(t, "GET", f"{DOCS}/{d['document_id']}/status").json()["data"]
    assert first["status"] == again["status"] == "Failed"
    assert first["reason"] == "Processing was cancelled."
    assert [h["status"] for h in again["history"]] == ["Uploaded", "Queued", "Failed"]


def test_TC_ING01_009_C03_another_tenants_document_an_unknown_document_and_a_bad_identifier_are_refused(api):
    a, b = api.make_tenant()["id"], api.make_tenant()["id"]
    d = make_document(api, a)
    assert_error(api.as_tenant(b, "GET", f"{DOCS}/{d['document_id']}/status"), 404, "NOT_FOUND")
    assert_error(api.as_tenant(a, "GET", f"{DOCS}/{UNKNOWN_ID}/status"), 404, "NOT_FOUND")
    body = assert_error(api.as_tenant(a, "GET", f"{DOCS}/not-an-id/status"), 422, "VALIDATION_FAILED")
    assert [f["name"] for f in body["fields"]] == ["document_id"]


def test_TC_ING01_009_C04_the_platform_administrator_and_a_caller_without_a_credential_are_refused(api):
    t = api.make_tenant()["id"]
    d = make_document(api, t)
    assert_error(api.as_admin("GET", f"{DOCS}/{d['document_id']}/status"), 403, "PERMISSION_DENIED")
    assert_error(api.call("GET", f"{DOCS}/{d['document_id']}/status"), 401, "UNAUTHENTICATED")


def test_TC_ING01_009_C05_a_refused_status_call_is_written_to_the_audit_trail(api):
    a, b = api.make_tenant()["id"], api.make_tenant()["id"]
    d = make_document(api, a)
    api.as_tenant(b, "GET", f"{DOCS}/{d['document_id']}/status")
    rows = api.as_tenant(b, "GET", "/api/v1/audit/events?action=document.&result=refused&limit=50").json()["data"]
    assert any(x["action"] == "document.refused" and x["target_id"] == d["document_id"] for x in rows)
    assert d["document_id"] not in json.dumps(api.as_tenant(a, "GET", "/api/v1/audit/events?action=document.&result=refused&limit=50").json()["data"])
