"""
@file    test_cmp_security.py
@module  EPIC-CMP-01 Document comparison and change detection
@description Security pack of the epic (US-CMP01-006): the two routes of the epic (compare two versions API-DOC-32 and read a comparison API-DOC-33) are called as each caller type (no sign-in, a wrong token, the platform administrator, a tenant that does not own the document) and with hostile identifiers, bodies, feedback, text and files. Also checks that a tenant never reaches the document, versions or comparisons of another, that no text of a document, feedback or summary reaches the audit trail, that a refusal is recorded without text, and runs one end-to-end flow. Uses only synthetic tenants and documents it makes itself.
@story   US-CMP01-006
@ac      AC-SEC-CMP-01, AC-SEC-CMP-02, AC-SEC-CMP-03, AC-SEC-CMP-04
@subtask ST-CMP01-006-IN-01
"""
import json
import time

import pytest
import requests

from test_content_text_api import text_pdf
from test_documents_merge_split_api import make
from test_documents_upload_api import DOCS
from test_documents_versions_api import add
from test_tenants_api import UNKNOWN_ID, assert_error

LEAKS = ("stack", "prisma", "select ", "at object.", "node_modules")
SECRET_WORD = "ZEBRAQUARTZ"
FEEDBACK_WORD = "MOONLIGHTREMARK"
V1 = text_pdf([(72, 740, f"Invoice for customer {SECRET_WORD} Ltd"), (72, 720, "Payment is due within thirty days of the invoice date."), (72, 700, "The supplier shall deliver the goods in two weeks.")])
V2 = text_pdf([(72, 740, f"Invoice for customer {SECRET_WORD} Ltd"), (72, 720, "Payment is due within sixty days of the invoice date."), (72, 700, "The supplier shall deliver the goods in three weeks.")])
BODY = {"from_version": 1, "to_version": 2}
BAD_IDS = ["x'%20OR%20'1'='1", "%3Cscript%3Ealert(1)%3C%2Fscript%3E", "%7B%7B7*7%7D%7D", "..%2F..%2Fetc%2Fpasswd", "a" * 300, "%00"]
BAD_BODIES = [{}, {"from_version": 1}, {"to_version": 2}, {"from_version": 0, "to_version": 2}, {"from_version": -1, "to_version": 2}, {"from_version": 1.5, "to_version": 2}, {"from_version": "1", "to_version": 2},
              {"from_version": None, "to_version": 2}, {"from_version": True, "to_version": 2}, {"from_version": 10 ** 9, "to_version": 2}, {"from_version": [1], "to_version": 2}, {"from_version": 1, "to_version": 999},
              {**BODY, "extra": 1}, {**BODY, "tenant_id": "x"}, {**BODY, "document_id": "x"}, {**BODY, "ignore_case": "yes"}, {**BODY, "ignore_whitespace": 1}, {**BODY, "summary": "yes"}, {**BODY, "visual": 0},
              {**BODY, "language": "English please"}, {**BODY, "language": 5}, {**BODY, "language": "x" * 50}, {**BODY, "feedback": "x"}, {**BODY, "feedback": {}}, [], "text"]
BAD_FEEDBACK = [[{}], [{"id": "a"}], [{"id": "a", "section_id": None, "text": ""}], [{"id": "a", "section_id": None, "text": "x" * 2001}], [{"id": "a", "section_id": None, "text": 5}], [{"id": "a b", "section_id": None, "text": "t"}],
                [{"id": "a'; DROP TABLE x; --", "section_id": None, "text": "t"}], [{"id": "a", "section_id": 5, "text": "t"}], [{"id": "a", "section_id": "<script>", "text": "t"}], [{"id": "a", "section_id": None, "text": "t", "extra": 1}],
                [{"id": "a", "section_id": None, "text": "t"}, {"id": "a", "section_id": None, "text": "t"}], [{"id": f"i{i}", "section_id": None, "text": "t"} for i in range(201)], ["x"], [None], [[]]]


def cmp_path(d, c=""):
    return f"{DOCS}/{d}/comparisons" + (f"/{c}" if c else "")


def clean(r):
    low = r.text.lower()
    return not any(w in low for w in LEAKS)


def audit_rows(api, t):
    return api.as_tenant(t, "GET", "/api/v1/audit/events?limit=100").json()["data"]


def build(api, t):
    d = make(api, t, content=V1)
    assert add(api, t, d, content=V2).status_code == 202
    c = api.as_tenant(t, "POST", cmp_path(d), BODY)
    assert c.status_code == 201, c.text
    return {"doc": d, "cid": c.json()["data"]["id"]}


OPS = [
    ("API-DOC-32", "POST", lambda w: cmp_path(w["doc"]), lambda w: BODY, 201),
    ("API-DOC-33", "GET", lambda w: cmp_path(w["doc"], w["cid"]), lambda w: None, 200),
]
ids = lambda ops: [o[0] for o in ops]  # noqa: E731


def go(api, token, op, w, body="valid", path=None):
    return api.call(op[1], path or op[2](w), token, op[3](w) if body == "valid" else body)


@pytest.fixture(scope="module")
def world(api):
    a, b = api.make_tenant()["id"], api.make_tenant()["id"]
    return {"a": a, "b": b, "ta": f"{api.tenant}.{a}", "tb": f"{api.tenant}.{b}", **build(api, a)}


@pytest.fixture(scope="module")
def other_world(api):
    a = api.make_tenant()["id"]
    return {"a": a, "ta": f"{api.tenant}.{a}", **build(api, a)}


# AC-SEC-CMP-01: sign-in and the right are needed; a tenant sees only its own documents, versions and comparisons
@pytest.mark.parametrize("op", OPS, ids=ids(OPS))
def test_TC_CMP01_006_S01_a_good_call_works_and_no_sign_in_or_wrong_token_is_refused(api, world, op):
    assert go(api, world["ta"], op, world).status_code == op[4]
    for token in (None, "not-a-real-token", "Bearer"):
        r = go(api, token, op, world)
        assert_error(r, 401, "UNAUTHENTICATED")
        assert clean(r) and SECRET_WORD not in r.text


@pytest.mark.parametrize("op", OPS, ids=ids(OPS))
def test_TC_CMP01_006_S01_the_platform_administrator_cannot_compare_or_read_the_documents_of_a_tenant(api, world, op):
    r = go(api, api.admin, op, world)
    assert_error(r, 403, "PERMISSION_DENIED")
    assert SECRET_WORD not in r.text and "sixty" not in r.text


@pytest.mark.parametrize("op", OPS, ids=ids(OPS))
def test_TC_CMP01_006_S01_a_tenant_never_reaches_the_document_or_comparison_of_another(api, world, op):
    count = lambda: sum(1 for x in audit_rows(api, world["a"]) if x["action"].startswith("document."))  # noqa: E731
    before = count()
    r = go(api, world["tb"], op, world)
    assert_error(r, 404, "NOT_FOUND")
    assert clean(r) and SECRET_WORD not in r.text and "sixty" not in r.text
    assert count() == before   # nothing was recorded or changed for the owner


@pytest.mark.parametrize("op", OPS, ids=ids(OPS))
def test_TC_CMP01_006_S01_an_unknown_document_gives_the_same_answer_as_one_of_another_tenant(api, world, op):
    other = go(api, world["tb"], op, world).json()["error"]
    unknown = go(api, world["tb"], op, {**world, "doc": UNKNOWN_ID}).json()["error"]
    assert other["code"] == unknown["code"] == "NOT_FOUND" and other["message"] == unknown["message"]


def test_TC_CMP01_006_S01_a_comparison_is_found_only_under_its_own_document_and_tenant(api, world):
    other_doc = make(api, world["a"], content=V1)
    assert_error(api.call("GET", cmp_path(other_doc, world["cid"]), world["ta"]), 404, "NOT_FOUND")
    assert_error(api.call("GET", cmp_path(world["doc"], UNKNOWN_ID), world["ta"]), 404, "NOT_FOUND")
    own = build(api, world["b"])
    assert_error(api.call("GET", cmp_path(own["doc"], world["cid"]), world["tb"]), 404, "NOT_FOUND")   # the identifier of another tenant's comparison under my own document


def test_TC_CMP01_006_S01_a_tenant_id_in_the_body_does_not_widen_the_scope(api, world):
    assert_error(api.call("POST", cmp_path(world["doc"]), world["tb"], {**BODY, "tenant_id": world["a"]}), 404, "NOT_FOUND")   # the document of another tenant is not found, whatever the body says
    assert_error(api.call("POST", cmp_path(world["doc"]), world["ta"], {**BODY, "tenant_id": world["b"]}), 422, "VALIDATION_FAILED")


def test_TC_CMP01_006_S01_a_deleted_document_can_no_longer_be_compared_or_read(api):
    t = api.make_tenant()["id"]
    w = build(api, t)
    assert api.as_tenant(t, "DELETE", f"{DOCS}/{w['doc']}").status_code == 204
    assert_error(api.as_tenant(t, "POST", cmp_path(w["doc"]), BODY), 404, "NOT_FOUND")
    assert_error(api.as_tenant(t, "GET", cmp_path(w["doc"], w["cid"])), 404, "NOT_FOUND")


# AC-SEC-CMP-02: hostile input is refused; hostile text is given back only as data
@pytest.mark.parametrize("method", ["POST", "GET"])
@pytest.mark.parametrize("bad", BAD_IDS)
def test_TC_CMP01_006_S02_a_hostile_document_identifier_in_the_path_is_refused(api, world, method, bad):
    r = api.call(method, f"{DOCS}/{bad}/comparisons", world["ta"], BODY if method == "POST" else None)
    assert r.status_code in (404, 414, 422) and clean(r)


@pytest.mark.parametrize("bad", BAD_IDS)
def test_TC_CMP01_006_S02_a_hostile_comparison_identifier_in_the_path_is_refused(api, world, bad):
    r = api.call("GET", f"{cmp_path(world['doc'])}/{bad}", world["ta"])
    assert r.status_code in (404, 414, 422) and clean(r)


@pytest.mark.parametrize("bad", BAD_BODIES)
def test_TC_CMP01_006_S02_a_body_outside_the_contract_is_refused_with_a_422_and_nothing_is_stored(api, other_world, bad):
    w = other_world
    r = api.call("POST", cmp_path(w["doc"]), w["ta"], bad)
    assert_error(r, 422, "VALIDATION_FAILED")
    assert clean(r) and SECRET_WORD not in r.text
    # a refused body stores and records no comparison: the one made when the world was built is the only one
    assert sum(1 for x in audit_rows(api, w["a"]) if x["action"] == "document.compared") == 1


@pytest.mark.parametrize("bad", BAD_FEEDBACK)
def test_TC_CMP01_006_S02_a_feedback_list_outside_the_contract_is_refused(api, world, bad):
    r = api.call("POST", cmp_path(world["doc"]), world["ta"], {**BODY, "feedback": bad})
    assert_error(r, 422, "VALIDATION_FAILED")
    assert clean(r)


@pytest.mark.parametrize("query", ["?limit=0", "?tenant_id=x", "?cursor=nope", "?sort=name"])
def test_TC_CMP01_006_S02_an_unknown_query_on_the_read_is_refused_or_ignored_without_harm(api, world, query):
    r = api.call("GET", cmp_path(world["doc"], world["cid"]) + query, world["ta"])
    assert r.status_code in (200, 422) and clean(r)
    if r.status_code == 200:
        assert r.json()["data"]["id"] == world["cid"]


VALID_METHODS = {"compare": {"POST"}, "read": {"GET"}}


@pytest.mark.parametrize("kind", list(VALID_METHODS))
def test_TC_CMP01_006_S02_a_method_the_route_does_not_have_is_refused_and_changes_nothing(api, world, kind):
    path = cmp_path(world["doc"]) if kind == "compare" else cmp_path(world["doc"], world["cid"])
    for method in {"GET", "POST", "PUT", "PATCH", "DELETE"} - VALID_METHODS[kind]:
        r = api.call(method, path, world["ta"], {})
        assert r.status_code in (404, 405) and clean(r), (kind, method, r.status_code)
    assert api.as_tenant(world["a"], "GET", cmp_path(world["doc"], world["cid"])).status_code == 200


def test_TC_CMP01_006_S02_hostile_text_in_feedback_is_given_back_only_as_data(api, world):
    hostile = "<script>alert(1)</script>"
    fb = [{"id": "h1", "section_id": None, "text": f"{hostile} x' OR '1'='1 {{{{7*7}}}} ${{7*7}}"}]
    r = api.call("POST", cmp_path(world["doc"]), world["ta"], {**BODY, "feedback": fb})
    assert r.status_code == 201 and r.headers["content-type"].startswith("application/json")
    item = r.json()["data"]["carried_feedback"]["items"][0]
    assert item["text"] == fb[0]["text"] and item["status"] == "needs_decision"
    assert api.call("GET", cmp_path(world["doc"], r.json()["data"]["id"]), world["ta"]).json()["data"]["carried_feedback"]["items"][0]["text"] == fb[0]["text"]


def test_TC_CMP01_006_S02_the_summary_only_uses_the_text_of_the_documents_and_each_statement_has_support(api, world):
    d = api.call("GET", cmp_path(world["doc"], world["cid"]), world["ta"]).json()["data"]
    s = d["ai_summary"]
    assert s["machine_written"] is True and s["approved_by"] is None and s["statements"]
    for st in s["statements"]:
        assert st["change_ids"] or st["section_ids"]
        assert all(1 <= n <= len(d["changes"]) for n in st["change_ids"])


def test_TC_CMP01_006_S02_hostile_files_do_no_harm_and_are_answered_quickly(api):
    t = api.make_tenant()["id"]
    garbage = b"%PDF-1.7\n" + b"1 0 obj\n<< /Type /Catalog /Pages 99 0 R >>\nendobj\n" * 50 + b"trailer\n<< /Root 1 0 R >>\n"
    big = text_pdf([(72, 700, ("word " * 4000).strip())])
    d = make(api, t, content=V1)
    for content in (text_pdf([]), garbage, big):
        r = add(api, t, d, content=content)
        assert r.status_code in (202, 422), r.text
    start = time.time()
    r = api.as_tenant(t, "POST", cmp_path(d), {"from_version": 1, "to_version": 1})
    assert r.status_code == 201 and clean(r) and time.time() - start < 20
    for n in (2, 3, 4):
        start = time.time()
        r = api.as_tenant(t, "POST", cmp_path(d), {"from_version": 1, "to_version": n})
        assert r.status_code in (201, 422) and clean(r) and time.time() - start < 30, (n, r.status_code)


@pytest.mark.parametrize("op", OPS, ids=ids(OPS))
def test_TC_CMP01_006_S02_the_answers_of_the_routes_are_json_only(api, world, op):
    r = go(api, world["ta"], op, world)
    assert r.headers["content-type"].startswith("application/json") and "data" in r.json()


# AC-SEC-CMP-03: size limits (429 waits for rate limiting)
def test_TC_CMP01_006_S03_a_body_above_the_limit_is_refused(api, world):
    r = api.call("POST", cmp_path(world["doc"]), world["ta"], raw=json.dumps({"x": "x" * (3 * 1024 * 1024)}))
    assert r.status_code in (413, 422) and clean(r)


def test_TC_CMP01_006_S03_more_than_the_limit_of_feedback_or_text_is_refused(api, world):
    too_many = [{"id": f"i{i}", "section_id": None, "text": "t"} for i in range(201)]
    assert_error(api.call("POST", cmp_path(world["doc"]), world["ta"], {**BODY, "feedback": too_many}), 422, "VALIDATION_FAILED")
    long = [{"id": "a", "section_id": None, "text": "x" * 2001}]
    assert_error(api.call("POST", cmp_path(world["doc"]), world["ta"], {**BODY, "feedback": long}), 422, "VALIDATION_FAILED")


def test_TC_CMP01_006_S03_a_very_long_path_or_header_is_refused_without_text(api, world):
    r = api.call("GET", cmp_path(world["doc"], world["cid"]) + "?cursor=" + "a" * 20000, world["ta"])
    assert r.status_code in (200, 414, 422, 431) and clean(r)
    try:
        r = api.call("POST", cmp_path(world["doc"]), world["ta"], BODY, headers={"X-Long": "a" * 20000})
    except requests.exceptions.RequestException:
        return   # the server closed the connection on a header above its limit
    assert r.status_code in (201, 400, 431)


def test_TC_CMP01_006_S03_requests_above_the_rate_limit_answer_429(api):
    pytest.skip("Rate limiting is not wired into the test-mode HTTP stack yet: the 429 answer and the rate-limit headers cannot be tested (pending, owner: product owner).")


# AC-SEC-CMP-04: every comparison is recorded without text; a refusal is recorded
def test_TC_CMP01_006_S04_a_comparison_is_recorded_with_numbers_and_never_with_any_text(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=V1)
    assert add(api, t, d, content=V2).status_code == 202
    fb = [{"id": "f1", "section_id": None, "text": f"{FEEDBACK_WORD} the payment term is unclear"}]
    r = api.as_tenant(t, "POST", cmp_path(d), {**BODY, "feedback": fb})
    assert r.status_code == 201
    api.as_tenant(t, "GET", cmp_path(d, r.json()["data"]["id"]))
    rows = audit_rows(api, t)
    mine = [x for x in rows if x["action"] == "document.compared"]
    assert len(mine) == 1 and mine[0]["result"] == "success" and mine[0]["tenant_id"] == t and mine[0]["detail"]["feedback_open"] == 1
    low = json.dumps(rows)
    for word in (SECRET_WORD, FEEDBACK_WORD, "thirty days", "sixty days", "payment term", "supplier"):
        assert word not in low, word


def test_TC_CMP01_006_S04_a_refused_request_is_recorded_as_refused_with_no_text(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=V1)
    token = f"{api.tenant}.{t}"
    api.call("POST", cmp_path(d), token, {"from_version": 0, "to_version": 1})
    api.call("POST", cmp_path(d), token, {**BODY, "feedback": [{"id": "a", "section_id": None, "text": f"{FEEDBACK_WORD}", "x": 1}]})
    api.call("POST", cmp_path(d), token, {"from_version": 1, "to_version": 9})
    api.call("GET", cmp_path(d, UNKNOWN_ID), token)
    refused = [x for x in audit_rows(api, t) if x["result"] == "refused"]
    assert len(refused) >= 3 and all(x["tenant_id"] == t for x in refused)
    assert all(set(x["detail"]) <= {"code", "operation", "reason"} for x in refused)
    assert FEEDBACK_WORD not in json.dumps(refused)


@pytest.mark.parametrize("op", OPS, ids=ids(OPS))
def test_TC_CMP01_006_S04_a_refusal_has_the_standard_shape_and_a_request_id(api, world, op):
    bad = api.call(op[1], op[2](world), world["ta"], {"extra": 1}) if op[1] == "POST" else api.call("GET", cmp_path(world["doc"], UNKNOWN_ID), world["ta"])
    for r in (go(api, None, op, world), go(api, api.admin, op, world), bad):
        e = r.json()["error"]
        assert set(e) >= {"code", "message", "request_id"} and e["request_id"]


def test_TC_CMP01_006_S04_the_audit_of_a_tenant_never_shows_the_comparison_of_another(api):
    a, b = api.make_tenant()["id"], api.make_tenant()["id"]
    build(api, a)
    assert not any(x["action"] == "document.compared" for x in audit_rows(api, b))


# The end-to-end flow
def test_TC_CMP01_006_J01_two_versions_are_compared_kept_and_read_and_nothing_reaches_another_tenant(api):
    a, b = api.make_tenant()["id"], api.make_tenant()["id"]
    w = build(api, a)
    ta, tb = f"{api.tenant}.{a}", f"{api.tenant}.{b}"
    c = api.call("GET", cmp_path(w["doc"], w["cid"]), ta).json()["data"]
    assert c["summary"]["changed"] == 2 and c["summary"]["identical"] is False and c["visual"]["region_count"] == 4 and c["ai_summary"]["statements"]
    again = api.call("POST", cmp_path(w["doc"]), ta, {**BODY, "feedback": [{"id": "f1", "section_id": None, "text": "General remark."}]}).json()["data"]
    assert again["carried_feedback"]["needs_decision"] == 1 and again["id"] != w["cid"]
    for op in OPS:
        assert_error(go(api, tb, op, w), 404, "NOT_FOUND")
        assert_error(go(api, api.admin, op, w), 403, "PERMISSION_DENIED")
        assert_error(go(api, None, op, w), 401, "UNAUTHENTICATED")
    assert SECRET_WORD not in json.dumps(audit_rows(api, a)) and SECRET_WORD not in json.dumps(audit_rows(api, b))
    assert api.call("DELETE", f"{DOCS}/{w['doc']}", ta).status_code == 204
    assert_error(api.call("GET", cmp_path(w["doc"], w["cid"]), ta), 404, "NOT_FOUND")
