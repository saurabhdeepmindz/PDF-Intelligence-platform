"""
@file    test_rev_security.py
@module  EPIC-REV-01 Human review and editing
@description Security pack of the epic (US-REV01-009): the eight routes of the epic (queue, review, edit a node, operations on the tree with undo, correct an extraction, history, approve, send back) are called as each caller type (no sign-in, a wrong token, the platform administrator, another tenant), with hostile identifiers, bodies, queries and methods, with two writers at once, and the audit trail is read to see that it holds numbers and never text.
@story   US-REV01-009
@ac      AC-SEC-REV-01, AC-SEC-REV-02, AC-SEC-REV-03, AC-SEC-REV-04
@subtask ST-REV01-009-IN-01
"""
import json
from concurrent.futures import ThreadPoolExecutor

import pytest
import requests

from test_content_structure_api import CURRENT
from test_content_tables_api import SALES
from test_content_text_api import text_pdf
from test_documents_merge_split_api import make
from test_documents_upload_api import DOCS
from test_tenants_api import UNKNOWN_ID, assert_error

LEAKS = ("stack", "prisma", "select ", "at object.", "node_modules")
SECRET_WORD = "ZEBRAQUARTZ"
REVIEWS = "/api/v1/reviews"
CONTENT = text_pdf(SALES + [(72, 600, f"Invoice No: INV-{SECRET_WORD}")])
BAD_IDS = ["x'%20OR%20'1'='1", "%3Cscript%3Ealert(1)%3C%2Fscript%3E", "%7B%7B7*7%7D%7D", "..%2F..%2Fetc%2Fpasswd", "a" * 300, "%00"]


def clean(r):
    low = r.text.lower()
    return not any(w in low for w in LEAKS)


def audit_rows(api, t):
    return api.as_tenant(t, "GET", "/api/v1/audit/events?limit=100").json()["data"]


def build(api, t, levels=None):
    if levels:
        assert api.as_tenant(t, "PATCH", CURRENT, {"review_approval_levels": levels}).status_code == 200
    d = make(api, t, content=CONTENT)
    v = api.as_tenant(t, "GET", f"{REVIEWS}/{d}").json()["data"]
    return {"doc": d, "node": v["nodes"][0]["id"], "rev": v["revision"]}


def state(api, t, d):
    v = api.as_tenant(t, "GET", f"{REVIEWS}/{d}").json()["data"]
    return v["revision"], v["status"], v["approval_level"], [(n["id"], n["title"], n["text"]) for n in v["nodes"]], v["corrections"]


# (id, method, path, body, status of a good call)
OPS = [
    ("API-REV-01", "GET", lambda w: f"{REVIEWS}/queue", lambda w: None, 200),
    ("API-REV-02", "GET", lambda w: f"{REVIEWS}/{w['doc']}", lambda w: None, 200),
    ("API-REV-03", "PATCH", lambda w: f"{REVIEWS}/{w['doc']}/nodes/{w['node']}", lambda w: {"base_revision": 1, "title": "Edited"}, 200),
    ("API-REV-04", "POST", lambda w: f"{REVIEWS}/{w['doc']}/node-operations", lambda w: {"base_revision": 1, "operation": "add", "title": "Added"}, 200),
    ("API-REV-05", "PATCH", lambda w: f"{REVIEWS}/{w['doc']}/extractions/t1", lambda w: {"base_revision": 1, "cells": [{"row": 2, "column": 1, "text": "Plums"}]}, 200),
    ("API-REV-06", "GET", lambda w: f"{REVIEWS}/{w['doc']}/history", lambda w: None, 200),
    ("API-REV-07", "POST", lambda w: f"{REVIEWS}/{w['doc']}/approve", lambda w: {"base_revision": 1}, 200),
    ("API-REV-08", "POST", lambda w: f"{REVIEWS}/{w['doc']}/reject", lambda w: {"base_revision": 1, "reason": "Wrong."}, 200),
]
ids = lambda ops: [o[0] for o in ops]  # noqa: E731
WRITES = [o for o in OPS if o[1] != "GET"]
ONE_ID = [o for o in OPS if o[0] != "API-REV-01"]


def go(api, token, op, w, body="valid", path=None):
    return api.call(op[1], path or op[2](w), token, op[3](w) if body == "valid" else body)


@pytest.fixture(scope="module")
def world(api):
    a, b = api.make_tenant()["id"], api.make_tenant()["id"]
    return {"a": a, "b": b, "ta": f"{api.tenant}.{a}", "tb": f"{api.tenant}.{b}", **build(api, a)}


# AC-SEC-REV-01: sign-in and the right are needed; a tenant sees and changes only its own reviews
@pytest.mark.parametrize("op", OPS, ids=ids(OPS))
def test_TC_REV01_009_S01_a_good_call_works_and_no_sign_in_or_wrong_token_is_refused(api, op):
    t = api.make_tenant()["id"]
    w = build(api, t)
    assert go(api, f"{api.tenant}.{t}", op, w).status_code == op[4]
    for token in (None, "not-a-real-token", "Bearer"):
        r = go(api, token, op, w)
        assert_error(r, 401, "UNAUTHENTICATED")
        assert clean(r) and SECRET_WORD not in r.text


@pytest.mark.parametrize("op", OPS, ids=ids(OPS))
def test_TC_REV01_009_S01_the_platform_administrator_cannot_reach_the_reviews_of_a_tenant(api, world, op):
    before = state(api, world["a"], world["doc"])
    r = go(api, api.admin, op, world)
    assert_error(r, 403, "PERMISSION_DENIED")
    assert SECRET_WORD not in r.text
    assert state(api, world["a"], world["doc"]) == before


@pytest.mark.parametrize("op", ONE_ID, ids=ids(ONE_ID))
def test_TC_REV01_009_S01_a_tenant_never_reaches_or_changes_the_review_of_another(api, world, op):
    before = state(api, world["a"], world["doc"])
    r = go(api, world["tb"], op, world)
    assert_error(r, 404, "NOT_FOUND")
    assert clean(r) and SECRET_WORD not in r.text
    assert state(api, world["a"], world["doc"]) == before
    unknown = go(api, world["tb"], op, {**world, "doc": UNKNOWN_ID}).json()["error"]
    assert unknown["code"] == "NOT_FOUND" and unknown["message"] == r.json()["error"]["message"]


def test_TC_REV01_009_S01_the_queue_and_the_counts_of_a_tenant_hold_nothing_of_another(api, world):
    q = api.call("GET", f"{REVIEWS}/queue", world["tb"]).json()["data"]
    assert q["items"] == [] and q["counts"] == {"waiting": 0, "in_progress": 0, "done": 0}
    assert [i["id"] for i in api.call("GET", f"{REVIEWS}/queue", world["ta"]).json()["data"]["items"]] == [world["doc"]]


@pytest.mark.parametrize("op", WRITES, ids=ids(WRITES))
def test_TC_REV01_009_S01_fields_that_decide_the_scope_or_the_state_cannot_be_set_in_a_body(api, op):
    t = api.make_tenant()["id"]
    w = build(api, t)
    before = state(api, t, w["doc"])
    for extra in ({"tenant_id": UNKNOWN_ID}, {"status": "approved"}, {"approval_level": 3}, {"revision": 99}, {"claimed_by": "someone"}, {"actor_id": "x"}, {"human_verified": True}, {"__proto__": {"x": 1}}, {"constructor": {"a": 1}}):
        assert_error(api.as_tenant(t, op[1], op[2](w), {**op[3](w), **extra}), 422, "VALIDATION_FAILED")
    assert state(api, t, w["doc"]) == before


def test_TC_REV01_009_S01_a_review_cannot_be_approved_without_every_level_or_by_the_same_person_twice(api):
    t = api.make_tenant()["id"]
    w = build(api, t, levels=3)
    assert api.as_tenant(t, "POST", f"{REVIEWS}/{w['doc']}/approve", {"base_revision": 1}).json()["data"]["status"] == "in_progress"
    for rev in (2, 2):
        assert_error(api.as_tenant(t, "POST", f"{REVIEWS}/{w['doc']}/approve", {"base_revision": rev}), 409, "CONFLICT")
    assert state(api, t, w["doc"])[1:3] == ("in_progress", 1)
    assert api.as_tenant(t, "PATCH", f"{REVIEWS}/{w['doc']}/nodes/{w['node']}", {"base_revision": 2, "title": "Changed after the first level"}).status_code == 200
    assert state(api, t, w["doc"])[2] == 0   # a change after a level was given starts the levels again


def test_TC_REV01_009_S01_an_approved_review_can_no_longer_be_changed_by_any_route(api):
    t = api.make_tenant()["id"]
    w = build(api, t)
    assert api.as_tenant(t, "POST", f"{REVIEWS}/{w['doc']}/approve", {"base_revision": 1}).status_code == 200
    before = state(api, t, w["doc"])
    for op in WRITES:
        assert_error(api.as_tenant(t, op[1], op[2](w), {**op[3](w), "base_revision": 2}), 409, "CONFLICT")
    assert state(api, t, w["doc"]) == before


def test_TC_REV01_009_S01_a_deleted_document_can_no_longer_be_reviewed(api):
    t = api.make_tenant()["id"]
    w = build(api, t)
    assert api.as_tenant(t, "DELETE", f"{DOCS}/{w['doc']}").status_code == 204
    for op in ONE_ID:
        assert_error(api.as_tenant(t, op[1], op[2](w), op[3](w)), 404, "NOT_FOUND")


# AC-SEC-REV-02: hostile input is refused; hostile text is given back only as data
@pytest.mark.parametrize("method,suffix", [("GET", ""), ("GET", "/history"), ("POST", "/approve"), ("POST", "/reject"), ("POST", "/node-operations"), ("PATCH", "/nodes/x"), ("PATCH", "/extractions/t1")])
@pytest.mark.parametrize("bad", BAD_IDS)
def test_TC_REV01_009_S02_a_hostile_review_identifier_in_the_path_is_refused(api, world, method, suffix, bad):
    r = api.call(method, f"{REVIEWS}/{bad}{suffix}", world["ta"], {"base_revision": 1, "reason": "x"} if method != "GET" else None)
    assert r.status_code in (400, 404, 422) and clean(r) and SECRET_WORD not in r.text


@pytest.mark.parametrize("bad", BAD_IDS)
def test_TC_REV01_009_S02_a_hostile_node_or_extraction_identifier_is_refused(api, world, bad):
    for tail, body in ((f"nodes/{bad}", {"base_revision": 1, "title": "x"}), (f"extractions/{bad}", {"base_revision": 1, "value": "x"})):
        r = api.call("PATCH", f"{REVIEWS}/{world['doc']}/{tail}", world["ta"], body)
        assert r.status_code in (400, 404, 422) and clean(r)
    assert state(api, world["a"], world["doc"])[0] == 1


BAD_BODIES = {
    "API-REV-03": [{}, {"base_revision": 1}, {"base_revision": 0, "title": "x"}, {"base_revision": "1", "title": "x"}, {"base_revision": 1.5, "title": "x"}, {"base_revision": 1, "title": ""}, {"base_revision": 1, "title": "x" * 501}, {"base_revision": 1, "title": 5},
                   {"base_revision": 1, "text": "x" * 200001}, {"base_revision": 1, "text": "a\u0000b"}, {"base_revision": 1, "number": "x" * 41}, {"base_revision": 1, "title": ["x"]}, [], "text"],
    "API-REV-04": [{}, {"base_revision": 1}, {"base_revision": 1, "operation": "drop"}, {"base_revision": 1, "operation": "add"}, {"base_revision": 1, "operation": "remove"}, {"base_revision": 1, "operation": "undo"}, {"base_revision": 1, "operation": "undo", "seq": 1}, {"base_revision": 1, "operation": "undo", "seq": "2"},
                   {"base_revision": 1, "operation": "add", "title": "x", "node_id": "n1"}, {"base_revision": 1, "operation": "split", "node_id": "n1", "at": 0, "title": "x"}, {"base_revision": 1, "operation": "move", "node_id": "x'; DROP", "parent_id": None}, [], "text"],
    "API-REV-05": [{}, {"base_revision": 1}, {"base_revision": 1, "cells": []}, {"base_revision": 1, "cells": [{"row": 0, "column": 1, "text": "x"}]}, {"base_revision": 1, "cells": [{"row": 1, "column": 1}]}, {"base_revision": 1, "cells": "x"},
                   {"base_revision": 1, "delete_rows": [0]}, {"base_revision": 1, "delete_rows": [1, 2, 3]}, {"base_revision": 1, "delete_columns": [99]}, {"base_revision": 1, "value": "x"}, {"base_revision": 1, "cells": [{"row": 1, "column": 1, "text": "x" * 10001}]}, [], "text"],
    "API-REV-07": [{}, {"base_revision": 0}, {"base_revision": "1"}, {"base_revision": 1, "comment": 5}, {"base_revision": 1, "comment": "x" * 2001}, {"base_revision": 1, "reason": "x"}, [], "text"],
    "API-REV-08": [{}, {"base_revision": 1}, {"base_revision": 1, "reason": ""}, {"base_revision": 1, "reason": "   "}, {"base_revision": 1, "reason": "x" * 2001}, {"base_revision": 1, "reason": 5}, {"base_revision": 1, "comment": "x"}, [], "text"],
}


@pytest.mark.parametrize("op", WRITES, ids=ids(WRITES))
def test_TC_REV01_009_S02_a_body_outside_the_contract_is_refused_with_a_422_and_nothing_is_stored(api, op):
    t = api.make_tenant()["id"]
    w = build(api, t)
    before = state(api, t, w["doc"])
    for bad in BAD_BODIES[op[0]]:
        r = api.as_tenant(t, op[1], op[2](w), bad)
        if len(json.dumps(bad)) > 60000:
            assert r.status_code in (413, 422) and clean(r)   # the platform limit of 64 KB for a body answers first
            continue
        assert_error(r, 422, "VALIDATION_FAILED")
        assert clean(r)
    assert state(api, t, w["doc"]) == before
    assert api.as_tenant(t, "GET", f"{REVIEWS}/{w['doc']}/history").json()["data"]["items"] == []


@pytest.mark.parametrize("path", ["queue", "{doc}/history"])
@pytest.mark.parametrize("query", ["?limit=0", "?limit=101", "?limit=x", "?cursor=nope", "?tenant_id=x", "?sort=name", "?limit=1&limit=2&limit=x"])
def test_TC_REV01_009_S02_a_query_outside_the_contract_is_refused(api, world, path, query):
    r = api.call("GET", f"{REVIEWS}/{path.format(doc=world['doc'])}{query}", world["ta"])
    assert_error(r, 422, "VALIDATION_FAILED")
    assert clean(r)


@pytest.mark.parametrize("path,allowed", [("queue", {"GET"}), ("{doc}", {"GET"}), ("{doc}/history", {"GET"}), ("{doc}/approve", {"POST"}), ("{doc}/reject", {"POST"}), ("{doc}/node-operations", {"POST"})])
def test_TC_REV01_009_S02_a_method_the_route_does_not_have_is_refused_and_changes_nothing(api, world, path, allowed):
    before = state(api, world["a"], world["doc"])
    for method in {"GET", "POST", "PUT", "PATCH", "DELETE"} - allowed:
        r = api.call(method, f"{REVIEWS}/{path.format(doc=world['doc'])}", world["ta"], {})
        assert r.status_code in (404, 405) and clean(r), (path, method, r.status_code)
    assert state(api, world["a"], world["doc"]) == before


def test_TC_REV01_009_S02_the_history_has_no_route_to_change_or_delete_an_entry(api):
    t = api.make_tenant()["id"]
    w = build(api, t)
    assert api.as_tenant(t, "PATCH", f"{REVIEWS}/{w['doc']}/nodes/{w['node']}", {"base_revision": 1, "title": "Edited"}).status_code == 200
    before = api.as_tenant(t, "GET", f"{REVIEWS}/{w['doc']}/history").json()["data"]
    for suffix in ("/history", "/history/2", "/history/2/undo", "/events", "/events/2"):
        for method in ("POST", "PUT", "PATCH", "DELETE"):
            assert api.as_tenant(t, method, f"{REVIEWS}/{w['doc']}{suffix}", {"seq": 2}).status_code in (404, 405)
    assert api.as_tenant(t, "GET", f"{REVIEWS}/{w['doc']}/history").json()["data"] == before


def test_TC_REV01_009_S02_hostile_text_is_kept_and_given_back_only_as_data(api):
    t = api.make_tenant()["id"]
    w = build(api, t)
    hostile = "<script>alert(1)</script> x' OR '1'='1 {{7*7}} ${7*7} \u202e"
    r = api.as_tenant(t, "PATCH", f"{REVIEWS}/{w['doc']}/nodes/{w['node']}", {"base_revision": 1, "title": hostile, "text": hostile})
    assert r.status_code == 200 and r.headers["content-type"].startswith("application/json")
    assert r.json()["data"]["node"]["title"] == hostile
    h = api.as_tenant(t, "GET", f"{REVIEWS}/{w['doc']}/history")
    assert h.headers["content-type"].startswith("application/json") and h.json()["data"]["items"][0]["after"]["title"] == hostile


@pytest.mark.parametrize("op", OPS, ids=ids(OPS))
def test_TC_REV01_009_S02_the_answers_of_the_routes_are_json_only(api, op):
    t = api.make_tenant()["id"]
    r = go(api, f"{api.tenant}.{t}", op, build(api, t))
    assert r.headers["content-type"].startswith("application/json") and "data" in r.json()


# AC-SEC-REV-03: size limits and two writers at once (429 waits for rate limiting)
def test_TC_REV01_009_S03_a_body_above_the_limit_is_refused(api, world):
    for tail in ("approve", "node-operations"):
        r = api.call("POST", f"{REVIEWS}/{world['doc']}/{tail}", world["ta"], raw=json.dumps({"x": "x" * (3 * 1024 * 1024)}))
        assert r.status_code in (413, 422) and clean(r)
    r = api.call("PATCH", f"{REVIEWS}/{world['doc']}/nodes/{world['node']}", world["ta"], {"base_revision": 1, "text": "x" * 3_000_000})
    assert r.status_code in (413, 422) and clean(r)


def test_TC_REV01_009_S03_a_very_long_query_or_header_is_refused_without_text(api, world):
    r = api.call("GET", f"{REVIEWS}/queue?cursor=" + "a" * 20000, world["ta"])
    assert r.status_code in (414, 422, 431) and clean(r)
    try:
        r = api.call("POST", f"{REVIEWS}/{world['doc']}/approve", world["tb"], {"base_revision": 1}, headers={"X-Long": "a" * 20000})
    except requests.exceptions.RequestException:
        return   # the server closed the connection on a header above its limit
    assert r.status_code in (400, 404, 431)


def test_TC_REV01_009_S03_two_writers_with_the_same_revision_give_exactly_one_change(api):
    t = api.make_tenant()["id"]
    w = build(api, t)
    token = f"{api.tenant}.{t}"
    def edit(title):
        return api.call("PATCH", f"{REVIEWS}/{w['doc']}/nodes/{w['node']}", token, {"base_revision": 1, "title": title})
    with ThreadPoolExecutor(max_workers=6) as pool:
        results = list(pool.map(edit, [f"Writer {i}" for i in range(6)]))
    codes = sorted(r.status_code for r in results)
    assert codes == [200] + [409] * 5, codes
    winner = next(r for r in results if r.status_code == 200).json()["data"]["node"]["title"]
    v = api.as_tenant(t, "GET", f"{REVIEWS}/{w['doc']}").json()["data"]
    assert v["revision"] == 2 and v["nodes"][0]["title"] == winner
    assert len(api.as_tenant(t, "GET", f"{REVIEWS}/{w['doc']}/history").json()["data"]["items"]) == 1


def test_TC_REV01_009_S03_requests_above_the_rate_limit_answer_429(api):
    pytest.skip("Rate limiting is not wired into the test-mode HTTP stack yet: the 429 answer and the rate-limit headers cannot be tested (pending, owner: product owner).")


# AC-SEC-REV-04: every change is recorded without text; a refusal is recorded
def test_TC_REV01_009_S04_every_change_is_recorded_with_numbers_and_never_with_any_text(api):
    t = api.make_tenant()["id"]
    api.as_tenant(t, "PATCH", CURRENT, {"review_approval_levels": 2})
    w = build(api, t)
    base = f"{REVIEWS}/{w['doc']}"
    assert api.as_tenant(t, "PATCH", f"{base}/nodes/{w['node']}", {"base_revision": 1, "title": f"Title {SECRET_WORD}", "text": f"Body {SECRET_WORD}"}).status_code == 200
    assert api.as_tenant(t, "POST", f"{base}/node-operations", {"base_revision": 2, "operation": "add", "title": f"Added {SECRET_WORD}"}).status_code == 200
    assert api.as_tenant(t, "PATCH", f"{base}/extractions/t1", {"base_revision": 3, "cells": [{"row": 2, "column": 1, "text": f"Cell {SECRET_WORD}"}]}).status_code == 200
    assert api.as_tenant(t, "POST", f"{base}/node-operations", {"base_revision": 4, "operation": "undo", "seq": 3}).status_code == 200
    assert api.as_tenant(t, "POST", f"{base}/approve", {"base_revision": 5, "comment": f"Fine {SECRET_WORD}"}).status_code == 200
    assert api.as_tenant(t, "POST", f"{base}/reject", {"base_revision": 6, "reason": f"Wrong {SECRET_WORD}"}).status_code == 200
    rows = [x for x in audit_rows(api, t) if x["action"].startswith("review.")]
    assert sorted(x["action"] for x in rows) == sorted(["review.opened", "review.node_edited", "review.nodes_changed", "review.extraction_corrected", "review.change_undone", "review.approved", "review.returned"])
    assert SECRET_WORD not in json.dumps(rows) and all(x["actor_id"] and x["result"] == "success" for x in rows)


def test_TC_REV01_009_S04_a_refused_request_is_recorded_as_refused_with_no_text(api):
    t = api.make_tenant()["id"]
    w = build(api, t)
    base = f"{REVIEWS}/{w['doc']}"
    for bad in ({"base_revision": 1, "title": "", "text": SECRET_WORD}, {"base_revision": 1, "title": 5, "text": SECRET_WORD}):
        assert_error(api.as_tenant(t, "PATCH", f"{base}/nodes/{w['node']}", bad), 422, "VALIDATION_FAILED")
    assert_error(api.as_tenant(t, "GET", f"{REVIEWS}/queue?limit=0"), 422, "VALIDATION_FAILED")
    assert_error(api.as_tenant(t, "GET", f"{base}/history?limit=x"), 422, "VALIDATION_FAILED")
    refused = [x for x in audit_rows(api, t) if x["result"] == "refused"]
    assert refused and SECRET_WORD not in json.dumps(refused)
    assert not [x for x in audit_rows(api, t) if x["action"] == "review.node_edited"]


@pytest.mark.parametrize("op", OPS, ids=ids(OPS))
def test_TC_REV01_009_S04_a_refusal_has_the_standard_shape_and_a_request_id(api, world, op):
    r = go(api, world["tb"] if op[0] != "API-REV-01" else None, op, world)
    e = r.json()["error"]
    assert set(e) >= {"code", "message", "request_id"} and e["request_id"] and clean(r)


def test_TC_REV01_009_S04_the_audit_of_a_tenant_never_shows_the_review_of_another(api):
    a, b = api.make_tenant()["id"], api.make_tenant()["id"]
    w = build(api, a)
    assert api.as_tenant(a, "PATCH", f"{REVIEWS}/{w['doc']}/nodes/{w['node']}", {"base_revision": 1, "title": "Edited"}).status_code == 200
    assert not [x for x in audit_rows(api, b) if x["action"].startswith("review.")]
    assert w["doc"] not in json.dumps(audit_rows(api, b))


def test_TC_REV01_009_J01_a_review_is_opened_edited_corrected_approved_and_nothing_reaches_another_tenant(api):
    a, b = api.make_tenant()["id"], api.make_tenant()["id"]
    w = build(api, a)
    base = f"{REVIEWS}/{w['doc']}"
    assert api.as_tenant(a, "PATCH", f"{base}/nodes/{w['node']}", {"base_revision": 1, "title": "Checked title"}).status_code == 200
    assert api.as_tenant(a, "POST", f"{base}/node-operations", {"base_revision": 2, "operation": "add", "title": "Own section"}).status_code == 200
    assert api.as_tenant(a, "PATCH", f"{base}/extractions/t1", {"base_revision": 3, "delete_rows": [3]}).status_code == 200
    assert api.as_tenant(a, "POST", f"{base}/approve", {"base_revision": 4}).json()["data"]["status"] == "approved"
    assert api.as_tenant(a, "GET", f"{REVIEWS}/queue").json()["data"]["counts"] == {"waiting": 0, "in_progress": 0, "done": 1}
    assert [i["seq"] for i in api.as_tenant(a, "GET", f"{base}/history").json()["data"]["items"]] == [5, 4, 3, 2]
    for op in ONE_ID:
        assert api.as_tenant(b, op[1], op[2](w), op[3](w)).status_code == 404
    assert api.as_tenant(b, "GET", f"{REVIEWS}/queue").json()["data"]["items"] == []
