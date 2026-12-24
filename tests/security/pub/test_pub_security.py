"""
@file    test_pub_security.py
@module  EPIC-PUB-01 Publishing and document viewer (APIs)
@description Security pack of the epic (US-PUB01-009): the six routes of the epic (publish, unpublish, read and set the audience, schedule) are called as each caller type (no sign-in, a wrong token, the platform administrator, another tenant), with hostile identifiers, bodies and methods, with several writers at once, and the audit trail is read to see that it holds numbers and never the text of a note, a role or a group.
@story   US-PUB01-009
@ac      AC-SEC-PUB-01, AC-SEC-PUB-02, AC-SEC-PUB-03, AC-SEC-PUB-04
@subtask ST-PUB01-009-IN-01
"""
import json
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone

import pytest
import requests

from test_documents_merge_split_api import make
from test_documents_upload_api import DOCS
from test_review_api import H1
from test_tenants_api import UNKNOWN_ID, assert_error

LEAKS = ("stack", "prisma", "select ", "at object.", "node_modules")
SECRET_WORD = "ZEBRAQUARTZ"
REVIEWS = "/api/v1/reviews"
BAD_IDS = ["x'%20OR%20'1'='1", "%3Cscript%3Ealert(1)%3C%2Fscript%3E", "%7B%7B7*7%7D%7D", "..%2F..%2Fetc%2Fpasswd", "a" * 300, "%00"]
IST = timezone(timedelta(hours=5, minutes=30))
WHEN = (datetime.now(IST) + timedelta(days=10)).replace(hour=9, minute=30, second=0, microsecond=0).strftime("%Y-%m-%dT%H:%M")


def clean(r):
    low = r.text.lower()
    return not any(w in low for w in LEAKS)


def audit_rows(api, t):
    return api.as_tenant(t, "GET", "/api/v1/audit/events?limit=100").json()["data"]


def build(api, t, approve=True):
    d = make(api, t, content=H1)
    assert api.as_tenant(t, "GET", f"{REVIEWS}/{d}").status_code == 200
    if approve:
        assert api.as_tenant(t, "POST", f"{REVIEWS}/{d}/approve", {"base_revision": 1}).status_code == 200
    return {"doc": d}


def state(api, t, d):
    a = api.as_tenant(t, "GET", f"{REVIEWS}/{d}/audience").json()["data"]
    return a["published"], a["mode"], a["roles"], a["groups"], a["set_at"]


# (id, method, path, body, status of a good call)
OPS = [
    ("API-REV-09", "POST", lambda w: f"{REVIEWS}/{w['doc']}/publish", lambda w: {"note": "ok"}, 200),
    ("API-REV-10", "POST", lambda w: f"{REVIEWS}/{w['doc']}/unpublish", lambda w: {"note": "ok"}, 200),
    ("API-REV-11", "GET", lambda w: f"{REVIEWS}/{w['doc']}/audience", lambda w: None, 200),
    ("API-REV-12", "PUT", lambda w: f"{REVIEWS}/{w['doc']}/audience", lambda w: {"mode": "selected", "roles": ["Reader"]}, 200),
    ("API-REV-13", "PUT", lambda w: f"{REVIEWS}/{w['doc']}/schedule", lambda w: {"publish_at": WHEN}, 200),
]
ids = lambda ops: [o[0] for o in ops]  # noqa: E731
WRITES = [o for o in OPS if o[1] != "GET"]


def go(api, token, op, w, body="valid", path=None):
    return api.call(op[1], path or op[2](w), token, op[3](w) if body == "valid" else body)


@pytest.fixture(scope="module")
def world(api):
    a, b = api.make_tenant()["id"], api.make_tenant()["id"]
    return {"a": a, "b": b, "ta": f"{api.tenant}.{a}", "tb": f"{api.tenant}.{b}", **build(api, a)}


# AC-SEC-PUB-01: sign-in and the right are needed; a tenant sees and changes only its own publications
@pytest.mark.parametrize("op", OPS, ids=ids(OPS))
def test_TC_PUB01_009_S01_a_good_call_works_and_no_sign_in_or_wrong_token_is_refused(api, op):
    t = api.make_tenant()["id"]
    w = build(api, t)
    assert go(api, f"{api.tenant}.{t}", op, w).status_code == op[4]
    for token in (None, "not-a-real-token", "Bearer"):
        r = go(api, token, op, w)
        assert_error(r, 401, "UNAUTHENTICATED")
        assert clean(r) and SECRET_WORD not in r.text


@pytest.mark.parametrize("op", OPS, ids=ids(OPS))
def test_TC_PUB01_009_S01_the_platform_administrator_cannot_reach_the_publications_of_a_tenant(api, world, op):
    before = state(api, world["a"], world["doc"])
    assert_error(go(api, api.admin, op, world), 403, "PERMISSION_DENIED")
    assert state(api, world["a"], world["doc"]) == before


@pytest.mark.parametrize("op", OPS, ids=ids(OPS))
def test_TC_PUB01_009_S01_a_tenant_never_reaches_or_changes_the_publication_of_another(api, world, op):
    before = state(api, world["a"], world["doc"])
    r = go(api, world["tb"], op, world)
    assert_error(r, 404, "NOT_FOUND")
    assert clean(r)
    unknown = go(api, world["tb"], op, {**world, "doc": UNKNOWN_ID}).json()["error"]
    assert unknown["code"] == "NOT_FOUND" and unknown["message"] == r.json()["error"]["message"]
    assert state(api, world["a"], world["doc"]) == before


@pytest.mark.parametrize("op", WRITES, ids=ids(WRITES))
def test_TC_PUB01_009_S01_fields_that_decide_the_scope_or_the_state_cannot_be_set_in_a_body(api, op):
    t = api.make_tenant()["id"]
    w = build(api, t)
    before = state(api, t, w["doc"])
    for extra in ({"tenant_id": UNKNOWN_ID}, {"status": "published"}, {"published": True}, {"version": 9}, {"revision": 99}, {"published_by": "x"}, {"published_at": "2020-01-01T00:00"}, {"actor_id": "x"}, {"set_by": "x"}, {"__proto__": {"x": 1}}, {"constructor": {"a": 1}}):
        assert_error(api.as_tenant(t, op[1], op[2](w), {**op[3](w), **extra}), 422, "VALIDATION_FAILED")
    assert state(api, t, w["doc"]) == before


@pytest.mark.parametrize("what", ["publish", "schedule"])
def test_TC_PUB01_009_S01_a_review_without_every_approval_cannot_be_published_or_scheduled(api, what):
    t = api.make_tenant()["id"]
    w = build(api, t, approve=False)
    body = {} if what == "publish" else {"publish_at": WHEN}
    assert_error(api.as_tenant(t, "PUT" if what == "schedule" else "POST", f"{REVIEWS}/{w['doc']}/{what}", body), 409, "CONFLICT")
    assert api.as_tenant(t, "POST", f"{REVIEWS}/{w['doc']}/reject", {"base_revision": 1, "reason": "No."}).status_code == 200
    assert_error(api.as_tenant(t, "PUT" if what == "schedule" else "POST", f"{REVIEWS}/{w['doc']}/{what}", body), 409, "CONFLICT")
    assert state(api, t, w["doc"])[0] is False


def test_TC_PUB01_009_S01_a_deleted_document_can_no_longer_be_published_or_changed(api):
    t = api.make_tenant()["id"]
    w = build(api, t)
    assert api.as_tenant(t, "POST", f"{REVIEWS}/{w['doc']}/publish", {}).status_code == 200
    assert api.as_tenant(t, "DELETE", f"{DOCS}/{w['doc']}").status_code == 204
    for op in OPS:
        assert_error(api.as_tenant(t, op[1], op[2](w), op[3](w)), 404, "NOT_FOUND")


def test_TC_PUB01_009_S01_the_audience_of_a_document_of_another_tenant_is_not_listed_anywhere(api, world):
    assert api.call("PUT", f"{REVIEWS}/{world['doc']}/audience", world["ta"], {"mode": "selected", "groups": ["only-a"]}).status_code == 200
    assert_error(api.call("GET", f"{REVIEWS}/{world['doc']}/audience", world["tb"]), 404, "NOT_FOUND")
    assert "only-a" not in json.dumps(audit_rows(api, world["b"]))


# AC-SEC-PUB-02: hostile input is refused; hostile text is given back only as data
@pytest.mark.parametrize("op", OPS, ids=ids(OPS))
@pytest.mark.parametrize("bad", BAD_IDS)
def test_TC_PUB01_009_S02_a_hostile_review_identifier_in_the_path_is_refused(api, world, op, bad):
    r = api.call(op[1], op[2]({"doc": bad}), world["ta"], op[3](world))
    assert r.status_code in (400, 404, 422) and clean(r) and SECRET_WORD not in r.text


BAD_BODIES = {
    "API-REV-09": [{"note": 5}, {"note": "x" * 501}, {"note": "a\u0000b"}, {"note": ["x"]}, {"note": {"a": 1}}, [], "text", 5],
    "API-REV-10": [{"note": 5}, {"note": "x" * 501}, {"note": "a\u0000b"}, {"note": ["x"]}, [], "text", 5],
    "API-REV-12": [{}, {"mode": "everyone"}, {"mode": None}, {"mode": "all", "roles": ["A"]}, {"mode": "selected"}, {"mode": "selected", "roles": []}, {"mode": "selected", "roles": "Admin"}, {"mode": "selected", "roles": [5]},
                   {"mode": "selected", "roles": ["<script>alert(1)</script>"]}, {"mode": "selected", "roles": ["x'; DROP TABLE"]}, {"mode": "selected", "groups": ["../../etc"]}, {"mode": "selected", "roles": ["x" * 101]},
                   {"mode": "selected", "roles": [str(i) for i in range(51)]}, {"mode": "selected", "groups": [{"a": 1}]}, [], "text"],
    "API-REV-13": [{"publish_at": "tomorrow"}, {"publish_at": "2031-02-30T09:00"}, {"publish_at": WHEN + ":00"}, {"publish_at": WHEN + "Z"}, {"publish_at": 5}, {"publish_at": [WHEN]}, {"expire_at": "2020-01-01T00:00"},
                   {"publish_at": "2020-01-01T00:00"}, {"publish_at": "2099-01-01T00:00"}, {"publish_at": WHEN, "expire_at": WHEN}, {"publish_at": WHEN, "note": "x"}, [], "text"],
}
BODY_OPS = [o for o in WRITES]


@pytest.mark.parametrize("op", BODY_OPS, ids=ids(BODY_OPS))
def test_TC_PUB01_009_S02_a_body_outside_the_contract_is_refused_with_a_422_and_nothing_is_stored(api, op):
    t = api.make_tenant()["id"]
    w = build(api, t)
    before = state(api, t, w["doc"])
    for bad in BAD_BODIES[op[0]]:
        r = api.as_tenant(t, op[1], op[2](w), bad)
        assert_error(r, 422, "VALIDATION_FAILED")
        assert clean(r)
    assert state(api, t, w["doc"]) == before
    assert [x for x in audit_rows(api, t) if x["action"] in ("publication.published", "publication.unpublished", "publication.audience_set", "publication.scheduled")] == []


@pytest.mark.parametrize("path,allowed", [("publish", {"POST"}), ("unpublish", {"POST"}), ("audience", {"GET", "PUT"}), ("schedule", {"PUT"})])
def test_TC_PUB01_009_S02_a_method_the_route_does_not_have_is_refused_and_changes_nothing(api, world, path, allowed):
    before = state(api, world["a"], world["doc"])
    for method in {"GET", "POST", "PUT", "PATCH", "DELETE"} - allowed:
        r = api.call(method, f"{REVIEWS}/{world['doc']}/{path}", world["ta"], {})
        assert r.status_code in (404, 405) and clean(r), (path, method, r.status_code)
    assert state(api, world["a"], world["doc"]) == before


def test_TC_PUB01_009_S02_there_is_no_route_to_set_the_published_state_or_the_expiry_directly(api):
    t = api.make_tenant()["id"]
    w = build(api, t)
    for suffix in ("/publication", "/published", "/expire", "/expiry", "/publications", "/schedule/run", "/schedule/due"):
        for method in ("GET", "POST", "PUT", "PATCH", "DELETE"):
            assert api.as_tenant(t, method, f"{REVIEWS}/{w['doc']}{suffix}", {"status": "published"}).status_code in (404, 405)
    assert state(api, t, w["doc"])[0] is False


def test_TC_PUB01_009_S02_hostile_text_in_a_note_is_kept_and_given_back_only_as_data(api):
    t = api.make_tenant()["id"]
    w = build(api, t)
    hostile = "<script>alert(1)</script> x' OR '1'='1 {{7*7}} ${7*7} \u202e"
    r = api.as_tenant(t, "POST", f"{REVIEWS}/{w['doc']}/publish", {"note": hostile})
    assert r.status_code == 200 and r.headers["content-type"].startswith("application/json")
    assert r.json()["data"]["note"] == hostile


@pytest.mark.parametrize("op", OPS, ids=ids(OPS))
def test_TC_PUB01_009_S02_the_answers_of_the_routes_are_json_only(api, op):
    t = api.make_tenant()["id"]
    r = go(api, f"{api.tenant}.{t}", op, build(api, t))
    assert r.headers["content-type"].startswith("application/json") and "data" in r.json()


# AC-SEC-PUB-03: size limits and several writers at once (429 waits for rate limiting)
def test_TC_PUB01_009_S03_a_body_above_the_limit_is_refused(api, world):
    for method, tail in (("POST", "publish"), ("POST", "unpublish"), ("PUT", "audience"), ("PUT", "schedule")):
        r = api.call(method, f"{REVIEWS}/{world['doc']}/{tail}", world["ta"], raw=json.dumps({"x": "x" * (3 * 1024 * 1024)}))
        assert r.status_code in (413, 422) and clean(r)


def test_TC_PUB01_009_S03_a_very_long_header_is_refused_without_text(api, world):
    try:
        r = api.call("POST", f"{REVIEWS}/{world['doc']}/publish", world["tb"], {}, headers={"X-Long": "a" * 20000})
    except requests.exceptions.RequestException:
        return   # the server closed the connection on a header above its limit
    assert r.status_code in (400, 404, 431)


def test_TC_PUB01_009_S03_six_publishers_at_once_give_one_publication_and_one_entry_in_the_audit(api):
    t = api.make_tenant()["id"]
    w = build(api, t)
    token = f"{api.tenant}.{t}"
    with ThreadPoolExecutor(max_workers=6) as pool:
        results = list(pool.map(lambda i: api.call("POST", f"{REVIEWS}/{w['doc']}/publish", token, {}), range(6)))
    assert [r.status_code for r in results] == [200] * 6
    assert state(api, t, w["doc"])[0] is True
    assert sorted(r.json()["data"]["changed"] for r in results).count(True) == 1
    assert len([x for x in audit_rows(api, t) if x["action"] == "publication.published"]) == 1


def test_TC_PUB01_009_S03_requests_above_the_rate_limit_answer_429(api):
    pytest.skip("Rate limiting is not wired into the test-mode HTTP stack yet: the 429 answer and the rate-limit headers cannot be tested (pending, owner: product owner).")


# AC-SEC-PUB-04: every change is recorded without text; a refusal is recorded
def test_TC_PUB01_009_S04_every_change_is_recorded_with_numbers_and_never_with_any_text(api):
    t = api.make_tenant()["id"]
    w = build(api, t)
    base = f"{REVIEWS}/{w['doc']}"
    assert api.as_tenant(t, "PUT", f"{base}/audience", {"mode": "selected", "roles": [f"Role{SECRET_WORD}"], "groups": [f"Group{SECRET_WORD}"]}).status_code == 200
    assert api.as_tenant(t, "POST", f"{base}/publish", {"note": f"Note {SECRET_WORD}"}).status_code == 200
    assert api.as_tenant(t, "PUT", f"{base}/schedule", {"expire_at": WHEN}).status_code == 200
    assert api.as_tenant(t, "PUT", f"{base}/schedule", {}).status_code == 200
    assert api.as_tenant(t, "POST", f"{base}/unpublish", {"note": f"Off {SECRET_WORD}"}).status_code == 200
    rows = [x for x in audit_rows(api, t) if x["action"].startswith("publication.")]
    assert sorted(x["action"] for x in rows) == sorted(["publication.audience_set", "publication.published", "publication.scheduled", "publication.schedule_cancelled", "publication.unpublished"])
    assert SECRET_WORD not in json.dumps(rows) and WHEN not in json.dumps(rows) and all(x["actor_id"] and x["result"] == "success" for x in rows)


def test_TC_PUB01_009_S04_a_refused_request_is_recorded_as_refused_with_no_text(api):
    t = api.make_tenant()["id"]
    w = build(api, t, approve=False)
    base = f"{REVIEWS}/{w['doc']}"
    assert_error(api.as_tenant(t, "POST", f"{base}/publish", {"note": f"Note {SECRET_WORD}"}), 409, "CONFLICT")
    assert_error(api.as_tenant(t, "PUT", f"{base}/audience", {"mode": "selected", "roles": [f"<{SECRET_WORD}>"]}), 422, "VALIDATION_FAILED")
    assert_error(api.as_tenant(t, "POST", f"{base}/publish", {"note": 5, "x": SECRET_WORD}), 422, "VALIDATION_FAILED")
    refused = [x for x in audit_rows(api, t) if x["result"] == "refused"]
    assert len(refused) >= 3 and SECRET_WORD not in json.dumps(refused)
    assert not [x for x in audit_rows(api, t) if x["action"] == "publication.published"]


@pytest.mark.parametrize("op", OPS, ids=ids(OPS))
def test_TC_PUB01_009_S04_a_refusal_has_the_standard_shape_and_a_request_id(api, world, op):
    e = go(api, world["tb"], op, world).json()["error"]
    assert set(e) >= {"code", "message", "request_id"} and e["request_id"]


def test_TC_PUB01_009_S04_the_audit_of_a_tenant_never_shows_the_publication_of_another(api):
    a, b = api.make_tenant()["id"], api.make_tenant()["id"]
    w = build(api, a)
    assert api.as_tenant(a, "POST", f"{REVIEWS}/{w['doc']}/publish", {}).status_code == 200
    assert not [x for x in audit_rows(api, b) if x["action"].startswith("publication.")]
    assert w["doc"] not in json.dumps(audit_rows(api, b))


def test_TC_PUB01_009_J01_a_document_is_approved_given_an_audience_scheduled_published_and_taken_off_and_nothing_reaches_another_tenant(api):
    a, b = api.make_tenant()["id"], api.make_tenant()["id"]
    w = build(api, a)
    base = f"{REVIEWS}/{w['doc']}"
    assert api.as_tenant(a, "PUT", f"{base}/audience", {"mode": "selected", "roles": ["Clinician"]}).json()["data"]["changed"] is True
    assert api.as_tenant(a, "PUT", f"{base}/schedule", {"publish_at": WHEN}).json()["data"]["publish_at"] == WHEN
    p = api.as_tenant(a, "POST", f"{base}/publish", {}).json()["data"]
    assert p["status"] == "published" and p["version"] == 1
    assert api.as_tenant(a, "GET", f"{base}/audience").json()["data"]["published"] is True
    assert api.as_tenant(a, "POST", f"{base}/unpublish", {}).json()["data"]["status"] == "unpublished"
    for op in OPS:
        assert api.as_tenant(b, op[1], op[2](w), op[3](w)).status_code == 404
    assert api.as_tenant(a, "GET", f"{base}/audience").json()["data"]["roles"] == ["Clinician"]
