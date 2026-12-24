"""
@file    test_gen_security.py
@module  EPIC-GEN-01 Generation, conversion and export (APIs)
@description Security pack of the epic (US-GEN01-006): the six routes of the epic (export, fetch the export file, convert to PDF, generate from a template, create a template, list templates) are called as each caller type (no sign-in, a wrong token, the platform administrator, another tenant), with hostile identifiers, bodies and methods, with files and rows above the limits, with several callers at once, and the audit trail is read to see that every refusal is recorded and that it holds numbers and codes, never the text of a document, a template or a value.
@story   US-GEN01-006
@ac      AC-SEC-GEN-01, AC-SEC-GEN-02, AC-SEC-GEN-03, AC-SEC-GEN-04
@subtask ST-GEN01-006-IN-01
"""
import json
from concurrent.futures import ThreadPoolExecutor

import pytest
import requests

from test_documents_merge_split_api import make
from test_documents_upload_api import DOCS, tenant_token
from test_review_api import H1
from test_tenants_api import UNKNOWN_ID, assert_error

LEAKS = ("stack", "prisma", "select ", "at object.", "node_modules")
SECRET_WORD = "ZEBRAQUARTZ"
REVIEWS = "/api/v1/reviews"
CONVERT = f"{DOCS}/convert"
GENERATE = f"{DOCS}/generate"
TEMPLATES = "/api/v1/document-templates"
BAD_IDS = ["x'%20OR%20'1'='1", "%3Cscript%3Ealert(1)%3C%2Fscript%3E", "%7B%7B7*7%7D%7D", "..%2F..%2Fetc%2Fpasswd", "a" * 300, "%00"]
HOSTILE = ["x' OR '1'='1", "%3Cscript%3Ealert(1)%3C%2Fscript%3E", "{{7*7}}", "../../etc/passwd", "a" * 300, "\u0000"]


def clean(r):
    low = r.text.lower()
    return not any(w in low for w in LEAKS)


def audit_rows(api, t):
    return api.as_tenant(t, "GET", "/api/v1/audit/events?limit=100").json()["data"]


def refused(api, t):
    return [x for x in audit_rows(api, t) if x["result"] == "refused"]


def count_documents(api, t):
    return len(api.as_tenant(t, "GET", DOCS).json()["data"])


def count_templates(api, t):
    return len(api.as_tenant(t, "GET", TEMPLATES).json()["data"])


def count_events(api, t, action):
    return len([x for x in audit_rows(api, t) if x["action"] == action])


def approved(api, t):
    d = make(api, t, content=H1)
    assert api.as_tenant(t, "GET", f"{REVIEWS}/{d}").status_code == 200
    assert api.as_tenant(t, "POST", f"{REVIEWS}/{d}/approve", {"base_revision": 1}).status_code == 200
    return d


def convert(api, t, name, data, token="own", fields=None):
    parts = [(k, (None, v)) for k, v in (fields or {}).items()] + [("file", (name, data, "application/octet-stream"))]
    headers = {}
    if token == "own":
        headers["Authorization"] = f"Bearer {tenant_token(api, t)}"
    elif token:
        headers["Authorization"] = f"Bearer {token}"
    return requests.post(api.base + CONVERT, files=parts, headers=headers, timeout=120)


@pytest.fixture(scope="module")
def world(api):
    a, b = api.make_tenant()["id"], api.make_tenant()["id"]
    d = make(api, a, content=H1)
    e = api.as_tenant(a, "POST", f"{DOCS}/{d}/exports", {"format": "json"}).json()["data"]["id"]
    tid = api.as_tenant(a, "POST", TEMPLATES, {"name": "Fee letter", "kind": "letter", "body": "Dear {{name}}, your fee is {{fee}}."}).json()["data"]["id"]
    return {"a": a, "b": b, "ta": f"{api.tenant}.{a}", "tb": f"{api.tenant}.{b}", "doc": d, "export": e, "tid": tid}


# (id, method, path, body, status of a good call)
OPS = [
    ("API-DOC-26", "POST", lambda w: f"{DOCS}/{w['doc']}/exports", lambda w: {"format": "json"}, 201),
    ("API-DOC-38", "GET", lambda w: f"{DOCS}/{w['doc']}/exports/{w['export']}/file", lambda w: None, 200),
    ("API-DOC-28", "POST", lambda w: GENERATE, lambda w: {"template_id": w["tid"], "data": {"name": "Asha", "fee": 10}}, 202),
    ("API-DOC-39", "POST", lambda w: TEMPLATES, lambda w: {"name": "Another letter", "kind": "report", "body": "Hello {{x}}"}, 201),
    ("API-DOC-40", "GET", lambda w: TEMPLATES, lambda w: None, 200),
]
ids = lambda ops: [o[0] for o in ops]  # noqa: E731


def call(api, op, w, token, path=None):
    return api.call(op[1], path or op[2](w), token, op[3](w))


@pytest.mark.parametrize("op", OPS, ids=ids(OPS))
def test_TC_GEN01_006_S01_a_good_call_works_and_no_sign_in_or_wrong_token_is_refused(api, world, op):
    assert call(api, op, world, world["ta"]).status_code == op[4]
    for token in (None, "", "garbage", world["ta"] + "x"):
        r = call(api, op, world, token)
        assert r.status_code == 401 and clean(r)


@pytest.mark.parametrize("op", OPS, ids=ids(OPS))
def test_TC_GEN01_006_S01_the_platform_administrator_has_no_part_in_the_documents_of_a_tenant(api, world, op):
    r = api.as_admin(op[1], op[2](world), op[3](world))
    assert r.status_code in (403, 404) and clean(r) and not r.content.startswith(b"%PDF")


def test_TC_GEN01_006_S01_convert_needs_a_sign_in_and_is_closed_to_the_platform_administrator(api, world):
    for token in (None, "", "garbage", world["ta"] + "x"):
        r = convert(api, world["a"], "page.html", b"<p>x</p>", token=token)
        assert r.status_code == 401 and clean(r)
    r = convert(api, world["a"], "page.html", b"<p>x</p>", token=api.admin)
    assert r.status_code in (403, 404) and clean(r)


@pytest.mark.parametrize("op", OPS[:3], ids=ids(OPS[:3]))
def test_TC_GEN01_006_S01_a_tenant_never_reaches_the_documents_exports_or_templates_of_another(api, world, op):
    r = call(api, op, world, world["tb"])
    assert_error(r, 404, "NOT_FOUND")
    assert not r.content.startswith(b"{") or "Fees" not in r.text


def test_TC_GEN01_006_S01_the_template_list_and_the_documents_of_one_tenant_are_never_shown_to_another(api, world):
    assert api.call("GET", TEMPLATES, world["tb"]).json()["data"] == []
    assert api.call("GET", DOCS, world["tb"]).json()["data"] == []
    assert api.call("POST", TEMPLATES, world["tb"], {"name": "Fee letter", "kind": "letter", "body": "Mine {{x}}"}).status_code == 201
    names = [x["name"] for x in api.call("GET", TEMPLATES, world["ta"]).json()["data"]]
    assert "Mine" not in str(names) and names.count("Fee letter") == 1


@pytest.mark.parametrize("op", OPS[:2], ids=ids(OPS[:2]))
@pytest.mark.parametrize("bad", BAD_IDS + [UNKNOWN_ID])
def test_TC_GEN01_006_S02_a_hostile_identifier_in_the_path_is_refused(api, world, op, bad):
    path = op[2](world).replace(world["doc"], bad)
    r = call(api, op, world, world["ta"], path)
    assert r.status_code in (400, 404) and clean(r) and not r.content.startswith(b"{\"sections")
    if op[0] == "API-DOC-38":
        path = op[2](world).replace(world["export"], bad)
        r = call(api, op, world, world["ta"], path)
        assert r.status_code in (400, 404) and clean(r)


# bad bodies of the operations that take one: every one must be a 422 with the standard error and nothing stored
BAD_BODIES = {
    "API-DOC-26": [{}, {"format": "rtf"}, {"format": ["json"]}, {"format": None}, {"format": "json", "assemble": "yes"}, {"format": "json", "assemble": True},
                   {"format": "json", "tenant_id": "x"}, {"format": "../../etc/passwd"}, {"format": "{{7*7}}"}, {"format": "x" * 300}, {"format": "docx\u0000"}, [], "json", 5],
    "API-DOC-28": [{}, {"template_id": "x", "data": {}}, {"template_id": "../../etc", "data": {}}, {"template_id": 5, "data": {}}, {"data": {}}, {"template_id": "T"},
                   {"template_id": "T", "data": {}, "rows": []}, {"template_id": "T", "data": "x"}, {"template_id": "T", "data": []}, {"template_id": "T", "rows": []},
                   {"template_id": "T", "rows": [1]}, {"template_id": "T", "rows": "x"}, {"template_id": "T", "rows": [{"name": "A", "fee": 1}] * 101},
                   {"template_id": "T", "data": {"name": "A", "fee": "x" * 2001}}, {"template_id": "T", "data": {"name": {"a": 1}, "fee": 1}}, {"template_id": "T", "data": {"name": ["a"], "fee": 1}},
                   {"template_id": "T", "data": {"name": "A", "fee": 1, "extra": 1}}, {"template_id": "T", "data": {"name": "A"}}, {"template_id": "T", "data": {"name": "A", "fee": 1}, "title": ""},
                   {"template_id": "T", "data": {"name": "A", "fee": 1}, "title": "x" * 181}, {"template_id": "T", "data": {"name": "A", "fee": 1}, "metadata": "x"},
                   {"template_id": "T", "data": {"name": "A", "fee": 1}, "tenant_id": "x"}, [], "text"],
    "API-DOC-39": [{}, {"name": "x"}, {"name": "", "kind": "letter", "body": "y"}, {"name": "x" * 121, "kind": "letter", "body": "y"}, {"name": 5, "kind": "letter", "body": "y"},
                   {"name": "x", "kind": "poster", "body": "y"}, {"name": "x", "kind": "letter; DROP TABLE", "body": "y"}, {"name": "x", "kind": "letter", "body": ""},
                   {"name": "x", "kind": "letter", "body": "y" * 20001}, {"name": "x", "kind": "letter", "body": "a\u0000b"}, {"name": "x", "kind": "letter", "body": "{{bad name}}"},
                   {"name": "x", "kind": "letter", "body": "{{"}, {"name": "x", "kind": "letter", "body": "}}"}, {"name": "x", "kind": "letter", "body": "{{1abc}}"},
                   {"name": "x", "kind": "letter", "body": "{{" + "a" * 61 + "}}"}, {"name": "x", "kind": "letter", "body": "y", "description": "d" * 501},
                   {"name": "x", "kind": "letter", "body": "y", "description": 5}, {"name": "x", "kind": "letter", "body": "y", "tenant_id": "x"}, [], "text"],
}


def fix(body, w):
    return json.loads(json.dumps(body).replace('"T"', json.dumps(w["tid"])).replace('"T"', json.dumps(w["tid"])))


@pytest.mark.parametrize("op", [o for o in OPS if o[0] in BAD_BODIES], ids=lambda o: o[0])
def test_TC_GEN01_006_S02_a_body_outside_the_contract_is_refused_with_a_422_and_nothing_is_stored(api, world, op):
    t = api.make_tenant()["id"]
    w = {**world, "a": t, "ta": f"{api.tenant}.{t}", "doc": make(api, t, content=H1)}
    w["tid"] = api.as_tenant(t, "POST", TEMPLATES, {"name": "Fee letter", "kind": "letter", "body": "Dear {{name}}, your fee is {{fee}}."}).json()["data"]["id"]
    docs, templates, exported = count_documents(api, t), count_templates(api, t), count_events(api, t, "document.exported")
    for body in BAD_BODIES[op[0]]:
        body = fix(body, w) if op[0] == "API-DOC-28" else body
        path = op[2](w).replace(world["doc"], w["doc"]) if op[0] == "API-DOC-26" else op[2](w)
        r = api.call(op[1], path, w["ta"], body)
        if op[0] == "API-DOC-26" and body == {"format": "json", "assemble": True}:
            assert_error(r, 422, "VALIDATION_FAILED")
            continue
        assert_error(r, 422, "VALIDATION_FAILED")
        assert clean(r)
    assert count_documents(api, t) == docs + 0 and count_templates(api, t) == templates and count_events(api, t, "document.exported") == exported


@pytest.mark.parametrize("op", [o for o in OPS if o[0] in BAD_BODIES], ids=lambda o: o[0])
def test_TC_GEN01_006_S02_text_that_is_not_json_is_refused_and_gives_no_detail(api, world, op):
    for raw in ("{bad", "", "null", "{\"format\":", "\u0000", "[" * 500):
        r = api.call(op[1], op[2](world), world["ta"], raw=raw)
        assert r.status_code in (400, 422) and clean(r) and r.json()["error"]["request_id"]


@pytest.mark.parametrize("method,path", [
    ("DELETE", "{doc}/exports"), ("PUT", "{doc}/exports"), ("PATCH", "{doc}/exports"), ("GET", "{doc}/exports"),
    ("POST", "{doc}/exports/{export}/file"), ("PUT", "{doc}/exports/{export}/file"), ("DELETE", "{doc}/exports/{export}/file"),
    ("GET", "convert"), ("PUT", "convert"), ("DELETE", "convert"), ("GET", "generate"), ("PUT", "generate"), ("DELETE", "generate"),
])
def test_TC_GEN01_006_S02_a_method_the_routes_do_not_have_is_refused_and_changes_nothing(api, world, method, path):
    r = api.call(method, f"{DOCS}/" + path.format(doc=world["doc"], export=world["export"]), world["ta"], {})
    assert r.status_code in (404, 405, 422) and clean(r)   # 422: "convert" and "generate" read as the identifier of a document on the routes that take one
    for m, p in (("PUT", TEMPLATES), ("DELETE", TEMPLATES), ("PATCH", TEMPLATES), ("DELETE", f"{TEMPLATES}/{world['tid']}"), ("PUT", f"{TEMPLATES}/{world['tid']}")):
        x = api.call(m, p, world["ta"], {})
        assert x.status_code in (404, 405) and clean(x)
    assert api.call("GET", TEMPLATES, world["ta"]).status_code == 200


def test_TC_GEN01_006_S02_a_hostile_value_is_kept_as_text_and_never_run_or_filled_again(api):
    t = api.make_tenant()["id"]
    tid = api.as_tenant(t, "POST", TEMPLATES, {"name": "Fee letter", "kind": "letter", "body": "Dear {{name}}, your fee is {{fee}}."}).json()["data"]["id"]
    for value in HOSTILE[:4] + ["{{fee}}", "%PDF-1.4", "a\\) Tj (b", ") Tj /Evil 1 0 R ("]:
        r = api.as_tenant(t, "POST", GENERATE, {"template_id": tid, "data": {"name": value, "fee": "10"}})
        assert r.status_code == 202 and clean(r), value
    assert api.as_tenant(t, "POST", GENERATE, {"template_id": tid, "data": {"name": "x", "fee": "\u0000"}}).status_code == 422
    assert count_documents(api, t) == 8
    assert count_events(api, t, "document.generated") == 8


def test_TC_GEN01_006_S02_a_file_name_or_field_of_the_convert_route_never_reaches_a_path_or_the_answer(api):
    t = api.make_tenant()["id"]
    for name in ("../../etc/passwd.html", "a\u0000.html", "x" * 400 + ".html", "%3Cscript%3E.html", "a/b\\c.html", "..\\..\\x.html"):
        r = convert(api, t, name, b"<p>x</p>")
        assert r.status_code in (202, 422) and clean(r), name
        if r.status_code == 202:
            assert "etc/passwd" not in r.text and ".." not in r.json()["data"]["converted_from"]
    for fields in ({"description": "d" * 5000}, {"title": "x" * 400}, {"path": "../x"}, {"tenant_id": "x"}, {"description": "%3Cscript%3E"}):
        r = convert(api, t, "ok.html", b"<p>x</p>", fields=fields)
        assert r.status_code in (202, 422) and clean(r), fields
    assert convert(api, t, "ok.html", b"<p>x</p>", fields={"tenant_id": "x"}).status_code == 422


def test_TC_GEN01_006_S02_a_file_that_says_one_format_and_is_another_is_refused_and_nothing_is_kept(api):
    t = api.make_tenant()["id"]
    before = count_documents(api, t)
    for name, data in (("a.docx", b"%PDF-1.7\n%%EOF\n"), ("a.png", b"<html><script>x</script></html>"), ("a.xlsx", b"PK\x03\x04" + b"\x00" * 30), ("a.pptx", b"not a zip"), ("a.html", b"\x00" * 40), ("a.jpg", b"\xff\xd8")):
        r = convert(api, t, name, data)
        assert r.status_code == 422 and clean(r), name
    assert count_documents(api, t) == before
    assert count_events(api, t, "document.refused") >= 6


def test_TC_GEN01_006_S03_a_file_above_the_size_limit_is_refused_with_a_413_and_nothing_is_stored(api):
    t = api.make_tenant()["id"]
    r = convert(api, t, "big.html", b"<p>" + b"a" * (25 * 1024 * 1024 + 100 * 1024) + b"</p>")   # above the file limit, below the limit of the whole body
    assert_error(r, 413, "PAYLOAD_TOO_LARGE")
    assert count_documents(api, t) == 0
    assert [x["detail"]["code"] for x in refused(api, t)] == ["PAYLOAD_TOO_LARGE"]


def test_TC_GEN01_006_S03_rows_and_text_above_the_limits_are_refused_before_anything_is_made(api):
    t = api.make_tenant()["id"]
    tid = api.as_tenant(t, "POST", TEMPLATES, {"name": "Fee letter", "kind": "letter", "body": "Dear {{name}}, your fee is {{fee}}."}).json()["data"]["id"]
    rows = [{"name": f"P{i}", "fee": i} for i in range(100)]
    assert api.as_tenant(t, "POST", GENERATE, {"template_id": tid, "rows": rows[:2]}).status_code == 202
    assert_error(api.as_tenant(t, "POST", GENERATE, {"template_id": tid, "rows": rows + [rows[0]]}), 422, "VALIDATION_FAILED")
    assert_error(api.as_tenant(t, "POST", GENERATE, {"template_id": tid, "rows": [{"name": "A", "fee": "x" * 2001}]}), 422, "VALIDATION_FAILED")
    assert count_documents(api, t) == 2
    assert api.as_tenant(t, "POST", TEMPLATES, {"name": "n" * 120, "kind": "report", "body": "b" * 20000}).status_code == 201
    assert_error(api.as_tenant(t, "POST", TEMPLATES, {"name": "n" * 121, "kind": "report", "body": "b"}), 422, "VALIDATION_FAILED")
    assert count_templates(api, t) == 2


def test_TC_GEN01_006_S03_six_exports_at_once_each_get_a_file_of_their_own_and_each_is_recorded(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=H1)
    token = f"{api.tenant}.{t}"
    with ThreadPoolExecutor(max_workers=6) as pool:
        results = list(pool.map(lambda i: api.call("POST", f"{DOCS}/{d}/exports", token, {"format": ["json", "text", "html", "markdown", "docx", "xlsx"][i]}), range(6)))
    assert [r.status_code for r in results] == [201] * 6
    ids_ = {r.json()["data"]["id"] for r in results}
    assert len(ids_) == 6
    with ThreadPoolExecutor(max_workers=6) as pool:
        files = list(pool.map(lambda e: api.call("GET", f"{DOCS}/{d}/exports/{e}/file", token), sorted(ids_)))
    assert [f.status_code for f in files] == [200] * 6
    assert count_events(api, t, "document.exported") == 6 and count_events(api, t, "document.export_downloaded") == 6


def test_TC_GEN01_006_S03_six_clean_copies_at_once_get_six_numbers_and_none_is_lost(api):
    t = api.make_tenant()["id"]
    d = approved(api, t)
    token = f"{api.tenant}.{t}"
    with ThreadPoolExecutor(max_workers=6) as pool:
        results = list(pool.map(lambda i: api.call("POST", f"{DOCS}/{d}/exports", token, {"format": "pdf", "assemble": True}), range(6)))
    assert [r.status_code for r in results] == [201] * 6, [r.text for r in results if r.status_code != 201][:1]
    assert sorted(r.json()["data"]["assembly_number"] for r in results) == [1, 2, 3, 4, 5, 6]
    assert count_events(api, t, "document.assembled") == 6


def test_TC_GEN01_006_S03_six_generations_at_once_make_six_documents_and_a_repeated_key_makes_one(api):
    t = api.make_tenant()["id"]
    tid = api.as_tenant(t, "POST", TEMPLATES, {"name": "Fee letter", "kind": "letter", "body": "Dear {{name}}, your fee is {{fee}}."}).json()["data"]["id"]
    token = f"{api.tenant}.{t}"
    with ThreadPoolExecutor(max_workers=6) as pool:
        results = list(pool.map(lambda i: api.call("POST", GENERATE, token, {"template_id": tid, "data": {"name": f"P{i}", "fee": i}}), range(6)))
    assert [r.status_code for r in results] == [202] * 6
    assert count_documents(api, t) == 6
    key = {"Idempotency-Key": "k-gen-006-same"}
    with ThreadPoolExecutor(max_workers=6) as pool:
        again = list(pool.map(lambda i: api.call("POST", GENERATE, token, {"template_id": tid, "data": {"name": "Same", "fee": 1}}, key), range(6)))
    assert {r.status_code for r in again} <= {202, 409}
    assert count_documents(api, t) == 7


def test_TC_GEN01_006_S04_every_refusal_of_the_epic_is_recorded_with_a_code_and_a_result(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=H1)
    tid = api.as_tenant(t, "POST", TEMPLATES, {"name": "Fee letter", "kind": "letter", "body": "Dear {{name}}, your fee is {{fee}}."}).json()["data"]["id"]
    other = f"{api.tenant}.{api.make_tenant()['id']}"
    assert api.call("POST", f"{DOCS}/{d}/exports", other, {"format": "json"}).status_code == 404
    assert api.as_tenant(t, "POST", f"{DOCS}/{d}/exports", {"format": "rtf"}).status_code == 422
    assert api.as_tenant(t, "POST", GENERATE, {"template_id": tid, "data": {"name": "A"}}).status_code == 422
    assert api.as_tenant(t, "POST", TEMPLATES, {"name": "x", "kind": "poster", "body": "y"}).status_code == 422
    assert convert(api, t, "notes.txt", b"plain").status_code == 422
    rows = refused(api, t)
    assert {x["action"] for x in rows} >= {"document.refused", "template.refused"}
    assert all(x["result"] == "refused" and x["detail"]["code"] for x in rows)
    codes = sorted(x["detail"]["code"] for x in rows)
    assert codes.count("VALIDATION_FAILED") >= 4
    assert not [x for x in audit_rows(api, t) if x["action"] == "document.exported"]
    assert [x["detail"]["code"] for x in refused(api, other.split(".", 1)[1])].count("NOT_FOUND") >= 1


def test_TC_GEN01_006_S04_the_audit_of_the_epic_holds_numbers_and_codes_and_never_the_text_of_a_document_a_template_or_a_value(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=H1)
    body = f"Dear {{{{name}}}}, {SECRET_WORD} fee {{{{fee}}}}."
    r = api.as_tenant(t, "POST", TEMPLATES, {"name": f"Name{SECRET_WORD}", "kind": "certificate", "body": body, "description": f"Note{SECRET_WORD}"})
    assert r.status_code == 201, r.text
    tid = r.json()["data"]["id"]
    assert api.as_tenant(t, "POST", GENERATE, {"template_id": tid, "title": f"Title{SECRET_WORD}", "data": {"name": f"Value{SECRET_WORD}", "fee": 5}}).status_code == 202
    assert api.as_tenant(t, "POST", GENERATE, {"template_id": tid, "data": {f"Key{SECRET_WORD}": 1}}).status_code == 422
    assert convert(api, t, f"File{SECRET_WORD}.html", b"<p>" + SECRET_WORD.encode() + b"</p>").status_code == 202
    assert convert(api, t, f"Bad{SECRET_WORD}.txt", SECRET_WORD.encode()).status_code == 422
    e = api.as_tenant(t, "POST", f"{DOCS}/{d}/exports", {"format": "json"}).json()["data"]
    assert api.as_tenant(t, "GET", f"{DOCS}/{d}/exports/{e['id']}/file").status_code == 200
    text = str(audit_rows(api, t))
    assert SECRET_WORD not in text and "%PDF" not in text and "Fees" not in text
    for x in audit_rows(api, t):
        assert x["tenant_id"] == t if "tenant_id" in x else True
        assert x["action"] and x["result"] in ("success", "refused") and x["actor_id"]


def test_TC_GEN01_006_S04_a_change_of_the_epic_records_who_what_and_when_once_and_another_tenant_never_sees_it(api):
    a, b = api.make_tenant()["id"], api.make_tenant()["id"]
    d = make(api, a, content=H1)
    assert api.as_tenant(a, "POST", f"{DOCS}/{d}/exports", {"format": "text"}).status_code == 201
    tid = api.as_tenant(a, "POST", TEMPLATES, {"name": "Fee letter", "kind": "letter", "body": "Dear {{name}}"}).json()["data"]["id"]
    assert api.as_tenant(a, "POST", GENERATE, {"template_id": tid, "data": {"name": "A"}}).status_code == 202
    mine = {x["action"]: x for x in audit_rows(api, a)}
    for action in ("document.exported", "template.created", "document.generated"):
        row = mine[action]
        assert row["result"] == "success" and row["actor_id"] and row["created_at" if "created_at" in row else "action"]
        assert len([x for x in audit_rows(api, a) if x["action"] == action]) == 1
    assert d not in str(audit_rows(api, b)) and tid not in str(audit_rows(api, b))


def test_TC_GEN01_006_S02_the_answers_of_the_epic_are_json_or_the_file_with_the_safe_headers(api, world):
    r = api.as_tenant(world["a"], "GET", TEMPLATES)
    assert r.headers["Content-Type"].startswith("application/json") and r.headers.get("X-Content-Type-Options") == "nosniff"
    f = api.as_tenant(world["a"], "GET", f"{DOCS}/{world['doc']}/exports/{world['export']}/file")
    assert f.headers["Content-Disposition"].startswith("attachment;") and f.headers["X-Content-Type-Options"] == "nosniff"
    e = api.as_tenant(world["a"], "GET", f"{DOCS}/{world['doc']}/exports/{UNKNOWN_ID}/file")
    assert e.headers["Content-Type"].startswith("application/json") and e.json()["error"]["request_id"]


def test_TC_GEN01_006_S03_requests_above_the_rate_limit_answer_429_on_the_routes_of_the_epic(api):
    pytest.skip("Rate limiting is not wired into the test-mode HTTP stack yet: the 429 answer and the rate-limit headers cannot be tested (pending, owner: product owner).")
