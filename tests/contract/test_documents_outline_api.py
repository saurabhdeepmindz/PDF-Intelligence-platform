"""
@file    test_documents_outline_api.py
@module  EPIC-OPS-01 PDF core operations
@description Contract tests of bookmarks and outline (US-OPS01-006): API-DOC-25 sets the bookmarks of a document or asks for them to be generated; the answer is 202 with the job. The worker is not built yet,
             so the tests check the request, the refusals and the audit entry.
@story   US-OPS01-006
@ac      AC-OPS-21, AC-OPS-22, AC-OPS-23, AC-OPS-24, AC-SEC-OPS-01, AC-SEC-OPS-02, AC-SEC-OPS-04
"""
import uuid

from test_documents_merge_split_api import make
from test_documents_upload_api import DOCS
from test_documents_validation_api import WITH_SCRIPT, send
from test_tenants_api import UNKNOWN_ID, assert_error

TREE = [{"title": "Intro", "page": 1, "level": 1}, {"title": "Scope", "page": 2, "level": 2}, {"title": "Terms", "page": 4}]


def outline(doc):
    return f"{DOCS}/{doc}/outline"


def test_TC_OPS01_006_C01_setting_bookmarks_gives_a_job_and_the_count(api):
    t = api.make_tenant()["id"]
    d = make(api, t)
    r = api.as_tenant(t, "PUT", outline(d), {"bookmarks": TREE})
    assert r.status_code == 202, r.text
    data = r.json()["data"]
    assert data["job_id"] and data["mode"] == "set" and data["bookmarks"] == 3


def test_TC_OPS01_006_C02_generating_bookmarks_and_removing_them_are_accepted(api):
    t = api.make_tenant()["id"]
    d = make(api, t)
    g = api.as_tenant(t, "PUT", outline(d), {"mode": "generate", "max_level": 2})
    assert g.status_code == 202 and g.json()["data"]["mode"] == "generate" and "bookmarks" not in g.json()["data"]
    assert api.as_tenant(t, "PUT", outline(d), {"bookmarks": []}).status_code == 202


def test_TC_OPS01_006_C03_the_audit_entry_and_the_operation_route_show_the_request(api):
    t = api.make_tenant()["id"]
    d = make(api, t)
    job = api.as_tenant(t, "PUT", outline(d), {"bookmarks": TREE}).json()["data"]["job_id"]
    rows = api.as_tenant(t, "GET", "/api/v1/audit/events?action=document.outline&limit=20").json()["data"]
    assert rows[0]["target_id"] == job and rows[0]["detail"]["mode"] == "set" and rows[0]["detail"]["bookmarks"] == 3 and rows[0]["detail"]["deepest_level"] == 2
    one = api.as_tenant(t, "GET", f"{DOCS}/operations/{job}").json()["data"]
    assert one["kind"] == "outline" and one["state"] == "queued"


def test_TC_OPS01_006_C04_the_original_is_unchanged(api):
    t = api.make_tenant()["id"]
    d = make(api, t)
    before = api.as_tenant(t, "GET", f"{DOCS}/{d}/status").json()["data"]
    api.as_tenant(t, "PUT", outline(d), {"mode": "generate"})
    assert api.as_tenant(t, "GET", f"{DOCS}/{d}/status").json()["data"] == before


def test_TC_OPS01_006_C05_a_wrong_request_is_refused_naming_the_field(api):
    t = api.make_tenant()["id"]
    d = make(api, t)
    cases = (({}, "bookmarks"), ({"mode": "edit"}, "mode"), ({"bookmarks": TREE, "extra": 1}, "extra"), ({"mode": "generate", "max_level": 9}, "max_level"),
             ({"bookmarks": [{"title": "", "page": 1}]}, "bookmarks[0].title"), ({"bookmarks": [{"title": "a", "page": 1, "level": 2}]}, "bookmarks[0].level"),
             ({"bookmarks": [{"title": "a", "page": 0}]}, "bookmarks[0].page"))
    for body, name in cases:
        err = assert_error(api.as_tenant(t, "PUT", outline(d), body), 422, "VALIDATION_FAILED")
        assert err["fields"][0]["name"] == name, (body, err)


def test_TC_OPS01_006_C06_a_page_outside_the_document_is_named(api):
    t = api.make_tenant()["id"]
    d = make(api, t)
    err = assert_error(api.as_tenant(t, "PUT", outline(d), {"bookmarks": [{"title": "Far", "page": 500}]}), 422, "VALIDATION_FAILED")
    assert err["fields"][0]["name"] == "bookmarks[0].page"


def test_TC_OPS01_006_C07_a_document_in_quarantine_cannot_be_used(api):
    t = api.make_tenant()["id"]
    bad = send(api, t, WITH_SCRIPT).json()["data"]["document_id"]
    err = assert_error(api.as_tenant(t, "PUT", outline(bad), {"bookmarks": TREE}), 422, "VALIDATION_FAILED")
    assert err["fields"] == [{"name": "document_id", "message": "is in quarantine and cannot be used"}]


def test_TC_OPS01_006_C08_another_tenant_and_a_missing_document_are_not_found(api):
    t, other = api.make_tenant()["id"], api.make_tenant()["id"]
    d = make(api, t)
    assert_error(api.as_tenant(other, "PUT", outline(d), {"bookmarks": TREE}), 404, "NOT_FOUND")
    assert_error(api.as_tenant(t, "PUT", outline(UNKNOWN_ID), {"bookmarks": TREE}), 404, "NOT_FOUND")


def test_TC_OPS01_006_C09_a_repeat_with_the_same_key_gives_the_first_job(api):
    t = api.make_tenant()["id"]
    d = make(api, t)
    h = {"Idempotency-Key": uuid.uuid4().hex}
    assert api.as_tenant(t, "PUT", outline(d), {"bookmarks": TREE}, h).json() == api.as_tenant(t, "PUT", outline(d), {"bookmarks": TREE}, h).json()


def test_TC_OPS01_006_C10_no_sign_in_gives_401_and_the_platform_administrator_gets_403(api):
    t = api.make_tenant()["id"]
    d = make(api, t)
    assert_error(api.call("PUT", outline(d), None, {"bookmarks": TREE}), 401, "UNAUTHENTICATED")
    assert_error(api.as_admin("PUT", outline(d), {"bookmarks": TREE}), 403, "PERMISSION_DENIED")
