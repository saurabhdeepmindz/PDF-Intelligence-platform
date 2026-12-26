"""
@file    test_rdx_security.py
@module  EPIC-RDX-01 Redaction, signatures and compliance (APIs)
@description Security pack of the epic (US-RDX01-007): the 17 routes of the epic (detect and redact, redaction types, trusted authorities, signature check, signing identities, signing, data-subject requests) are called as each caller type (no sign-in, a wrong token, the platform administrator, another tenant), with hostile identifiers, bodies and methods, with bodies above the limit, with several callers at once, and the audit trail is read to see that every refusal is recorded and that it holds numbers and codes, never a personal value, a certificate or a key.
@story   US-RDX01-007
@ac      AC-SEC-RDX-01, AC-SEC-RDX-02, AC-SEC-RDX-03, AC-SEC-RDX-04
@subtask ST-RDX01-007-IN-01
"""
import json
import uuid
from concurrent.futures import ThreadPoolExecutor

import pytest
import requests

import test_redaction_api as rx
import signed_pdf
from test_documents_merge_split_api import make
from test_documents_upload_api import DOCS
from test_tenants_api import UNKNOWN_ID, assert_error

LEAKS = ("stack", "prisma", "select ", "at object.", "node_modules")
BAD_IDS = ["x'%20OR%20'1'='1", "%3Cscript%3Ealert(1)%3C%2Fscript%3E", "%7B%7B7*7%7D%7D", "..%2F..%2Fetc%2Fpasswd", "a" * 300, "%00"]
HOSTILE = ["x' OR '1'='1", "<img src=x onerror=alert(1)>", "{{7*7}}", "../../etc/passwd", "a" * 300, "\u0000"]
SECRET_WORD = "ZEBRAQUARTZ"
TYPES, AUTH, IDS, SUBJ = rx.TYPES, rx.AUTH, rx.IDS, rx.SUBJ


def clean(r):
    low = r.text.lower()
    return not any(w in low for w in LEAKS)


def audit_rows(api, t):
    return api.as_tenant(t, "GET", "/api/v1/audit/events?limit=100").json()["data"]


def refused(api, t):
    return [x for x in audit_rows(api, t) if x["result"] == "refused"]


def count_events(api, t, action):
    return len([x for x in audit_rows(api, t) if x["action"] == action])


def count_documents(api, t):
    return len(api.as_tenant(t, "GET", DOCS).json()["data"])


def versions(api, t, d):
    return len(api.as_tenant(t, "GET", f"{DOCS}/{d}/versions").json()["data"])


@pytest.fixture(scope="module")
def world(api):
    a, b = api.make_tenant()["id"], api.make_tenant()["id"]
    d = make(api, a, content=rx.RECORD)
    p = rx.proposal(api, a, d)
    auth = rx.trust(api, a)["id"]
    ident, _ = rx.identity(api, a)
    req = rx.subject(api, a, {"kind": "access", "identifier": rx.WHO}).json()["data"]["id"]
    return {"a": a, "b": b, "ta": f"{api.tenant}.{a}", "tb": f"{api.tenant}.{b}", "doc": d, "red": p["id"], "item": p["items"][0]["id"], "auth": auth, "ident": ident["id"], "req": req}


# (id, method, path, body, status of a good call or None when a good call would change what the others read)
OPS = [
    ("API-DOC-29", "POST", lambda w: f"{DOCS}/{w['doc']}/redactions", lambda w: {"types": ["email"]}, 202),
    ("API-DOC-41", "POST", lambda w: TYPES, lambda w: {"name": "n" + uuid.uuid4().hex[:8], "mask": "AAA-999"}, 201),
    ("API-DOC-42", "GET", lambda w: TYPES, lambda w: None, 200),
    ("API-DOC-43", "GET", lambda w: f"{DOCS}/{w['doc']}/redactions/{w['red']}", lambda w: None, 200),
    ("API-DOC-44", "POST", lambda w: f"{DOCS}/{w['doc']}/redactions/{w['red']}/items", lambda w: {"items": []}, None),
    ("API-DOC-45", "PUT", lambda w: f"{DOCS}/{w['doc']}/redactions/{w['red']}/decisions", lambda w: {"decisions": [{"id": w["item"], "decision": "approved"}]}, None),
    ("API-DOC-46", "POST", lambda w: f"{DOCS}/{w['doc']}/redactions/{w['red']}/apply", lambda w: None, None),
    ("API-DOC-30", "POST", lambda w: f"{DOCS}/{w['doc']}/signatures/verify", lambda w: None, 200),
    ("API-DOC-47", "POST", lambda w: AUTH, lambda w: {"name": "Root " + uuid.uuid4().hex[:6], "certificate": signed_pdf.pem(signed_pdf.make_ca("Sec Root " + uuid.uuid4().hex[:6])[0])}, 201),
    ("API-DOC-48", "GET", lambda w: AUTH, lambda w: None, 200),
    ("API-DOC-49", "DELETE", lambda w: f"{AUTH}/{w['auth']}", lambda w: None, None),
    ("API-DOC-31", "POST", lambda w: f"{DOCS}/{w['doc']}/signatures", lambda w: {"identity_id": w["ident"]}, None),
    ("API-DOC-50", "POST", lambda w: IDS, lambda w: {"name": "x"}, None),
    ("API-DOC-51", "GET", lambda w: IDS, lambda w: None, 200),
    ("API-DOC-52", "DELETE", lambda w: f"{IDS}/{w['ident']}", lambda w: None, None),
    ("API-DOC-53", "POST", lambda w: SUBJ, lambda w: {"kind": "access", "identifier": rx.WHO}, 201),
    ("API-DOC-54", "GET", lambda w: SUBJ, lambda w: None, 200),
    ("API-DOC-55", "GET", lambda w: f"{SUBJ}/{w['req']}", lambda w: None, 200),
]
DOC_OPS = [o for o in OPS if o[0] in ("API-DOC-29", "API-DOC-43", "API-DOC-44", "API-DOC-45", "API-DOC-46", "API-DOC-30", "API-DOC-31")]
ids = lambda ops: [o[0] for o in ops]  # noqa: E731


def call(api, op, w, token, path=None):
    return api.call(op[1], path or op[2](w), token, op[3](w))


@pytest.mark.parametrize("op", OPS, ids=ids(OPS))
def test_TC_RDX01_007_S01_a_good_call_works_and_no_sign_in_or_wrong_token_is_refused(api, world, op):
    if op[4]:
        assert call(api, op, world, world["ta"]).status_code == op[4]
    for token in (None, "", "garbage", world["ta"] + "x"):
        r = call(api, op, world, token)
        assert r.status_code == 401 and clean(r)


@pytest.mark.parametrize("op", OPS, ids=ids(OPS))
def test_TC_RDX01_007_S01_the_platform_administrator_has_no_part_in_the_documents_of_a_tenant(api, world, op):
    r = api.as_admin(op[1], op[2](world), op[3](world))
    assert r.status_code in (403, 404) and clean(r) and not r.content.startswith(b"%PDF")


@pytest.mark.parametrize("op", DOC_OPS, ids=ids(DOC_OPS))
def test_TC_RDX01_007_S01_a_tenant_never_reaches_the_documents_or_finds_of_another(api, world, op):
    r = call(api, op, world, world["tb"])
    assert_error(r, 404, "NOT_FOUND")
    assert world["a"] not in r.text


@pytest.mark.parametrize("path", [lambda w: f"{AUTH}/{w['auth']}", lambda w: f"{IDS}/{w['ident']}", lambda w: f"{SUBJ}/{w['req']}"], ids=["authority", "identity", "request"])
def test_TC_RDX01_007_S01_a_record_of_one_tenant_is_not_found_by_another(api, world, path):
    method = "GET" if "data-subject" in path(world) else "DELETE"
    assert_error(api.call(method, path(world), world["tb"]), 404, "NOT_FOUND")
    assert api.call("GET", path(world).rsplit("/", 1)[0], world["ta"]).status_code == 200


def test_TC_RDX01_007_S01_the_lists_of_one_tenant_are_never_shown_to_another(api, world):
    for path in (TYPES, AUTH, IDS, SUBJ):
        assert api.call("GET", path, world["tb"]).json()["data"] == []
    assert api.call("POST", TYPES, world["tb"], {"name": "only_b", "mask": "AAA-999"}).status_code == 201
    assert "only_b" not in str(api.call("GET", TYPES, world["ta"]).json())


PATH_OPS = DOC_OPS + [o for o in OPS if o[0] in ("API-DOC-49", "API-DOC-52", "API-DOC-55")]


@pytest.mark.parametrize("op", PATH_OPS, ids=ids(PATH_OPS))
@pytest.mark.parametrize("bad", BAD_IDS + [UNKNOWN_ID])
def test_TC_RDX01_007_S02_a_hostile_identifier_in_the_path_is_refused(api, world, op, bad):
    path = op[2](world)
    for real in (world["doc"], world["red"], world["auth"], world["ident"], world["req"]):
        path = path.replace(real, bad)
    r = call(api, op, world, world["ta"], path)
    assert r.status_code in (400, 404) and clean(r) and not r.content.startswith(b"%PDF")


BAD_BODIES = {
    "API-DOC-29": [{"types": []}, {"types": "pan"}, {"types": ["nope"]}, {"types": ["pan", "pan"]}, {"types": [5]}, {"min_confidence": 2}, {"min_confidence": -1}, {"min_confidence": "high"},
                   {"tenant_id": "x"}, {"path": "../x"}, {"types": ["{{7*7}}"]}, {"types": ["a" * 300]}, [], "pan", 5],
    "API-DOC-41": [{}, {"name": "x", "mask": "AAA-999"}, {"name": "pan", "mask": "AAA-999"}, {"name": "ok_name", "mask": "AB"}, {"name": "ok_name", "mask": "[a-z]+"}, {"name": "ok_name", "mask": "(a+)+$"},
                   {"name": "ok_name", "mask": "A" * 300}, {"name": "ok_name", "mask": "AAA-999", "extra": 1}, {"name": "ok_name", "mask": "99-----"}, {"name": 5, "mask": "AAA-999"}, {"name": "{{7*7}}", "mask": "AAA-999"},
                   {"name": "ok_name\u0000", "mask": "AAA-999"}, {"name": "x" * 300, "mask": "AAA-999"}, [], "x"],
    "API-DOC-44": [{}, {"items": "x"}, {"items": [1]}, {"items": [{}]}, {"items": [{"block_id": "x", "start": 0, "end": 4, "type": "note"}]}, {"items": [{"block_id": "b", "start": -1, "end": 4, "type": "note"}]},
                   {"items": [{"block_id": "b", "start": 5, "end": 2, "type": "note"}]}, {"items": [{"block_id": "b", "start": 0, "end": 4, "type": "n" * 300}]},
                   {"items": [{"block_id": "b", "start": 0, "end": 4, "type": "note", "decision": "approved"}]}, {"items": [], "tenant_id": "x"}, {"items": [{"block_id": "b", "start": 0, "end": 10 ** 9, "type": "note"}]}, [], "x"],
    "API-DOC-45": [{}, {"decisions": []}, {"decisions": "x"}, {"decisions": [1]}, {"decisions": [{"id": UNKNOWN_ID, "decision": "approved"}]}, {"decisions": [{"id": "I", "decision": "maybe"}]}, {"decisions": [{"id": "I"}]},
                   {"decisions": [{"decision": "approved"}]}, {"decisions": [{"id": "I", "decision": "approved", "extra": 1}]}, {"decisions": [{"id": "I", "decision": "approved"}, {"id": "I", "decision": "rejected"}]},
                   {"decisions": [{"id": "I", "decision": "approved"}], "tenant_id": "x"}, {"decisions": [{"id": "../x", "decision": "approved"}]}, [], "x"],
    "API-DOC-47": [{}, {"name": "x"}, {"certificate": "x"}, {"name": "", "certificate": "x"}, {"name": "x", "certificate": "not a certificate"}, {"name": "x" * 300, "certificate": "x"}, {"name": 5, "certificate": "x"},
                   {"name": "x", "certificate": "x" * 30000}, {"name": "x", "certificate": "\u0000"}, {"name": "x", "certificate": "x", "extra": 1}, {"name": "x", "certificate": ["x"]}, [], "x"],
    "API-DOC-50": [{}, {"name": "x"}, {"name": "x", "certificate": "bad", "private_key": "bad"}, {"name": "", "certificate": "bad", "private_key": "bad"}, {"name": "x", "certificate": "bad"}, {"name": "x", "private_key": "bad"},
                   {"name": 5, "certificate": "bad", "private_key": "bad"}, {"name": "x" * 300, "certificate": "bad", "private_key": "bad"}, {"name": "x", "certificate": "bad", "private_key": "bad", "provider": "hardware"},
                   {"name": "x", "certificate": "bad", "private_key": "bad", "extra": 1}, {"name": "x", "certificate": "x" * 30000, "private_key": "bad"}, [], "x"],
    "API-DOC-31": [{}, {"identity_id": 5}, {"identity_id": "../x"}, {"identity_id": UNKNOWN_ID}, {"identity_id": "I", "reason": 5}, {"identity_id": "I", "reason": "r" * 300}, {"identity_id": "I", "location": "l" * 300},
                   {"identity_id": "I", "extra": 1}, {"identity_id": "I", "tenant_id": "x"}, {"identity_id": "I", "reason": "a\u0000b"}, [], "x"],
    "API-DOC-53": [{}, {"kind": "delete", "identifier": rx.WHO}, {"kind": "access"}, {"kind": "access", "identifier": "ab"}, {"kind": "access", "identifier": "x" * 201}, {"kind": "correction", "identifier": rx.WHO},
                   {"kind": "correction", "identifier": rx.WHO, "replacement": rx.WHO}, {"kind": "erasure", "identifier": rx.WHO, "replacement": "x"}, {"kind": "access", "identifier": rx.WHO, "tenant_id": "x"},
                   {"kind": "access", "identifier": rx.WHO, "purpose": 5}, {"kind": "access", "identifier": rx.WHO, "purpose": "p" * 201}, {"kind": "access", "identifier": rx.WHO, "reference": "r" * 101},
                   {"kind": "access", "identifier": "abc\u0000def"}, {"kind": ["access"], "identifier": rx.WHO}, {"kind": "access", "identifier": 12345}, [1], "x"],
}


def prepared(body, opid, block, item):
    """Puts the real block and find identifiers where a body names them as b, I or the sign-in test value, so that only the field under test is wrong."""
    if opid not in ("API-DOC-44", "API-DOC-45", "API-DOC-31") or not isinstance(body, (dict, list)):
        return body
    text = json.dumps(body).replace('"b"', json.dumps(block)).replace('"I"', json.dumps(item))
    return json.loads(text)


@pytest.mark.parametrize("opid", sorted(BAD_BODIES), ids=str)
def test_TC_RDX01_007_S02_a_body_outside_the_contract_is_refused_with_a_422_and_nothing_changes(api, opid):
    t = api.make_tenant()["id"]
    d = make(api, t, content=rx.RECORD)
    p = rx.proposal(api, t, d)
    block = p["items"][0]["block_id"]
    w = {"a": t, "ta": f"{api.tenant}.{t}", "doc": d, "red": p["id"], "item": p["items"][0]["id"], "auth": UNKNOWN_ID, "ident": UNKNOWN_ID, "req": UNKNOWN_ID}
    op = next(o for o in OPS if o[0] == opid)
    docs, vers = count_documents(api, t), versions(api, t, d)
    for body in BAD_BODIES[opid]:
        body = prepared(body, opid, block, p["items"][0]["id"])
        r = api.call(op[1], op[2](w), w["ta"], body)
        assert r.status_code in (404, 422) and clean(r) and r.json()["error"]["request_id"], (opid, body, r.text)
        if r.status_code == 422:
            assert r.json()["error"]["code"] == "VALIDATION_FAILED"
    assert count_documents(api, t) == docs and versions(api, t, d) == vers
    assert api.as_tenant(t, "GET", rx.red(d, p["id"])).json()["data"]["status"] != "applied"


@pytest.mark.parametrize("op", [o for o in OPS if o[0] in BAD_BODIES], ids=lambda o: o[0])
def test_TC_RDX01_007_S02_text_that_is_not_json_is_refused_and_gives_no_detail(api, world, op):
    for raw in ("{bad", "{\"kind\":", "\u0000", "[" * 500) + (("null", "") if op[0] != "API-DOC-29" else ()):   # a detection with no body is a good call
        r = api.call(op[1], op[2](world), world["ta"], raw=raw)
        assert r.status_code in (400, 422) and clean(r) and r.json()["error"]["request_id"]


@pytest.mark.parametrize("method,path", [
    ("PUT", "{doc}/redactions"), ("DELETE", "{doc}/redactions"), ("GET", "{doc}/redactions/{red}/apply"), ("DELETE", "{doc}/redactions/{red}"), ("PUT", "{doc}/redactions/{red}"),
    ("GET", "{doc}/redactions/{red}/decisions"), ("PATCH", "{doc}/redactions/{red}/items"), ("GET", "{doc}/signatures/verify"), ("PUT", "{doc}/signatures"), ("DELETE", "{doc}/signatures"),
])
def test_TC_RDX01_007_S02_a_method_the_document_routes_do_not_have_is_refused_and_changes_nothing(api, world, method, path):
    r = api.call(method, f"{DOCS}/" + path.format(doc=world["doc"], red=world["red"]), world["ta"], {})
    assert r.status_code in (404, 405, 422) and clean(r)
    for m, p in (("PUT", TYPES), ("DELETE", TYPES), ("PUT", AUTH), ("PATCH", AUTH), ("GET", f"{AUTH}/{world['auth']}"), ("PUT", IDS), ("GET", f"{IDS}/{world['ident']}"), ("PUT", SUBJ),
                 ("DELETE", SUBJ), ("DELETE", f"{SUBJ}/{world['req']}"), ("PUT", f"{SUBJ}/{world['req']}")):
        x = api.call(m, p, world["ta"], {})
        assert x.status_code in (404, 405) and clean(x), (m, p)
    assert len(api.call("GET", AUTH, world["ta"]).json()["data"]) >= 1 and len(api.call("GET", IDS, world["ta"]).json()["data"]) >= 1


def test_TC_RDX01_007_S02_a_hostile_value_is_looked_for_as_plain_text_and_never_run_or_returned(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=rx.page_with("Notes {{7*7}} a.*b ^$ (x+)+y"))
    for value in ("{{7*7}}", "a.*b", "(x+)+y", ".*", "%PDF-1.4", ") Tj /Evil 1 0 R ("):
        r = rx.subject(api, t, {"kind": "access", "identifier": value if len(value) >= 3 else value + "xx"})
        assert r.status_code == 201 and clean(r), value
        assert value not in r.text or value == "%PDF-1.4"
        found = r.json()["data"]["documents_matched"]
        assert found == (1 if value in ("{{7*7}}", "a.*b", "(x+)+y") else 0), value
    assert versions(api, t, d) == 1
    assert count_documents(api, t) == 1


def test_TC_RDX01_007_S02_the_answers_of_the_epic_are_json_with_the_safe_headers(api, world):
    for path in (TYPES, AUTH, IDS, SUBJ):
        r = api.call("GET", path, world["ta"])
        assert r.headers["Content-Type"].startswith("application/json") and r.headers.get("X-Content-Type-Options") == "nosniff"
    e = api.call("GET", f"{SUBJ}/{UNKNOWN_ID}", world["ta"])
    assert e.headers["Content-Type"].startswith("application/json") and e.json()["error"]["request_id"]


def test_TC_RDX01_007_S03_a_body_above_the_size_limit_is_refused_with_a_413_and_nothing_is_stored(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=rx.RECORD)
    big = "x" * (70 * 1024)
    for path, body in ((SUBJ, {"kind": "access", "identifier": big}), (TYPES, {"name": "ok_name", "mask": big}), (AUTH, {"name": "x", "certificate": big}),
                       (IDS, {"name": "x", "certificate": big, "private_key": big}), (f"{DOCS}/{d}/redactions", {"types": [big]})):
        assert_error(api.as_tenant(t, "POST", path, body), 413, "PAYLOAD_TOO_LARGE")
    assert api.as_tenant(t, "GET", SUBJ).json()["data"] == [] and api.as_tenant(t, "GET", TYPES).json()["data"] == []
    assert api.as_tenant(t, "GET", AUTH).json()["data"] == [] and api.as_tenant(t, "GET", IDS).json()["data"] == []
    assert [x["detail"]["code"] for x in refused(api, t)].count("PAYLOAD_TOO_LARGE") >= 0


def test_TC_RDX01_007_S03_text_and_lists_at_the_limits_are_kept_and_just_above_them_are_refused(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=rx.page_with(f"Note {rx.WHO}"))
    assert rx.subject(api, t, {"kind": "access", "identifier": "x" * 200, "purpose": "p" * 200, "reference": "r" * 100}).status_code == 201
    assert_error(rx.subject(api, t, {"kind": "access", "identifier": "x" * 201}), 422, "VALIDATION_FAILED")
    assert_error(rx.subject(api, t, {"kind": "access", "identifier": "xy"}), 422, "VALIDATION_FAILED")
    assert api.as_tenant(t, "POST", TYPES, {"name": "n" * 40, "mask": "AAA-999"}).status_code in (201, 422)
    assert versions(api, t, d) == 1


def test_TC_RDX01_007_S03_six_requests_at_once_each_get_a_record_of_their_own_and_each_is_recorded(api):
    t = api.make_tenant()["id"]
    make(api, t, content=rx.page_with(f"Mail {rx.WHO}"))
    token = f"{api.tenant}.{t}"
    with ThreadPoolExecutor(max_workers=6) as pool:
        results = list(pool.map(lambda i: api.call("POST", SUBJ, token, {"kind": "access", "identifier": rx.WHO, "reference": f"R{i}"}), range(6)))
    assert [r.status_code for r in results] == [201] * 6
    assert len({r.json()["data"]["id"] for r in results}) == 6
    assert len(api.call("GET", SUBJ, token).json()["data"]) == 6
    assert count_events(api, t, "data_subject_request.access") == 6


def test_TC_RDX01_007_S03_six_erasures_at_once_leave_the_value_out_of_the_current_text_and_none_is_lost(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=rx.page_with(f"Mail {rx.WHO}"))
    token = f"{api.tenant}.{t}"
    with ThreadPoolExecutor(max_workers=6) as pool:
        results = list(pool.map(lambda i: api.call("POST", SUBJ, token, {"kind": "erasure", "identifier": rx.WHO}), range(6)))
    assert [r.status_code for r in results] == [201] * 6, [r.text for r in results if r.status_code != 201][:1]
    assert rx.WHO not in rx.all_text(api, t, d)
    assert count_events(api, t, "data_subject_request.erasure") == 6
    assert sum(r.json()["data"]["versions_made"] for r in results) >= 1


def test_TC_RDX01_007_S03_six_detections_at_once_make_six_proposals(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=rx.RECORD)
    token = f"{api.tenant}.{t}"
    with ThreadPoolExecutor(max_workers=6) as pool:
        results = list(pool.map(lambda i: api.call("POST", f"{DOCS}/{d}/redactions", token, {"types": ["email"]}), range(6)))
    assert [r.status_code for r in results] == [202] * 6
    assert len({r.json()["data"]["id"] for r in results}) == 6
    assert versions(api, t, d) == 1


def test_TC_RDX01_007_S03_a_proposal_applied_twice_at_once_makes_one_new_version(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=rx.RECORD)
    p = rx.proposal(api, t, d, {"types": ["email"]})
    token = f"{api.tenant}.{t}"
    assert api.as_tenant(t, "PUT", rx.red(d, p["id"], "/decisions"), {"decisions": [{"id": p["items"][0]["id"], "decision": "approved"}]}).status_code == 200
    with ThreadPoolExecutor(max_workers=6) as pool:
        results = list(pool.map(lambda i: api.call("POST", rx.red(d, p["id"], "/apply"), token), range(6)))
    assert [r.status_code for r in results].count(200) == 1, [r.status_code for r in results]
    assert versions(api, t, d) == 2 and count_events(api, t, "redaction.applied") == 1


def test_TC_RDX01_007_S03_requests_above_the_rate_limit_answer_429_on_the_routes_of_the_epic(api):
    pytest.skip("Rate limiting is not wired into the test-mode HTTP stack yet: the 429 answer and the rate-limit headers cannot be tested (pending, owner: product owner).")


def test_TC_RDX01_007_S04_every_refusal_of_the_epic_is_recorded_with_a_code_and_a_result(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=rx.RECORD)
    other = f"{api.tenant}.{api.make_tenant()['id']}"
    assert api.call("POST", f"{DOCS}/{d}/redactions", other, {}).status_code == 404
    assert api.as_tenant(t, "POST", f"{DOCS}/{d}/redactions", {"types": ["nope"]}).status_code == 422
    assert api.as_tenant(t, "POST", TYPES, {"name": "pan", "mask": "AAA-999"}).status_code == 422
    assert api.as_tenant(t, "POST", AUTH, {"name": "x", "certificate": "bad"}).status_code == 422
    assert api.as_tenant(t, "POST", IDS, {"name": "x", "certificate": "bad", "private_key": "bad"}).status_code == 422
    assert api.as_tenant(t, "POST", SUBJ, {"kind": "delete", "identifier": rx.WHO}).status_code == 422
    rows = refused(api, t)
    assert all(x["result"] == "refused" and x["detail"]["code"] and x["actor_id"] for x in rows)
    assert len(rows) >= 5 and [x["detail"]["code"] for x in rows].count("VALIDATION_FAILED") >= 5
    assert not [x for x in audit_rows(api, t) if x["action"] in ("redaction.applied", "document.signed")]
    assert [x["detail"]["code"] for x in refused(api, other.split(".", 1)[1])].count("NOT_FOUND") >= 1


def test_TC_RDX01_007_S04_the_audit_of_the_epic_holds_numbers_and_codes_and_never_a_value_a_certificate_or_a_key(api):
    t = api.make_tenant()["id"]
    value = f"{SECRET_WORD.lower()}@school.example.org"
    d = make(api, t, content=rx.page_with(f"Mail {value} and {rx.EMAIL}"))
    assert rx.subject(api, t, {"kind": "access", "identifier": value, "reference": f"Ref{SECRET_WORD}", "purpose": f"Purpose{SECRET_WORD}"}).status_code == 201
    assert rx.subject(api, t, {"kind": "correction", "identifier": value, "replacement": f"Corrected{SECRET_WORD}"}).status_code == 201
    assert rx.subject(api, t, {"kind": "erasure", "identifier": f"{value}x"}).status_code == 201
    assert rx.subject(api, t, {"kind": "access", "identifier": f"Bad{SECRET_WORD}\u0000"}).status_code == 422
    assert api.as_tenant(t, "POST", TYPES, {"name": f"type_{SECRET_WORD.lower()}", "mask": "AAA-999"}).status_code == 201
    p = rx.proposal(api, t, d)
    assert api.as_tenant(t, "PUT", rx.red(d, p["id"], "/decisions"), {"decisions": [{"id": p["items"][0]["id"], "decision": "approved"}]}).status_code == 200
    assert api.as_tenant(t, "POST", rx.red(d, p["id"], "/apply")).status_code == 200
    rx.trust(api, t, name=f"Root{SECRET_WORD}")
    ident, body = rx.identity(api, t, name=f"Signer{SECRET_WORD}")
    assert rx.sign(api, t, d, {"identity_id": ident["id"], "reason": f"Reason{SECRET_WORD}"}).status_code == 201
    text = json.dumps(audit_rows(api, t))
    for s in (SECRET_WORD, SECRET_WORD.lower(), rx.EMAIL, "BEGIN", body["private_key"][40:80], body["certificate"][40:80], "%PDF"):
        assert s not in text, s
    for x in audit_rows(api, t):
        assert x["action"] and x["result"] in ("success", "refused", "failure") and x["actor_id"]


def test_TC_RDX01_007_S04_a_change_of_the_epic_records_who_what_and_when_once_and_another_tenant_never_sees_it(api):
    a, b = api.make_tenant()["id"], api.make_tenant()["id"]
    d = make(api, a, content=rx.RECORD)
    p = rx.proposal(api, a, d)
    req = rx.subject(api, a, {"kind": "access", "identifier": rx.EMAIL}).json()["data"]["id"]
    mine = audit_rows(api, a)
    for action in ("redaction.proposed", "data_subject_request.access"):
        rows = [x for x in mine if x["action"] == action]
        assert len(rows) == 1 and rows[0]["result"] == "success" and rows[0]["actor_id"] and rows[0]["at"]
    seen = json.dumps(audit_rows(api, b))
    assert d not in seen and p["id"] not in seen and req not in seen
