"""
@file    test_documents_lifecycle_api.py
@module  EPIC-DOC-01 Documents, versions and retention
@description Contract tests of the document lifecycle (US-DOC01-007): API-DOC-09 deletes a document (soft delete): the document gets the state Deleted, leaves every read and the change is recorded.
             A new document shows the state Draft.
@story   US-DOC01-007
@ac      AC-DOC-19, AC-DOC-20, AC-DOC-21, AC-DOC-22, AC-DOC-23, AC-SEC-DOC-01, AC-SEC-DOC-02, AC-SEC-DOC-04
"""
from test_documents_merge_split_api import make
from test_documents_upload_api import DOCS
from test_tenants_api import UNKNOWN_ID, assert_error


def test_TC_DOC01_007_C01_a_new_document_shows_the_state_draft(api):
    t = api.make_tenant()["id"]
    d = make(api, t)
    assert api.as_tenant(t, "GET", f"{DOCS}/{d}").json()["data"]["lifecycle_state"] == "Draft"
    rows = api.as_tenant(t, "GET", DOCS).json()["data"]
    assert [x["lifecycle_state"] for x in rows if x["document_id"] == d] == ["Draft"]


def test_TC_DOC01_007_C09_deleting_a_document_answers_204_and_removes_it_from_every_read(api):
    t = api.make_tenant()["id"]
    d, keep = make(api, t), make(api, t)
    r = api.as_tenant(t, "DELETE", f"{DOCS}/{d}")
    assert r.status_code == 204 and r.content == b""
    assert_error(api.as_tenant(t, "GET", f"{DOCS}/{d}"), 404, "NOT_FOUND")
    assert_error(api.as_tenant(t, "GET", f"{DOCS}/{d}/versions"), 404, "NOT_FOUND")
    assert [x["document_id"] for x in api.as_tenant(t, "GET", DOCS).json()["data"]] == [keep]


def test_TC_DOC01_007_C10_deleting_again_or_deleting_an_unknown_document_is_not_found(api):
    t = api.make_tenant()["id"]
    d = make(api, t)
    assert api.as_tenant(t, "DELETE", f"{DOCS}/{d}").status_code == 204
    assert_error(api.as_tenant(t, "DELETE", f"{DOCS}/{d}"), 404, "NOT_FOUND")
    assert_error(api.as_tenant(t, "DELETE", f"{DOCS}/{UNKNOWN_ID}"), 404, "NOT_FOUND")


def test_TC_DOC01_007_C11_the_delete_is_recorded_in_the_audit_trail_with_the_states(api):
    t = api.make_tenant()["id"]
    d = make(api, t)
    assert api.as_tenant(t, "DELETE", f"{DOCS}/{d}").status_code == 204
    rows = api.as_tenant(t, "GET", "/api/v1/audit/events?limit=100").json()["data"]
    gone = [x for x in rows if x["action"] == "document.deleted"]
    assert gone and gone[0]["target_id"] == d and gone[0]["detail"] == {"from": "Draft", "to": "Deleted", "has_comment": False}
    assert_error(api.as_tenant(t, "DELETE", f"{DOCS}/{d}"), 404, "NOT_FOUND")
    refused = [x for x in api.as_tenant(t, "GET", "/api/v1/audit/events?limit=100").json()["data"] if x["action"] == "document.refused"]
    assert any(x["detail"].get("operation") == "lifecycle_delete" for x in refused)


def test_TC_DOC01_007_S01_another_tenant_deletes_nothing(api):
    t, other = api.make_tenant()["id"], api.make_tenant()["id"]
    d = make(api, t)
    assert_error(api.as_tenant(other, "DELETE", f"{DOCS}/{d}"), 404, "NOT_FOUND")
    assert api.as_tenant(t, "GET", f"{DOCS}/{d}").status_code == 200


def test_TC_DOC01_007_S02_no_sign_in_gives_401_and_the_platform_administrator_gets_403(api):
    t = api.make_tenant()["id"]
    d = make(api, t)
    assert_error(api.call("DELETE", f"{DOCS}/{d}", None), 401, "UNAUTHENTICATED")
    assert_error(api.as_admin("DELETE", f"{DOCS}/{d}"), 403, "PERMISSION_DENIED")
    assert api.as_tenant(t, "GET", f"{DOCS}/{d}").status_code == 200


def test_TC_DOC01_007_S03_a_bad_identifier_is_refused_naming_the_field(api):
    t = api.make_tenant()["id"]
    for bad in ("not-an-id", "1;drop", "00000000-0000-0000-0000-00000000000"):
        err = assert_error(api.as_tenant(t, "DELETE", f"{DOCS}/{bad}"), 422, "VALIDATION_FAILED")
        assert err["fields"][0]["name"] == "document_id"
