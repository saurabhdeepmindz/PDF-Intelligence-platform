"""
@file    test_documents_page_operations_api.py
@module  EPIC-OPS-01 PDF core operations
@description Contract tests of page operations (US-OPS01-002): API-DOC-20 rotates, deletes, extracts, reorders, crops and inserts pages, several steps in one request in the order given,
             and answers 202 with the job and the new page count. Also the route that reads a request by its job reference (merge, split and page operations).
             The worker that does the change is not built yet, so the tests check the request, the refusals, the audit entry and that the source stays unchanged.
@story   US-OPS01-002
@ac      AC-OPS-05, AC-OPS-06, AC-OPS-07, AC-OPS-08, AC-SEC-OPS-01, AC-SEC-OPS-02, AC-SEC-OPS-04
"""
import uuid

from test_documents_merge_split_api import MERGE, make
from test_documents_upload_api import DOCS
from test_documents_validation_api import WITH_SCRIPT, send
from test_tenants_api import UNKNOWN_ID, assert_error


def pages_of(doc):
    return f"{DOCS}/{doc}/operations/pages"


def steps(*s):
    return {"steps": list(s)}


def test_TC_OPS01_002_C01_several_steps_are_applied_in_order_and_the_new_page_count_is_returned(api):
    t = api.make_tenant()["id"]
    d = make(api, t, 9)
    r = api.as_tenant(t, "POST", pages_of(d), steps({"action": "rotate", "pages": ["1-2"], "degrees": 90}, {"action": "delete", "pages": ["9"]}, {"action": "extract", "pages": ["1-5"]}))
    assert r.status_code == 202, r.text
    data = r.json()["data"]
    assert data["job_id"] and data["pages_after"] == 5


def test_TC_OPS01_002_C02_every_kind_of_step_is_accepted_and_changes_the_count_as_expected(api):
    t = api.make_tenant()["id"]
    d, other = make(api, t, 9), make(api, t, 4)
    cases = [(steps({"action": "rotate", "degrees": 180}), 9), (steps({"action": "delete", "pages": ["2-3"]}), 7), (steps({"action": "extract", "pages": ["1", "5-"]}), 6),
             (steps({"action": "reorder", "order": [9, 8, 7, 6, 5, 4, 3, 2, 1]}), 9), (steps({"action": "crop", "pages": ["1"], "left": 10, "top": 10, "right": 0, "bottom": 0}), 9),
             (steps({"action": "insert", "document_id": other, "pages": ["1-2"], "after_page": 0}), 11)]
    for body, expected in cases:
        r = api.as_tenant(t, "POST", pages_of(d), body)
        assert r.status_code == 202 and r.json()["data"]["pages_after"] == expected, (body, r.text)


def test_TC_OPS01_002_C03_the_source_is_unchanged_and_the_request_is_in_the_audit_trail(api):
    t = api.make_tenant()["id"]
    d = make(api, t, 9)
    before = api.as_tenant(t, "GET", f"{DOCS}/{d}/status").json()["data"]
    r = api.as_tenant(t, "POST", pages_of(d), steps({"action": "delete", "pages": ["1"]}))
    assert api.as_tenant(t, "GET", f"{DOCS}/{d}/status").json()["data"] == before
    rows = api.as_tenant(t, "GET", "/api/v1/audit/events?action=document.pages&limit=20").json()["data"]
    assert rows[0]["target_id"] == r.json()["data"]["job_id"] and rows[0]["detail"]["actions"] == ["delete"] and rows[0]["detail"]["pages_after"] == 8


def test_TC_OPS01_002_C04_a_step_that_does_not_fit_is_named_with_its_place(api):
    t = api.make_tenant()["id"]
    d = make(api, t, 9)
    err = assert_error(api.as_tenant(t, "POST", pages_of(d), steps({"action": "delete", "pages": ["1-5"]}, {"action": "rotate", "pages": ["6"], "degrees": 90})), 422, "VALIDATION_FAILED")
    assert err["fields"] == [{"name": "steps[1].pages[0]", "message": "6 is outside the document (it has 4 pages)"}]
    err = assert_error(api.as_tenant(t, "POST", pages_of(d), steps({"action": "delete", "pages": ["1-"]})), 422, "VALIDATION_FAILED")
    assert err["fields"][0]["message"] == "would leave the document with no pages"
    err = assert_error(api.as_tenant(t, "POST", pages_of(d), steps({"action": "reorder", "order": [1, 2, 3]})), 422, "VALIDATION_FAILED")
    assert err["fields"][0]["name"] == "steps[0].order"


def test_TC_OPS01_002_C05_wrong_fields_are_refused_naming_the_field(api):
    t = api.make_tenant()["id"]
    d = make(api, t, 9)
    for body, name in (({}, "steps"), ({"steps": []}, "steps"), ({"steps": [{"action": "fly"}]}, "steps[0].action"), ({"steps": [{"action": "rotate", "degrees": 45}]}, "steps[0].degrees"),
                       ({"steps": [{"action": "delete"}]}, "steps[0].pages"), ({"steps": [{"action": "delete", "pages": ["1"], "extra": 1}]}, "steps[0].extra"),
                       ({"steps": [{"action": "crop", "left": 0, "top": 0, "right": 0, "bottom": 0}]}, "steps[0]"), ({"steps": [{"action": "insert", "document_id": "x", "after_page": 0}]}, "steps[0].document_id"),
                       ({"steps": [{"action": "rotate", "degrees": 90}], "more": 1}, "more"), ({"steps": ["x"]}, "steps[0]")):
        err = assert_error(api.as_tenant(t, "POST", pages_of(d), body), 422, "VALIDATION_FAILED")
        assert err["fields"][0]["name"] == name, (body, err)


def test_TC_OPS01_002_C06_pages_cannot_be_taken_from_another_tenant_or_a_quarantined_document(api):
    t, other = api.make_tenant()["id"], api.make_tenant()["id"]
    d, theirs = make(api, t, 9), make(api, other, 4)
    bad = send(api, t, WITH_SCRIPT).json()["data"]["document_id"]
    assert_error(api.as_tenant(t, "POST", pages_of(d), steps({"action": "insert", "document_id": theirs, "after_page": 0})), 404, "NOT_FOUND")
    err = assert_error(api.as_tenant(t, "POST", pages_of(d), steps({"action": "insert", "document_id": bad, "after_page": 0})), 422, "VALIDATION_FAILED")
    assert err["fields"][0] == {"name": "steps[0].document_id", "message": "is in quarantine and cannot be used"}


def test_TC_OPS01_002_C07_another_tenant_and_a_missing_document_are_not_found(api):
    t, other = api.make_tenant()["id"], api.make_tenant()["id"]
    d = make(api, t, 9)
    body = steps({"action": "rotate", "degrees": 90})
    assert_error(api.as_tenant(other, "POST", pages_of(d), body), 404, "NOT_FOUND")
    assert_error(api.as_tenant(t, "POST", pages_of(UNKNOWN_ID), body), 404, "NOT_FOUND")


def test_TC_OPS01_002_C08_a_repeat_with_the_same_key_gives_the_first_job(api):
    t = api.make_tenant()["id"]
    d = make(api, t, 9)
    h = {"Idempotency-Key": uuid.uuid4().hex}
    body = steps({"action": "rotate", "degrees": 90})
    assert api.as_tenant(t, "POST", pages_of(d), body, h).json() == api.as_tenant(t, "POST", pages_of(d), body, h).json()


def test_TC_OPS01_002_C09_no_sign_in_gives_401_and_the_platform_administrator_gets_403(api):
    t = api.make_tenant()["id"]
    d = make(api, t, 9)
    body = steps({"action": "rotate", "degrees": 90})
    assert_error(api.call("POST", pages_of(d), None, body), 401, "UNAUTHENTICATED")
    assert_error(api.as_admin("POST", pages_of(d), body), 403, "PERMISSION_DENIED")


def test_TC_OPS01_002_C10_a_request_is_read_back_by_its_job_reference_by_its_own_tenant_only(api):
    t, other = api.make_tenant()["id"], api.make_tenant()["id"]
    a, b, d = make(api, t, 9), make(api, t, 9), make(api, t, 9)
    page_job = api.as_tenant(t, "POST", pages_of(d), steps({"action": "extract", "pages": ["1-3"]})).json()["data"]["job_id"]
    merge_job = api.as_tenant(t, "POST", MERGE, {"document_ids": [a, b]}).json()["data"]["job_id"]
    got = api.as_tenant(t, "GET", f"{DOCS}/operations/{page_job}")
    assert got.status_code == 200
    one = got.json()["data"]
    assert one["job_id"] == page_job and one["kind"] == "pages" and one["state"] == "queued" and one["source_ids"] == [d] and one["result_ids"] == [] and one["pages_after"] == 3 and one["created_at"]
    two = api.as_tenant(t, "GET", f"{DOCS}/operations/{merge_job}").json()["data"]
    assert two["kind"] == "merge" and two["source_ids"] == [a, b] and two["pages_after"] is None
    assert_error(api.as_tenant(other, "GET", f"{DOCS}/operations/{page_job}"), 404, "NOT_FOUND")
    assert_error(api.as_tenant(t, "GET", f"{DOCS}/operations/{UNKNOWN_ID}"), 404, "NOT_FOUND")
    assert_error(api.call("GET", f"{DOCS}/operations/{page_job}", None), 401, "UNAUTHENTICATED")
    assert_error(api.as_admin("GET", f"{DOCS}/operations/{page_job}"), 403, "PERMISSION_DENIED")
