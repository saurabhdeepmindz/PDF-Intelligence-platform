"""
@file    test_documents_metadata_api.py
@module  EPIC-ING-01 Document ingestion, batches and connectors
@description Contract tests of the change of a document title, tags, metadata, reference and owner (API-DOC-08) against the running API in test mode.
@story   US-ING01-006
@ac      AC-ING-24 to AC-ING-28, AC-SEC-ING-01, AC-SEC-ING-02, AC-SEC-ING-04
"""
import json

from test_documents_status_api import DOCS, make_document
from test_tenants_api import UNKNOWN_ID, assert_error


def names(r):
    return [f["name"] for f in r.json()["error"]["fields"]]


def test_TC_ING01_006_C01_the_reference_owner_tags_and_metadata_given_at_upload_come_back_and_can_be_changed(api):
    t = api.make_tenant()["id"]
    d = make_document(api, t, external_ref="PO-100", owner="Finance", tags=["q3", "finance"], metadata=json.dumps({"customer_ref": "C-1", "pages": 12}))
    r = api.as_tenant(t, "PATCH", f"{DOCS}/{d['document_id']}", {"title": "Renamed", "tags": ["final"], "external_ref": "PO-200", "metadata": {"pages": None, "reviewed": True}})
    assert r.status_code == 200, r.text
    doc = r.json()["data"]
    assert doc["id"] == d["document_id"] and doc["title"] == "Renamed" and doc["tags"] == ["final"]
    assert doc["external_ref"] == "PO-200" and doc["owner"] == "Finance"
    assert doc["metadata"] == {"customer_ref": "C-1", "reviewed": True}


def test_TC_ING01_006_C02_an_optional_field_is_cleared_with_null(api):
    t = api.make_tenant()["id"]
    d = make_document(api, t, owner="Finance", description="Quarterly")
    doc = api.as_tenant(t, "PATCH", f"{DOCS}/{d['document_id']}", {"owner": None, "description": None}).json()["data"]
    assert doc["owner"] is None and doc["description"] is None


def test_TC_ING01_006_C03_the_same_change_sent_twice_with_one_key_has_one_effect(api):
    t = api.make_tenant()["id"]
    d = make_document(api, t)
    h = {"Idempotency-Key": "meta-1"}
    a = api.as_tenant(t, "PATCH", f"{DOCS}/{d['document_id']}", {"tags": ["one"]}, h)
    b = api.as_tenant(t, "PATCH", f"{DOCS}/{d['document_id']}", {"tags": ["two"]}, h)
    assert a.status_code == b.status_code == 200 and b.json()["data"]["tags"] == ["one"]


def test_TC_ING01_006_C04_wrong_fields_are_refused_naming_each_and_nothing_changes(api):
    t = api.make_tenant()["id"]
    d = make_document(api, t, metadata=json.dumps({"keep": "me"}))
    path = f"{DOCS}/{d['document_id']}"
    empty = api.as_tenant(t, "PATCH", path, {})
    assert_error(empty, 422, "VALIDATION_FAILED")
    assert names(empty) == ["(body)"]
    assert names(api.as_tenant(t, "PATCH", path, {"status": "Completed"})) == ["status"]
    assert names(api.as_tenant(t, "PATCH", path, {"title": ""})) == ["title"]
    assert names(api.as_tenant(t, "PATCH", path, {"tags": ["<b>"]})) == ["tags[0]"]
    assert names(api.as_tenant(t, "PATCH", path, {"metadata": {"a": {"nested": 1}}})) == ["metadata.a"]
    too_many = {f"k{i}": "v" for i in range(25)}
    assert names(api.as_tenant(t, "PATCH", path, {"metadata": too_many})) == ["metadata"]
    assert api.as_tenant(t, "PATCH", path, {"title": "Still fine"}).json()["data"]["metadata"] == {"keep": "me"}


def test_TC_ING01_006_C05_another_tenant_an_unknown_document_the_platform_administrator_and_no_credential_are_refused(api):
    a, b = api.make_tenant()["id"], api.make_tenant()["id"]
    d = make_document(api, a)
    path = f"{DOCS}/{d['document_id']}"
    assert_error(api.as_tenant(b, "PATCH", path, {"title": "Hijack"}), 404, "NOT_FOUND")
    assert_error(api.as_tenant(a, "PATCH", f"{DOCS}/{UNKNOWN_ID}", {"title": "x"}), 404, "NOT_FOUND")
    assert_error(api.as_admin("PATCH", path, {"title": "x"}), 403, "PERMISSION_DENIED")
    assert_error(api.call("PATCH", path, None, {"title": "x"}), 401, "UNAUTHENTICATED")
    assert api.as_tenant(a, "PATCH", path, {"tags": ["ok"]}).json()["data"]["title"] == "Status test"


def test_TC_ING01_006_C06_a_change_is_written_to_the_audit_trail_with_the_field_names_and_not_the_values(api):
    t = api.make_tenant()["id"]
    d = make_document(api, t)
    api.as_tenant(t, "PATCH", f"{DOCS}/{d['document_id']}", {"owner": "Secret Owner Name", "tags": ["x"]})
    rows = api.as_tenant(t, "GET", "/api/v1/audit/events?action=document.metadata_changed&limit=20").json()["data"]
    row = next(x for x in rows if x["target_id"] == d["document_id"])
    assert row["result"] == "success" and row["detail"]["fields"] == ["owner", "tags"]
    assert "Secret Owner Name" not in json.dumps(rows)
