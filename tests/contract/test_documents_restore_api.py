"""
@file    test_documents_restore_api.py
@module  EPIC-DOC-01 Documents, versions and retention
@description Contract tests of the restore from the recycle bin (US-DOC01-009): a deleted document leaves every list, and API-DOC-10 brings it back in the state it had.
@story   US-DOC01-009
@ac      AC-DOC-25, AC-DOC-26, AC-DOC-27, AC-SEC-DOC-01, AC-SEC-DOC-02, AC-SEC-DOC-04
"""
from test_documents_merge_split_api import make
from test_documents_upload_api import DOCS
from test_tenants_api import UNKNOWN_ID, assert_error


def restore(d):
    return f"{DOCS}/{d}/restore"


def test_TC_DOC01_009_C10_a_deleted_document_is_restored_and_shows_again(api):
    t = api.make_tenant()["id"]
    d = make(api, t)
    assert api.as_tenant(t, "DELETE", f"{DOCS}/{d}").status_code == 204
    assert d not in [x["document_id"] for x in api.as_tenant(t, "GET", DOCS).json()["data"]]
    r = api.as_tenant(t, "POST", restore(d), {"comment": "deleted by mistake"})
    assert r.status_code == 200, r.text
    got = r.json()["data"]
    assert got["document_id"] == d and got["lifecycle_state"] == "Draft" and got["restored_at"]
    assert api.as_tenant(t, "GET", f"{DOCS}/{d}").json()["data"]["lifecycle_state"] == "Draft"
    assert d in [x["document_id"] for x in api.as_tenant(t, "GET", DOCS).json()["data"]]


def test_TC_DOC01_009_C11_a_document_that_is_not_in_the_bin_is_not_found(api):
    t = api.make_tenant()["id"]
    d = make(api, t)
    assert_error(api.as_tenant(t, "POST", restore(d), {}), 404, "NOT_FOUND")
    assert_error(api.as_tenant(t, "POST", restore(UNKNOWN_ID), {}), 404, "NOT_FOUND")
    assert api.as_tenant(t, "DELETE", f"{DOCS}/{d}").status_code == 204
    assert api.as_tenant(t, "POST", restore(d)).status_code == 200
    assert_error(api.as_tenant(t, "POST", restore(d)), 404, "NOT_FOUND")


def test_TC_DOC01_009_C12_the_same_idempotency_key_restores_once_and_gives_the_first_result(api):
    t = api.make_tenant()["id"]
    d = make(api, t)
    api.as_tenant(t, "DELETE", f"{DOCS}/{d}")
    a = api.as_tenant(t, "POST", restore(d), {}, headers={"Idempotency-Key": "restore-key-1"})
    b = api.as_tenant(t, "POST", restore(d), {}, headers={"Idempotency-Key": "restore-key-1"})
    assert a.status_code == 200 and b.status_code == 200 and a.json() == b.json()
    rows = api.as_tenant(t, "GET", "/api/v1/audit/events?limit=100").json()["data"]
    assert len([x for x in rows if x["action"] == "document.restored" and x["target_id"] == d]) == 1


def test_TC_DOC01_009_C13_the_restore_and_the_delete_are_recorded_in_the_audit_trail(api):
    t = api.make_tenant()["id"]
    d = make(api, t)
    api.as_tenant(t, "DELETE", f"{DOCS}/{d}")
    api.as_tenant(t, "POST", restore(d), {})
    rows = api.as_tenant(t, "GET", "/api/v1/audit/events?limit=100").json()["data"]
    restored = [x for x in rows if x["action"] == "document.restored"]
    assert restored and restored[0]["target_id"] == d and restored[0]["detail"]["to"] == "Draft"
    assert any(x["action"] == "document.deleted" and x["target_id"] == d for x in rows)


def test_TC_DOC01_009_S01_another_tenant_restores_nothing(api):
    t, other = api.make_tenant()["id"], api.make_tenant()["id"]
    d = make(api, t)
    api.as_tenant(t, "DELETE", f"{DOCS}/{d}")
    assert_error(api.as_tenant(other, "POST", restore(d), {}), 404, "NOT_FOUND")
    assert d not in [x["document_id"] for x in api.as_tenant(t, "GET", DOCS).json()["data"]]


def test_TC_DOC01_009_S02_no_sign_in_gives_401_and_the_platform_administrator_gets_403(api):
    t = api.make_tenant()["id"]
    d = make(api, t)
    api.as_tenant(t, "DELETE", f"{DOCS}/{d}")
    assert_error(api.call("POST", restore(d), None), 401, "UNAUTHENTICATED")
    assert_error(api.as_admin("POST", restore(d)), 403, "PERMISSION_DENIED")
    assert api.as_tenant(t, "POST", restore(d)).status_code == 200


def test_TC_DOC01_009_S03_a_bad_identifier_comment_or_field_is_refused_naming_the_field(api):
    t = api.make_tenant()["id"]
    d = make(api, t)
    api.as_tenant(t, "DELETE", f"{DOCS}/{d}")
    assert assert_error(api.as_tenant(t, "POST", restore("not-an-id"), {}), 422, "VALIDATION_FAILED")["fields"][0]["name"] == "document_id"
    assert assert_error(api.as_tenant(t, "POST", restore(d), {"comment": "x" * 501}), 422, "VALIDATION_FAILED")["fields"][0]["name"] == "comment"
    assert assert_error(api.as_tenant(t, "POST", restore(d), {"extra": 1}), 422, "VALIDATION_FAILED")["fields"][0]["name"] == "extra"
    assert d not in [x["document_id"] for x in api.as_tenant(t, "GET", DOCS).json()["data"]]
