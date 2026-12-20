"""
@file    test_documents_retention_api.py
@module  EPIC-DOC-01 Documents, versions and retention
@description Contract tests of the legal hold (US-DOC01-008): API-DOC-15 places a legal hold on a document and API-DOC-16 releases it. A document on hold cannot be deleted by any route.
@story   US-DOC01-008
@ac      AC-DOC-24, AC-DOC-25, AC-DOC-26, AC-DOC-27, AC-SEC-DOC-01, AC-SEC-DOC-02, AC-SEC-DOC-04
"""
from test_documents_merge_split_api import make
from test_documents_upload_api import DOCS
from test_tenants_api import UNKNOWN_ID, assert_error


def hold(d):
    return f"{DOCS}/{d}/legal-hold"


def test_TC_DOC01_008_C15_a_hold_is_placed_and_shown_on_the_document(api):
    t = api.make_tenant()["id"]
    d = make(api, t)
    assert api.as_tenant(t, "GET", f"{DOCS}/{d}").json()["data"]["legal_hold"] is False
    r = api.as_tenant(t, "PUT", hold(d), {"reason": "court case 42"})
    assert r.status_code == 200, r.text
    got = r.json()["data"]
    assert got["document_id"] == d and got["legal_hold"] is True and got["reason"] == "court case 42" and got["placed_by"] and got["placed_at"]
    assert api.as_tenant(t, "GET", f"{DOCS}/{d}").json()["data"]["legal_hold"] is True
    assert [x["legal_hold"] for x in api.as_tenant(t, "GET", DOCS).json()["data"] if x["document_id"] == d] == [True]


def test_TC_DOC01_008_C15_b_a_second_request_keeps_the_first_hold(api):
    t = api.make_tenant()["id"]
    d = make(api, t)
    a = api.as_tenant(t, "PUT", hold(d), {"reason": "first"}).json()["data"]
    b = api.as_tenant(t, "PUT", hold(d), {"reason": "second"}).json()["data"]
    assert a == b and b["reason"] == "first"
    assert api.as_tenant(t, "PUT", hold(d)).status_code == 200
    rows = api.as_tenant(t, "GET", "/api/v1/audit/events?limit=100").json()["data"]
    assert len([x for x in rows if x["action"] == "document.legal_hold_placed" and x["target_id"] == d]) == 1


def test_TC_DOC01_008_C16_the_hold_is_released_and_releasing_again_is_harmless(api):
    t = api.make_tenant()["id"]
    d = make(api, t)
    api.as_tenant(t, "PUT", hold(d), {})
    r = api.as_tenant(t, "DELETE", hold(d))
    assert r.status_code == 204 and r.content == b""
    assert api.as_tenant(t, "GET", f"{DOCS}/{d}").json()["data"]["legal_hold"] is False
    assert api.as_tenant(t, "DELETE", hold(d)).status_code == 204
    rows = api.as_tenant(t, "GET", "/api/v1/audit/events?limit=100").json()["data"]
    assert len([x for x in rows if x["action"] == "document.legal_hold_released"]) == 1


def test_TC_DOC01_008_C17_a_document_on_hold_cannot_be_deleted_until_the_hold_is_released(api):
    t = api.make_tenant()["id"]
    d = make(api, t)
    api.as_tenant(t, "PUT", hold(d), {"reason": "audit"})
    assert_error(api.as_tenant(t, "DELETE", f"{DOCS}/{d}"), 409, "LEGAL_HOLD")
    assert api.as_tenant(t, "GET", f"{DOCS}/{d}").status_code == 200
    assert api.as_tenant(t, "DELETE", hold(d)).status_code == 204
    assert api.as_tenant(t, "DELETE", f"{DOCS}/{d}").status_code == 204
    assert_error(api.as_tenant(t, "PUT", hold(d), {}), 404, "NOT_FOUND")


def test_TC_DOC01_008_S01_another_tenant_holds_and_releases_nothing(api):
    t, other = api.make_tenant()["id"], api.make_tenant()["id"]
    d = make(api, t)
    assert_error(api.as_tenant(other, "PUT", hold(d), {}), 404, "NOT_FOUND")
    assert_error(api.as_tenant(other, "DELETE", hold(d)), 404, "NOT_FOUND")
    assert_error(api.as_tenant(t, "PUT", hold(UNKNOWN_ID), {}), 404, "NOT_FOUND")
    assert api.as_tenant(t, "GET", f"{DOCS}/{d}").json()["data"]["legal_hold"] is False


def test_TC_DOC01_008_S02_no_sign_in_gives_401_and_the_platform_administrator_gets_403(api):
    t = api.make_tenant()["id"]
    d = make(api, t)
    for method in ("PUT", "DELETE"):
        assert_error(api.call(method, hold(d), None), 401, "UNAUTHENTICATED")
        assert_error(api.as_admin(method, hold(d)), 403, "PERMISSION_DENIED")
    assert api.as_tenant(t, "GET", f"{DOCS}/{d}").json()["data"]["legal_hold"] is False


def test_TC_DOC01_008_S03_a_bad_identifier_reason_or_field_is_refused_naming_the_field(api):
    t = api.make_tenant()["id"]
    d = make(api, t)
    assert assert_error(api.as_tenant(t, "PUT", hold("not-an-id"), {}), 422, "VALIDATION_FAILED")["fields"][0]["name"] == "document_id"
    assert assert_error(api.as_tenant(t, "PUT", hold(d), {"reason": "x" * 501}), 422, "VALIDATION_FAILED")["fields"][0]["name"] == "reason"
    assert assert_error(api.as_tenant(t, "PUT", hold(d), {"reason": "<script>", "extra": 1}), 422, "VALIDATION_FAILED")["fields"][0]["name"] == "extra"
    assert api.as_tenant(t, "GET", f"{DOCS}/{d}").json()["data"]["legal_hold"] is False


def test_TC_DOC01_008_S04_a_refused_delete_is_in_the_audit_trail(api):
    t = api.make_tenant()["id"]
    d = make(api, t)
    api.as_tenant(t, "PUT", hold(d), {})
    assert_error(api.as_tenant(t, "DELETE", f"{DOCS}/{d}"), 409, "LEGAL_HOLD")
    rows = api.as_tenant(t, "GET", "/api/v1/audit/events?limit=100").json()["data"]
    assert any(x["action"] == "document.refused" and x["detail"].get("code") == "LEGAL_HOLD" for x in rows)
