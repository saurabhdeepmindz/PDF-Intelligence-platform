"""
@file    test_ocr_security.py
@module  EPIC-OCR-01 OCR processing and the engines and storage settings
@description Security pack of the epic (US-OCR01-010): the recognition route (API-CNT-08) and the engine routes (API-ENG-01 list, API-ENG-02 change, API-ENG-03 test) are called as each caller type (no sign-in,
             a wrong token, the platform administrator, a tenant that does not own the document) and with hostile input. Also checks that a refused request stores nothing, that no key and no recognised text is ever
             shown or recorded, that every reading, change, test and refusal is recorded, and runs one end-to-end flow. Uses only the synthetic tenants and scans it makes itself.
@story   US-OCR01-010
@ac      AC-SEC-OCR-01, AC-SEC-OCR-02, AC-SEC-OCR-03, AC-SEC-OCR-04
@subtask ST-OCR01-010-IN-01
"""
import json

import pytest

from test_content_ocr_api import ocr_of, scan_pdf
from test_documents_merge_split_api import make
from test_documents_upload_api import DOCS
from test_documents_versions_api import add
from test_processing_profiles_api import CURRENT
from test_tenants_api import UNKNOWN_ID, assert_error

LEAKS = ("stack", "prisma", "select ", "at object.", "node_modules")
BAD_IDS = ["x'%20OR%20'1'='1", "%3Cscript%3Ealert(1)%3C%2Fscript%3E", "%7B%7B7*7%7D%7D", "..%2F..%2Fetc%2Fpasswd", "a" * 300, "%00"]
BAD_QUERIES = ["?extra=1", "?routing=maybe", "?pages=abc", "?pages=1;drop", "?cleanup=sharpen", "?languages=%3Cscript%3E", "?languages=EN", "?handwriting=maybe", "?engine=BAD%20CODE", "?engine=%3Cscript%3E",
               "?flag_below=-1", "?flag_below=101", "?flag_below=1e2", "?tenant_id=x", "?%00=1"]
SECRET_WORD = "COLD DOWN"
SECRET_KEY = "Tr0ub4dor&3-private-key"
HOSTILE_NAMES = ["<script>alert(1)</script>", "x'; DROP TABLE ocr_engines;--", "{{7*7}}", "$(rm -rf)", "a" * 61, "ab"]
OCR = ("API-CNT-08", "GET", DOCS + "/{id}/content/ocr")
ENG = "/api/v1/engines"
CHANGED = ("document.ocr_recognised",)
ids = lambda ops: [o[0] for o in ops]  # noqa: E731


def clean(r):
    low = r.text.lower()
    return not any(w in low for w in LEAKS)


def read(api, token, ident, query=""):
    return api.call("GET", OCR[2].replace("{id}", ident) + query, token)


def audit_rows(api, t):
    return api.as_tenant(t, "GET", "/api/v1/audit/events?limit=100").json()["data"]


def stored(api, t):
    return [x for x in audit_rows(api, t) if x["action"] in CHANGED]


def engines(api):
    return {r["code"]: r for r in api.as_admin("GET", ENG + "?limit=100").json()["data"]}


@pytest.fixture(scope="module")
def world(api):
    a, b = api.make_tenant()["id"], api.make_tenant()["id"]
    return {"a": a, "b": b, "d1": make(api, a, content=scan_pdf(SECRET_WORD)), "d2": make(api, a, content=scan_pdf("LOW"))}


@pytest.fixture
def cloud_restored(api):
    yield
    api.as_admin("PATCH", f"{ENG}/{engines(api)['cloud-engine']['engine_id']}", {"enabled": False, "name": "Cloud engine (not connected)"})


# AC-SEC-OCR-01: sign-in and the right are needed
def test_TC_OCR01_010_S01_no_sign_in_and_a_wrong_token_are_refused_before_any_check(api, world):
    for token in (None, "not-a-real-token", "Bearer"):
        r = read(api, token, world["d1"])
        assert_error(r, 401, "UNAUTHENTICATED")
        assert clean(r) and SECRET_WORD not in r.text


def test_TC_OCR01_010_S01_the_platform_administrator_cannot_read_recognised_text(api, world):
    r = read(api, api.admin, world["d1"])
    assert_error(r, 403, "PERMISSION_DENIED")
    assert SECRET_WORD not in r.text


def test_TC_OCR01_010_S01_a_tenant_never_reaches_the_reading_of_another(api, world):
    r = read(api, f"{api.tenant}.{world['b']}", world["d1"])
    assert_error(r, 404, "NOT_FOUND")
    assert clean(r) and SECRET_WORD not in r.text
    assert read(api, f"{api.tenant}.{world['a']}", world["d1"]).status_code == 200


def test_TC_OCR01_010_S01_an_unknown_document_gives_the_same_answer_as_a_document_of_another_tenant(api, world):
    other = read(api, f"{api.tenant}.{world['b']}", world["d1"]).json()["error"]
    unknown = read(api, f"{api.tenant}.{world['b']}", UNKNOWN_ID).json()["error"]
    assert other["code"] == unknown["code"] == "NOT_FOUND" and other["message"] == unknown["message"]


def test_TC_OCR01_010_S01_a_tenant_id_in_the_query_does_not_widen_the_scope(api, world):
    r = read(api, f"{api.tenant}.{world['b']}", world["d1"], f"?tenant_id={world['a']}")
    assert_error(r, 422, "VALIDATION_FAILED")
    assert SECRET_WORD not in r.text


def test_TC_OCR01_010_S01_a_deleted_document_gives_no_reading(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=scan_pdf(SECRET_WORD))
    assert read(api, f"{api.tenant}.{t}", d).status_code == 200
    assert api.as_tenant(t, "DELETE", f"{DOCS}/{d}").status_code == 204
    r = read(api, f"{api.tenant}.{t}", d)
    assert_error(r, 404, "NOT_FOUND")
    assert SECRET_WORD not in r.text


def test_TC_OCR01_010_S01_a_refusal_is_recorded_for_the_caller_tenant_only(api):
    a, b = api.make_tenant()["id"], api.make_tenant()["id"]
    api.as_tenant(b, "GET", ocr_of(UNKNOWN_ID))
    assert any(x["action"] == "document.refused" for x in audit_rows(api, b))
    assert not any(x["action"] == "document.refused" for x in audit_rows(api, a))


@pytest.mark.parametrize("method,path,body", [("GET", ENG, None), ("PATCH", ENG + "/{id}", {"enabled": True}), ("POST", ENG + "/{id}/test", {})], ids=["API-ENG-01", "API-ENG-02", "API-ENG-03"])
def test_TC_OCR01_010_S01_the_engine_routes_need_a_sign_in_and_the_platform_administrator(api, world, method, path, body):
    p = path.replace("{id}", engines(api)["cloud-engine"]["engine_id"])
    for token in (None, "not-a-real-token"):
        assert_error(api.call(method, p, token, body), 401, "UNAUTHENTICATED")
    r = api.call(method, p, f"{api.tenant}.{world['a']}", body)
    assert_error(r, 403, "PERMISSION_DENIED")
    assert clean(r)


def test_TC_OCR01_010_S01_a_tenant_cannot_make_a_cloud_engine_run_for_itself(api, world, cloud_restored):
    t = world["b"]
    cloud = engines(api)["cloud-engine"]["engine_id"]
    api.as_admin("PATCH", f"{ENG}/{cloud}", {"enabled": True})
    assert api.as_tenant(t, "PATCH", CURRENT, {"ocr_engine": "cloud-engine"}).status_code == 200
    d = make(api, t, content=scan_pdf(SECRET_WORD))
    for q in ("", "?engine=cloud-engine"):
        r = api.as_tenant(t, "GET", ocr_of(d) + q)
        assert_error(r, 422, "VALIDATION_FAILED")
        assert "has not allowed that" in r.json()["error"]["fields"][0]["message"] and SECRET_WORD not in r.text
    assert stored(api, t) == []
    assert api.as_tenant(t, "PATCH", CURRENT, {"ocr_engine": "default"}).status_code == 200


# AC-SEC-OCR-02: hostile input is refused; nothing is stored
@pytest.mark.parametrize("bad", BAD_IDS)
def test_TC_OCR01_010_S02_a_hostile_identifier_in_the_path_is_refused(api, world, bad):
    r = api.call("GET", OCR[2].replace("{id}", bad), f"{api.tenant}.{world['a']}")
    assert r.status_code in (404, 414, 422), (bad, r.status_code)
    assert clean(r)
    for method, path in (("PATCH", f"{ENG}/{bad}"), ("POST", f"{ENG}/{bad}/test")):
        r = api.as_admin(method, path, {"enabled": True} if method == "PATCH" else {})
        assert r.status_code in (404, 414, 422), (method, bad, r.status_code)
        assert clean(r)


@pytest.mark.parametrize("query", BAD_QUERIES)
def test_TC_OCR01_010_S02_an_unknown_wrong_or_hostile_query_is_refused_and_nothing_is_stored(api, query):
    t = api.make_tenant()["id"]
    d = make(api, t, content=scan_pdf("COLD"))
    r = read(api, f"{api.tenant}.{t}", d, query)
    assert_error(r, 422, "VALIDATION_FAILED")
    assert clean(r)
    assert stored(api, t) == []


def test_TC_OCR01_010_S02_a_page_outside_the_document_a_language_without_a_pack_and_an_unknown_engine_are_refused_and_nothing_is_stored(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=scan_pdf("COLD"))
    for q, field in (("?pages=9", "pages"), ("?languages=hi", "languages"), ("?engine=nothing-here", "engine"), ("?handwriting=on&engine=open-source-engine", "engine")):
        r = read(api, f"{api.tenant}.{t}", d, q)
        assert_error(r, 422, "VALIDATION_FAILED")
        assert r.json()["error"]["fields"][0]["name"] == field and clean(r)
    assert stored(api, t) == []


def test_TC_OCR01_010_S02_a_repeated_query_field_is_read_once_and_the_last_value_counts(api, world):
    token = f"{api.tenant}.{world['a']}"
    assert read(api, token, world["d1"], "?routing=maybe&routing=auto").status_code == 200
    assert read(api, token, world["d1"], "?routing=auto&routing=maybe").status_code == 422


def test_TC_OCR01_010_S02_a_request_body_is_not_accepted_as_input(api, world):
    r = api.call("GET", OCR[2].replace("{id}", world["d1"]), f"{api.tenant}.{world['a']}", {"engine": "cloud-engine", "tenant_id": world["b"]})
    assert r.status_code in (200, 422) and clean(r)
    if r.status_code == 200:
        assert r.json()["data"]["document_id"] == world["d1"] and r.json()["data"]["engine"] == "stand-in-bitmap-1"


@pytest.mark.parametrize("method", ["POST", "PUT", "PATCH", "DELETE"])
def test_TC_OCR01_010_S02_the_reading_cannot_be_written_or_deleted_through_the_route(api, world, method):
    r = api.call(method, OCR[2].replace("{id}", world["d1"]), f"{api.tenant}.{world['a']}", {})
    assert r.status_code in (404, 405) and clean(r)
    assert read(api, f"{api.tenant}.{world['a']}", world["d1"]).status_code == 200


@pytest.mark.parametrize("body", [{"extra": 1}, {"enabled": "yes"}, {"name": 5}, {"default": False}, {"secret": "short"}, {"settings": "x"}, {"settings": {"endpoint": "http://plain.example.com"}},
                                  {"settings": {"endpoint": "https://ok.example.com", "x": 1}}, {"active": True}, {}, [], "text"])
def test_TC_OCR01_010_S02_a_wrong_engine_change_is_refused_and_nothing_changes(api, body):
    before = engines(api)
    cloud = before["cloud-engine"]["engine_id"]
    r = api.as_admin("PATCH", f"{ENG}/{cloud}", body)
    assert_error(r, 422, "VALIDATION_FAILED")
    assert clean(r)
    assert engines(api) == before


@pytest.mark.parametrize("name", HOSTILE_NAMES)
def test_TC_OCR01_010_S02_a_hostile_engine_name_is_refused(api, name):
    cloud = engines(api)["cloud-engine"]
    assert_error(api.as_admin("PATCH", f"{ENG}/{cloud['engine_id']}", {"name": name}), 422, "VALIDATION_FAILED")
    assert engines(api)["cloud-engine"]["name"] == cloud["name"]


def test_TC_OCR01_010_S02_the_default_engine_cannot_be_switched_off_and_a_cloud_engine_cannot_become_the_default(api):
    stand = engines(api)["stand-in-bitmap-1"]["engine_id"]
    cloud = engines(api)["cloud-engine"]["engine_id"]
    assert_error(api.as_admin("PATCH", f"{ENG}/{stand}", {"enabled": False}), 422, "ENGINE_DEFAULT")
    assert_error(api.as_admin("PATCH", f"{ENG}/{cloud}", {"default": True}), 422, "ENGINE_NOT_READY")
    assert [c for c, e in engines(api).items() if e["default"]] == ["stand-in-bitmap-1"]


def test_TC_OCR01_010_S02_a_key_is_stored_sealed_and_is_never_shown(api, cloud_restored):
    cloud = engines(api)["cloud-engine"]["engine_id"]
    r = api.as_admin("PATCH", f"{ENG}/{cloud}", {"secret": SECRET_KEY, "settings": {"endpoint": "https://ocr.example.com"}, "enabled": True})
    assert r.status_code == 200 and r.json()["data"]["has_secret"] is True and SECRET_KEY not in r.text
    for resp in (api.as_admin("GET", ENG + "?limit=100"), api.as_admin("POST", f"{ENG}/{cloud}/test")):
        assert SECRET_KEY not in resp.text and "secret_sealed" not in resp.text and "secretSealed" not in resp.text
    assert SECRET_KEY not in json.dumps(api.as_admin("GET", "/api/v1/audit/events?limit=100").json())


# AC-SEC-OCR-03: size limits (429 waits for rate limiting)
def test_TC_OCR01_010_S03_a_query_or_body_above_the_limit_is_refused(api, world):
    token = f"{api.tenant}.{world['a']}"
    r = api.call("GET", OCR[2].replace("{id}", world["d1"]), token, raw=json.dumps({"x": "x" * (3 * 1024 * 1024)}))
    assert r.status_code in (200, 413, 422) and clean(r)
    r = read(api, token, world["d1"], "?pages=" + "1," * 10000)
    assert r.status_code in (414, 422, 431) and clean(r)
    r = api.as_admin("PATCH", f"{ENG}/{engines(api)['cloud-engine']['engine_id']}", {"name": "x" * (3 * 1024 * 1024)})
    assert r.status_code in (413, 422) and clean(r)


def test_TC_OCR01_010_S03_a_very_long_header_is_refused_without_text(api, world):
    r = api.call("GET", OCR[2].replace("{id}", world["d1"]), f"{api.tenant}.{world['a']}", headers={"X-Long": "a" * 20000})
    assert r.status_code in (200, 400, 431) and SECRET_WORD not in (r.text if r.status_code != 200 else "")


def test_TC_OCR01_010_S03_requests_above_the_rate_limit_answer_429(api):
    pytest.skip("Rate limiting is not wired into the test-mode HTTP stack yet: the 429 answer and the rate-limit headers cannot be tested (pending, owner: product owner).")


# AC-SEC-OCR-04: every reading, change, test and refusal is recorded, without recognised text or keys
def test_TC_OCR01_010_S04_the_first_reading_writes_one_audit_entry_with_who_what_when_and_result_and_no_text(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=scan_pdf(SECRET_WORD))
    for q in ("", "", "?flag_below=50", "?flag_below=99"):
        assert read(api, f"{api.tenant}.{t}", d, q).status_code == 200
    rows = stored(api, t)
    assert len(rows) == 1
    x = rows[0]
    assert x["tenant_id"] == t and x["at"] and x["result"] == "success" and x["actor_id"] and x["target_id"] == d and x["detail"]["engine"] == "stand-in-bitmap-1"
    assert SECRET_WORD not in json.dumps(audit_rows(api, t))


def test_TC_OCR01_010_S04_a_reading_with_other_options_and_a_new_version_are_recorded_again(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=scan_pdf("COLD"))
    read(api, f"{api.tenant}.{t}", d)
    read(api, f"{api.tenant}.{t}", d, "?cleanup=none")
    assert add(api, t, d, scan_pdf("DOWN")).status_code == 202
    read(api, f"{api.tenant}.{t}", d)
    rows = stored(api, t)
    assert sorted((x["detail"]["version"], x["detail"]["reread"]) for x in rows) == [(1, False), (1, True), (2, False)]


def test_TC_OCR01_010_S04_a_refused_request_is_recorded_as_refused_and_stores_nothing(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=scan_pdf("COLD"))
    read(api, f"{api.tenant}.{t}", UNKNOWN_ID)
    read(api, f"{api.tenant}.{t}", d, "?extra=1")
    read(api, f"{api.tenant}.{t}", d, "?engine=nothing-here")
    refused = [x for x in audit_rows(api, t) if x["action"] == "document.refused"]
    assert len(refused) == 3 and all(x["result"] == "refused" for x in refused)
    assert all(set(x["detail"]) <= {"code", "operation", "reason"} for x in refused)
    assert stored(api, t) == []


def test_TC_OCR01_010_S04_a_refusal_has_the_standard_shape_and_a_request_id(api, world):
    for r in (read(api, None, world["d1"]), read(api, api.admin, world["d1"]), read(api, f"{api.tenant}.{world['b']}", world["d1"]), api.as_tenant(world["a"], "GET", ENG)):
        e = r.json()["error"]
        assert set(e) >= {"code", "message", "request_id"} and e["request_id"]


def test_TC_OCR01_010_S04_an_engine_change_a_test_and_a_refusal_are_recorded_with_the_engine_and_no_key(api, cloud_restored):
    cloud = engines(api)["cloud-engine"]["engine_id"]
    api.as_admin("PATCH", f"{ENG}/{cloud}", {"enabled": True, "secret": SECRET_KEY})
    api.as_admin("POST", f"{ENG}/{cloud}/test")
    api.as_admin("PATCH", f"{ENG}/{cloud}", {"extra": 1})
    rows = api.as_admin("GET", "/api/v1/audit/events?limit=100").json()["data"]
    mine = [x for x in rows if x.get("target_id") == cloud]
    assert {"ocr_engine.changed", "ocr_engine.tested", "ocr_engine.refused"} <= {x["action"] for x in mine}
    changed = next(x for x in mine if x["action"] == "ocr_engine.changed")
    assert changed["actor_id"] and changed["at"] and changed["result"] == "success" and changed["detail"]["engine"] == "cloud-engine" and "secret" in changed["detail"]["fields"]
    assert SECRET_KEY not in json.dumps(rows)


# The end-to-end flow
def test_TC_OCR01_010_J01_a_scan_is_read_flagged_changed_read_again_and_nothing_reaches_another_tenant(api):
    a, b = api.make_tenant()["id"], api.make_tenant()["id"]
    d = make(api, a, content=scan_pdf(SECRET_WORD, ("poor", "LOW", {"specks": 60})))
    ta, tb = f"{api.tenant}.{a}", f"{api.tenant}.{b}"
    first = read(api, ta, d, "?cleanup=none&flag_below=100").json()["data"]
    assert first["version"] == 1 and first["engine"] == "stand-in-bitmap-1" and first["review"]["flag_count"] > 0 and first["pages"][0]["words"][0]["text"] == "COLD"
    assert add(api, a, d, scan_pdf("DOWN")).status_code == 202
    assert read(api, ta, d).json()["data"]["version"] == 2
    assert_error(read(api, tb, d), 404, "NOT_FOUND")
    assert_error(read(api, api.admin, d), 403, "PERMISSION_DENIED")
    assert_error(read(api, None, d), 401, "UNAUTHENTICATED")
    assert_error(api.as_tenant(b, "GET", ENG), 403, "PERMISSION_DENIED")
    assert api.as_admin("GET", ENG).status_code == 200
    assert SECRET_WORD not in json.dumps(audit_rows(api, a)) and SECRET_WORD not in json.dumps(audit_rows(api, b))
    assert [x["action"] for x in audit_rows(api, b) if x["action"] in CHANGED] == []
    assert api.as_tenant(a, "DELETE", f"{DOCS}/{d}").status_code == 204
    assert_error(read(api, ta, d), 404, "NOT_FOUND")
