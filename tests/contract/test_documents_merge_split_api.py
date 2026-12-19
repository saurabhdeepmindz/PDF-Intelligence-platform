"""
@file    test_documents_merge_split_api.py
@module  EPIC-OPS-01 PDF core operations
@description Contract tests of merge and split (US-OPS01-001): API-DOC-18 joins documents of the caller, API-DOC-19 cuts one by page ranges, every N pages or a size limit.
             Both answer 202 with a job reference; the worker that does the change is not built yet, so the tests check the request, the refusals and the audit entry,
             and that the source documents stay unchanged.
@story   US-OPS01-001
@ac      AC-OPS-01, AC-OPS-02, AC-OPS-03, AC-OPS-04, AC-SEC-OPS-01, AC-SEC-OPS-02, AC-SEC-OPS-04
"""
import uuid

from test_documents_upload_api import DOCS
from test_documents_validation_api import WITH_SCRIPT, pages, send
from test_tenants_api import UNKNOWN_ID, assert_error

MERGE = DOCS + "/operations/merge"


def make(api, t, n=4, content=None):
    r = send(api, t, content if content is not None else pages(n) + uuid.uuid4().hex.encode())
    assert r.status_code == 202, r.text
    return r.json()["data"]["document_id"]


def split(doc):
    return f"{DOCS}/{doc}/operations/split"


def test_TC_OPS01_001_C01_documents_are_joined_in_the_order_given_and_a_job_is_returned(api):
    t = api.make_tenant()["id"]
    a, b, c = make(api, t), make(api, t), make(api, t)
    r = api.as_tenant(t, "POST", MERGE, {"document_ids": [c, a, b], "title": "Joined"})
    assert r.status_code == 202, r.text
    assert r.json()["data"]["job_id"]
    rows = api.as_tenant(t, "GET", "/api/v1/audit/events?action=document.merge&limit=20").json()["data"]
    assert rows[0]["action"] == "document.merge_requested" and rows[0]["detail"]["source_ids"] == [c, a, b]


def test_TC_OPS01_001_C02_the_sources_are_left_unchanged(api):
    t = api.make_tenant()["id"]
    a, b = make(api, t), make(api, t)
    before = [api.as_tenant(t, "GET", f"{DOCS}/{x}/status").json()["data"] for x in (a, b)]
    assert api.as_tenant(t, "POST", MERGE, {"document_ids": [a, b]}).status_code == 202
    assert [api.as_tenant(t, "GET", f"{DOCS}/{x}/status").json()["data"] for x in (a, b)] == before


def test_TC_OPS01_001_C03_a_merge_needs_two_different_documents_of_the_caller(api):
    t, other = api.make_tenant()["id"], api.make_tenant()["id"]
    a, theirs = make(api, t), make(api, other)
    for body in ({"document_ids": [a]}, {"document_ids": [a, a]}, {"document_ids": [a, "not-an-id"]}, {"document_ids": "x"}, {}, {"document_ids": [a, UNKNOWN_ID], "extra": 1}):
        assert_error(api.as_tenant(t, "POST", MERGE, body), 422, "VALIDATION_FAILED")
    assert_error(api.as_tenant(t, "POST", MERGE, {"document_ids": [a, theirs]}), 404, "NOT_FOUND")
    assert_error(api.as_tenant(t, "POST", MERGE, {"document_ids": [a, UNKNOWN_ID]}), 404, "NOT_FOUND")


def test_TC_OPS01_001_C04_a_source_in_quarantine_is_named_and_cannot_be_used(api):
    t = api.make_tenant()["id"]
    a = make(api, t)
    bad = send(api, t, WITH_SCRIPT).json()["data"]["document_id"]
    err = assert_error(api.as_tenant(t, "POST", MERGE, {"document_ids": [a, bad]}), 422, "VALIDATION_FAILED")
    assert err["fields"] == [{"name": "document_ids[1]", "message": "is in quarantine and cannot be used"}]
    assert_error(api.as_tenant(t, "POST", split(bad), {"mode": "max_mb", "max_mb": 1}), 422, "VALIDATION_FAILED")


def test_TC_OPS01_001_C05_a_document_is_split_by_ranges_every_n_pages_or_size(api):
    t = api.make_tenant()["id"]
    d = make(api, t, 9)
    for body in ({"mode": "ranges", "ranges": ["1-3", "4-6", "7-"]}, {"mode": "every_pages", "every_pages": 2}, {"mode": "max_mb", "max_mb": 5}):
        r = api.as_tenant(t, "POST", split(d), body)
        assert r.status_code == 202 and r.json()["data"]["job_id"], body


def test_TC_OPS01_001_C06_a_page_range_outside_the_document_is_refused_and_named(api):
    t = api.make_tenant()["id"]
    d = make(api, t, 9)
    err = assert_error(api.as_tenant(t, "POST", split(d), {"mode": "ranges", "ranges": ["1-3", "8-12", "0"]}), 422, "VALIDATION_FAILED")
    assert err["fields"][0] == {"name": "ranges[1]", "message": "8-12 is outside the document (it has 9 pages)"}
    assert err["fields"][1]["name"] == "ranges[2]"


def test_TC_OPS01_001_C07_a_wrong_split_request_is_refused_naming_the_field(api):
    t = api.make_tenant()["id"]
    d = make(api, t, 9)
    for body, name in (({}, "mode"), ({"mode": "ranges"}, "ranges"), ({"mode": "bookmarks"}, "mode"), ({"mode": "every_pages"}, "every_pages"), ({"mode": "every_pages", "every_pages": 0}, "every_pages"),
                       ({"mode": "max_mb", "max_mb": 501}, "max_mb"), ({"mode": "max_mb", "max_mb": 1, "ranges": ["1"]}, "ranges"), ({"mode": "ranges", "ranges": ["a-b"]}, "ranges[0]")):
        err = assert_error(api.as_tenant(t, "POST", split(d), body), 422, "VALIDATION_FAILED")
        assert err["fields"][0]["name"] == name, (body, err)


def test_TC_OPS01_001_C08_another_tenant_cannot_split_the_document_and_a_missing_one_is_not_found(api):
    t, other = api.make_tenant()["id"], api.make_tenant()["id"]
    d = make(api, t)
    assert_error(api.as_tenant(other, "POST", split(d), {"mode": "max_mb", "max_mb": 1}), 404, "NOT_FOUND")
    assert_error(api.as_tenant(t, "POST", split(UNKNOWN_ID), {"mode": "max_mb", "max_mb": 1}), 404, "NOT_FOUND")


def test_TC_OPS01_001_C09_a_repeat_with_the_same_idempotency_key_gives_the_first_job(api):
    t = api.make_tenant()["id"]
    a, b = make(api, t), make(api, t)
    h = {"Idempotency-Key": uuid.uuid4().hex}
    first = api.as_tenant(t, "POST", MERGE, {"document_ids": [a, b]}, h).json()["data"]["job_id"]
    again = api.as_tenant(t, "POST", MERGE, {"document_ids": [a, b]}, h).json()["data"]["job_id"]
    other = api.as_tenant(t, "POST", MERGE, {"document_ids": [a, b]}, {"Idempotency-Key": uuid.uuid4().hex}).json()["data"]["job_id"]
    assert first == again and first != other


def test_TC_OPS01_001_C10_no_sign_in_gives_401_and_the_platform_administrator_gets_403(api):
    t = api.make_tenant()["id"]
    d = make(api, t)
    for path, body in ((MERGE, {"document_ids": [d, d]}), (split(d), {"mode": "max_mb", "max_mb": 1})):
        assert_error(api.call("POST", path, None, body), 401, "UNAUTHENTICATED")
        assert_error(api.as_admin("POST", path, body), 403, "PERMISSION_DENIED")


def test_TC_OPS01_001_C11_a_refusal_is_audited_with_the_code_and_not_the_request(api):
    t = api.make_tenant()["id"]
    a = make(api, t)
    api.as_tenant(t, "POST", MERGE, {"document_ids": [a, UNKNOWN_ID]})
    rows = api.as_tenant(t, "GET", "/api/v1/audit/events?action=document.refused&limit=20").json()["data"]
    assert rows[0]["detail"] == {"code": "NOT_FOUND", "operation": "merge"}
    assert a not in str(rows)
