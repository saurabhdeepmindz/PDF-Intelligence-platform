"""
@file    test_secure_links_api.py
@module  EPIC-IDN-01 Sign-in, users, roles, keys and security settings
@description Contract tests of the secure links (API-DOC-34, API-DOC-35) against the running API in test mode.
@story   US-IDN01-013
@ac      AC-IDN-18, AC-IDN-19, AC-IDN-20, AC-SEC-IDN-01, AC-SEC-IDN-02, AC-SEC-IDN-04
"""
import uuid

from test_tenants_api import assert_error

DOC = "00000000-0000-4000-8000-0000000d0c01"
MISSING = "00000000-0000-4000-8000-0000000d0cff"


def _make(api, t, body=None, doc=DOC, headers=None):
    return api.as_tenant(t["id"], "POST", f"/api/v1/documents/{doc}/links", {"purpose": "download"} if body is None else body, headers=headers)


def test_TC_IDN01_013_C01_a_link_is_made_and_opens_the_document_without_sign_in(api):
    t = api.make_tenant()
    r = _make(api, t)
    assert r.status_code == 201, r.text
    d = r.json()["data"]
    assert d["url"].startswith("/api/v1/links/") and d["purpose"] == "download" and d["expires_at"]
    opened = api.call("GET", d["url"], None)
    assert opened.status_code == 200, opened.text
    assert opened.json()["data"]["document_id"] == DOC and opened.json()["data"]["name"]


def test_TC_IDN01_013_C02_a_changed_link_is_refused_as_altered(api):
    t = api.make_tenant()
    url = _make(api, t).json()["data"]["url"]
    assert_error(api.call("GET", url[:-3] + "AAA", None), 404, "LINK_ALTERED")
    assert_error(api.call("GET", "/api/v1/links/v1.link-1.abcdefghij.klmnopqrstuvwxyz", None), 404, "LINK_ALTERED")


def test_TC_IDN01_013_C03_bad_requests_are_refused_with_the_field_named(api):
    t = api.make_tenant()
    for body, name in [({}, "purpose"), ({"purpose": "delete"}, "purpose"), ({"purpose": "download", "expires_in_minutes": 0}, "expires_in_minutes"), ({"purpose": "download", "admin": True}, "admin")]:
        err = assert_error(_make(api, t, body), 422, "VALIDATION_FAILED")
        assert [f["name"] for f in err["fields"]] == [name], body
    assert_error(_make(api, t, doc=MISSING), 404, "NOT_FOUND")
    assert_error(_make(api, t, doc="not-an-id"), 422, "VALIDATION_FAILED")


def test_TC_IDN01_013_S01_sign_in_and_right_are_needed_to_make_a_link(api):
    t = api.make_tenant()
    assert_error(api.call("POST", f"/api/v1/documents/{DOC}/links", None, {"purpose": "download"}), 401, "UNAUTHENTICATED")
    assert_error(api.as_admin("POST", f"/api/v1/documents/{DOC}/links", {"purpose": "download"}), 403, "PERMISSION_DENIED")


def test_TC_IDN01_013_S02_the_same_key_twice_makes_one_link(api):
    t = api.make_tenant()
    key = {"Idempotency-Key": str(uuid.uuid4())}
    a = _make(api, t, headers=key).json()["data"]
    b = _make(api, t, headers=key).json()["data"]
    assert a["link_id"] == b["link_id"]
