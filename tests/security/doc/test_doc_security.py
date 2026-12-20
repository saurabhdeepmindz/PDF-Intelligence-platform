"""
@file    test_doc_security.py
@module  EPIC-DOC-01 Documents, versions and retention
@description Security pack of the epic (US-DOC01-011): every operation of the epic (list, read, delete, restore, legal hold, versions and the storage backends) is called as each caller type
             (no sign-in, a wrong token, the platform administrator, a tenant that does not own the record) and with hostile input. Also checks that secrets and hostile text are never recorded,
             that a refused request changes nothing, and runs one end-to-end flow. Uses only the synthetic tenants it makes itself.
@story   US-DOC01-011
@ac      AC-SEC-DOC-01, AC-SEC-DOC-02, AC-SEC-DOC-03, AC-SEC-DOC-04
@subtask ST-DOC01-011-IN-01
"""
import json

import pytest
import requests

from test_documents_merge_split_api import make
from test_documents_upload_api import DOCS, tenant_token
from test_documents_validation_api import WITH_SCRIPT, pages
from test_documents_versions_api import add
from test_tenants_api import UNKNOWN_ID, assert_error

STORAGE = "/api/v1/engines/storage"
LEAKS = ("stack", "prisma", "select ", "at object.", "node_modules")
HOSTILE = ["x'; DROP TABLE documents;--", "<script>alert(1)</script>", "{{7*7}}", "a\r\nX-Injected: 1"]
BAD_IDS = ["x'%20OR%20'1'='1", "%3Cscript%3Ealert(1)%3C%2Fscript%3E", "%7B%7B7*7%7D%7D", "..%2F..%2Fetc%2Fpasswd", "a" * 300, "%00"]
SECRET = "Tr0ub4dor&3-storage-secret"
# (contract id, method, path template with {id}, valid body)
LIST_OP = ("API-DOC-06", "GET", DOCS, None)
ID_OPS = [
    ("API-DOC-07", "GET", DOCS + "/{id}", None),
    ("API-DOC-09", "DELETE", DOCS + "/{id}", None),
    ("API-DOC-15", "PUT", DOCS + "/{id}/legal-hold", {}),
    ("API-DOC-16", "DELETE", DOCS + "/{id}/legal-hold", None),
    ("API-DOC-10", "POST", DOCS + "/{id}/restore", {}),
    ("API-DOC-12", "GET", DOCS + "/{id}/versions", None),
    ("API-DOC-13", "GET", DOCS + "/{id}/versions/1", None),
]
TENANT_OPS = [LIST_OP] + ID_OPS
BODY_OPS = [o for o in ID_OPS if o[3] is not None]
ENGINE_OPS = [("API-ENG-04", "GET", STORAGE, None), ("API-ENG-05", "PATCH", STORAGE + "/{id}", {"enabled": True}), ("API-ENG-06", "POST", STORAGE + "/{id}/test", None)]
ids = lambda ops: [o[0] for o in ops]  # noqa: E731
VERSION_POST = "API-DOC-14"


def clean(r):
    low = r.text.lower()
    return not any(w in low for w in LEAKS)


def call(api, op, token, ident=UNKNOWN_ID, body="default"):
    return api.call(op[1], op[2].replace("{id}", ident), token, op[3] if body == "default" else body)


def audit_rows(api, t):
    return api.as_tenant(t, "GET", "/api/v1/audit/events?limit=100").json()["data"]


def backend(api, kind):
    return {r["kind"]: r for r in api.as_admin("GET", STORAGE + "?limit=100").json()["data"]}[kind]["backend_id"]


@pytest.fixture(scope="module")
def world(api):
    a, b = api.make_tenant()["id"], api.make_tenant()["id"]
    return {"a": a, "b": b, "d1": make(api, a), "d2": make(api, a)}


# AC-SEC-DOC-01: sign-in and the right are needed
@pytest.mark.parametrize("op", TENANT_OPS + ENGINE_OPS, ids=ids(TENANT_OPS + ENGINE_OPS))
def test_TC_DOC01_011_S01_no_sign_in_and_a_wrong_token_are_refused_before_any_check(api, world, op):
    for token in (None, "not-a-real-token", "Bearer"):
        r = call(api, op, token, world["d1"])
        assert_error(r, 401, "UNAUTHENTICATED")
        assert clean(r)


def test_TC_DOC01_011_S01_adding_a_version_needs_a_sign_in(api, world):
    assert requests.post(api.base + f"{DOCS}/{world['d1']}/versions", files={"file": ("a.pdf", pages(1), "application/pdf")}, timeout=30).status_code == 401
    assert requests.post(api.base + f"{DOCS}/{world['d1']}/versions", files={"file": ("a.pdf", pages(1), "application/pdf")}, headers={"Authorization": "Bearer nope"}, timeout=30).status_code == 401


@pytest.mark.parametrize("op", TENANT_OPS, ids=ids(TENANT_OPS))
def test_TC_DOC01_011_S01_the_platform_administrator_cannot_use_a_tenant_operation(api, world, op):
    assert_error(call(api, op, api.admin, world["d1"]), 403, "PERMISSION_DENIED")


def test_TC_DOC01_011_S01_the_platform_administrator_cannot_add_a_version(api, world):
    assert_error(add(api, world["a"], world["d1"], token=api.admin), 403, "PERMISSION_DENIED")


@pytest.mark.parametrize("op", ENGINE_OPS, ids=ids(ENGINE_OPS))
def test_TC_DOC01_011_S01_a_tenant_cannot_use_a_storage_operation(api, world, op):
    r = call(api, op, f"{api.tenant}.{world['a']}", backend(api, "local"))
    assert_error(r, 403, "PERMISSION_DENIED")
    assert clean(r)


@pytest.mark.parametrize("op", ID_OPS, ids=ids(ID_OPS))
def test_TC_DOC01_011_S01_a_tenant_never_reaches_the_document_of_another(api, world, op):
    r = call(api, op, f"{api.tenant}.{world['b']}", world["d1"])
    assert_error(r, 404, "NOT_FOUND")
    assert clean(r)
    assert api.as_tenant(world["a"], "GET", f"{DOCS}/{world['d1']}").status_code == 200


def test_TC_DOC01_011_S01_another_tenant_cannot_add_a_version_or_see_the_document_in_its_list(api, world):
    assert_error(add(api, world["b"], world["d1"]), 404, "NOT_FOUND")
    assert world["d1"] not in [x["document_id"] for x in api.as_tenant(world["b"], "GET", DOCS).json()["data"]]
    assert len(api.as_tenant(world["a"], "GET", f"{DOCS}/{world['d1']}/versions").json()["data"]) == 1


@pytest.mark.parametrize("op", BODY_OPS, ids=ids(BODY_OPS))
def test_TC_DOC01_011_S01_a_tenant_id_in_the_body_does_not_widen_the_scope(api, world, op):
    assert_error(api.as_tenant(world["a"], op[1], op[2].replace("{id}", world["d1"]), {"tenant_id": world["b"]}), 422, "VALIDATION_FAILED")


def test_TC_DOC01_011_S01_a_refusal_is_recorded_for_the_caller_tenant_only(api):
    a, b = api.make_tenant()["id"], api.make_tenant()["id"]
    api.as_tenant(b, "DELETE", f"{DOCS}/{UNKNOWN_ID}")
    assert any(x["action"] == "document.refused" for x in audit_rows(api, b))
    assert not any(x["action"] == "document.refused" for x in audit_rows(api, a))


# AC-SEC-DOC-02: hostile input is refused or kept as plain text; nothing is stored
@pytest.mark.parametrize("op", ID_OPS + ENGINE_OPS[1:], ids=ids(ID_OPS + ENGINE_OPS[1:]))
@pytest.mark.parametrize("bad", BAD_IDS)
def test_TC_DOC01_011_S02_a_hostile_identifier_in_the_path_is_refused(api, world, op, bad):
    token = api.admin if op[0].startswith("API-ENG") else f"{api.tenant}.{world['a']}"
    r = api.call(op[1], op[2].replace("{id}", bad), token, op[3])
    assert r.status_code in (404, 414, 422), (op[0], bad, r.status_code)
    assert clean(r)


@pytest.mark.parametrize("op", BODY_OPS, ids=ids(BODY_OPS))
def test_TC_DOC01_011_S02_an_unknown_field_and_a_wrong_type_are_refused_and_nothing_changes(api, op):
    t = api.make_tenant()["id"]
    d = make(api, t)
    for body in ({"extra": 1}, ["not", "an", "object"], "text", 7, {"comment": 5}, {"reason": 5}):
        r = api.as_tenant(t, op[1], op[2].replace("{id}", d), body)
        assert_error(r, 422, "VALIDATION_FAILED")
        assert clean(r)
    assert api.as_tenant(t, "GET", f"{DOCS}/{d}").json()["data"]["legal_hold"] is False
    assert [x["action"] for x in audit_rows(api, t)].count("document.legal_hold_placed") == 0


def test_TC_DOC01_011_S02_the_storage_change_refuses_unknown_fields_wrong_types_and_bad_settings(api):
    nfs = backend(api, "nfs")
    for body, name in (({"extra": 1}, "extra"), ({"enabled": "yes"}, "enabled"), ({"settings": {"path": "/mnt/../etc"}}, "path"), ({"settings": "x"}, "settings"), ({"name": "<script>"}, "name"), ({"secret": "short"}, "secret"), ({}, "(body)")):
        assert assert_error(api.as_admin("PATCH", f"{STORAGE}/{nfs}", body), 422, "VALIDATION_FAILED")["fields"][0]["name"] == name
    for bad in (["x"], "text", 7):
        assert_error(api.as_admin("PATCH", f"{STORAGE}/{nfs}", bad), 422, "VALIDATION_FAILED")


@pytest.mark.parametrize("text", HOSTILE + ["A" * 5000])
def test_TC_DOC01_011_S02_hostile_text_in_a_hold_reason_or_a_restore_comment_is_kept_as_plain_text_or_refused(api, text):
    t = api.make_tenant()["id"]
    d = make(api, t)
    r = api.as_tenant(t, "PUT", f"{DOCS}/{d}/legal-hold", {"reason": text})
    assert r.status_code in (200, 422) and clean(r), (text[:20], r.status_code)
    assert "X-Injected" not in r.headers
    if r.status_code == 200:
        assert r.json()["data"]["reason"] == text
        assert api.as_tenant(t, "DELETE", f"{DOCS}/{d}/legal-hold").status_code == 204
    assert api.as_tenant(t, "DELETE", f"{DOCS}/{d}").status_code == 204
    r = api.as_tenant(t, "POST", f"{DOCS}/{d}/restore", {"comment": text})
    assert r.status_code in (200, 422) and clean(r) and "X-Injected" not in r.headers
    assert "DROP TABLE" not in json.dumps(audit_rows(api, t))


def test_TC_DOC01_011_S02_the_list_and_the_versions_refuse_hostile_queries(api, world):
    for q in ("?limit=0", "?limit=101", "?limit=abc", "?limit=1;drop", "?cursor=x%27--", "?status=%3Cscript%3E", "?extra=1"):
        r = api.as_tenant(world["a"], "GET", DOCS + q)
        assert r.status_code in (200, 422) and clean(r), (q, r.status_code)
    for q in ("?limit=0", "?limit=101", "?cursor=garbage", "?extra=1"):
        assert_error(api.as_tenant(world["a"], "GET", f"{DOCS}/{world['d1']}/versions{q}"), 422, "VALIDATION_FAILED")
    for q in ("?limit=0", "?cursor=garbage", "?extra=1"):
        assert_error(api.as_admin("GET", STORAGE + q), 422, "VALIDATION_FAILED")
    for bad in ("0", "abc", "1;drop", "01", "99999999"):
        assert api.as_tenant(world["a"], "GET", f"{DOCS}/{world['d1']}/versions/{bad}").status_code in (404, 422)


def test_TC_DOC01_011_S02_a_new_version_that_is_not_a_clean_pdf_is_refused_and_adds_nothing(api):
    t = api.make_tenant()["id"]
    d = make(api, t)
    for body in (WITH_SCRIPT, b"MZ not a pdf", b"%PDF-1.7\n garbage"):
        assert_error(add(api, t, d, body), 422, "VALIDATION_FAILED")
    assert len(api.as_tenant(t, "GET", f"{DOCS}/{d}/versions").json()["data"]) == 1


# AC-SEC-DOC-03: size limits (429 waits for rate limiting)
@pytest.mark.parametrize("op", BODY_OPS, ids=ids(BODY_OPS))
def test_TC_DOC01_011_S03_a_body_above_the_limit_is_refused(api, world, op):
    r = api.call(op[1], op[2].replace("{id}", world["d1"]), f"{api.tenant}.{world['a']}", raw=json.dumps({"title": "x" * (3 * 1024 * 1024)}))
    assert r.status_code in (413, 422), (op[0], r.status_code)
    assert clean(r)


def test_TC_DOC01_011_S03_a_storage_change_above_the_limit_is_refused(api):
    r = api.call("PATCH", f"{STORAGE}/{backend(api, 'nfs')}", api.admin, raw=json.dumps({"secret": "x" * (3 * 1024 * 1024)}))
    assert r.status_code in (413, 422) and clean(r)


def test_TC_DOC01_011_S03_requests_above_the_rate_limit_answer_429(api):
    pytest.skip("Rate limiting is not wired into the test-mode HTTP stack yet: the 429 answer and the rate-limit headers cannot be tested (pending, owner: product owner).")


# AC-SEC-DOC-04: every change and refusal is recorded, without secrets or hostile text
def test_TC_DOC01_011_S04_each_accepted_change_writes_one_audit_entry_with_who_what_when_and_result(api):
    t = api.make_tenant()["id"]
    d = make(api, t)
    assert add(api, t, d).status_code == 202
    assert api.as_tenant(t, "PUT", f"{DOCS}/{d}/legal-hold", {"reason": "case"}).status_code == 200
    assert api.as_tenant(t, "DELETE", f"{DOCS}/{d}/legal-hold").status_code == 204
    assert api.as_tenant(t, "DELETE", f"{DOCS}/{d}").status_code == 204
    assert api.as_tenant(t, "POST", f"{DOCS}/{d}/restore", {}).status_code == 200
    rows = audit_rows(api, t)
    wanted = {"document.version_added", "document.legal_hold_placed", "document.legal_hold_released", "document.deleted", "document.restored"}
    seen = [x["action"] for x in rows]
    assert wanted <= set(seen) and all(seen.count(w) == 1 for w in wanted), seen
    assert all(x["tenant_id"] == t and x["at"] and x["result"] == "success" and x["actor_id"] for x in rows if x["action"] in wanted)


def test_TC_DOC01_011_S04_a_repeat_changes_nothing_and_writes_no_second_entry(api):
    t = api.make_tenant()["id"]
    d = make(api, t)
    for _ in range(2):
        api.as_tenant(t, "PUT", f"{DOCS}/{d}/legal-hold", {"reason": "case"})
    for _ in range(2):
        api.as_tenant(t, "DELETE", f"{DOCS}/{d}/legal-hold")
    api.as_tenant(t, "DELETE", f"{DOCS}/{d}")
    h = {"Idempotency-Key": "doc-sec-1"}
    a = api.as_tenant(t, "POST", f"{DOCS}/{d}/restore", {}, h).json()
    b = api.as_tenant(t, "POST", f"{DOCS}/{d}/restore", {}, h).json()
    assert a == b
    seen = [x["action"] for x in audit_rows(api, t)]
    assert seen.count("document.legal_hold_placed") == 1 and seen.count("document.legal_hold_released") == 1 and seen.count("document.restored") == 1


def test_TC_DOC01_011_S04_a_refused_request_is_recorded_as_refused_and_changes_nothing(api):
    t = api.make_tenant()["id"]
    d = make(api, t)
    for op in BODY_OPS:
        api.as_tenant(t, op[1], op[2].replace("{id}", d), {"extra": 1})
    api.as_tenant(t, "PUT", f"{DOCS}/{d}/legal-hold", {})
    assert_error(api.as_tenant(t, "DELETE", f"{DOCS}/{d}"), 409, "LEGAL_HOLD")
    rows = audit_rows(api, t)
    seen = [x["action"] for x in rows]
    assert seen.count("document.refused") == len(BODY_OPS) + 1
    assert "document.deleted" not in seen and "document.restored" not in seen
    assert all(set(x["detail"]) <= {"code", "operation", "reason"} for x in rows if x["action"] == "document.refused")
    assert api.as_tenant(t, "GET", f"{DOCS}/{d}").status_code == 200


def test_TC_DOC01_011_S04_the_storage_secret_is_never_returned_or_recorded(api):
    s3 = backend(api, "s3")
    body = {"settings": {"region": "ap-south-1", "bucket": "docs-bucket"}, "secret": SECRET}
    r = api.as_admin("PATCH", f"{STORAGE}/{s3}", body)
    assert r.status_code == 200 and r.json()["data"]["has_secret"] is True
    texts = [r.text, api.as_admin("GET", STORAGE + "?limit=100").text, api.as_admin("POST", f"{STORAGE}/{s3}/test").text, api.as_admin("GET", "/api/v1/audit/events?limit=100").text]
    for text in texts:
        assert SECRET not in text
    assert api.as_admin("PATCH", f"{STORAGE}/{s3}", {"enabled": False}).status_code == 200


@pytest.mark.parametrize("op", TENANT_OPS + ENGINE_OPS, ids=ids(TENANT_OPS + ENGINE_OPS))
def test_TC_DOC01_011_S04_a_refusal_has_the_standard_shape_and_a_request_id(api, world, op):
    e = call(api, op, None, world["d1"]).json()["error"]
    assert set(e) >= {"code", "message", "request_id"} and e["request_id"]


# The end-to-end flow
def test_TC_DOC01_011_J01_a_document_is_held_deleted_restored_and_versioned_and_nothing_reaches_another_tenant(api):
    a, b = api.make_tenant()["id"], api.make_tenant()["id"]
    d = make(api, a)
    api.as_tenant(a, "PUT", f"{DOCS}/{d}/legal-hold", {"reason": "dispute"})
    assert_error(api.as_tenant(a, "DELETE", f"{DOCS}/{d}"), 409, "LEGAL_HOLD")
    api.as_tenant(a, "DELETE", f"{DOCS}/{d}/legal-hold")
    assert api.as_tenant(a, "DELETE", f"{DOCS}/{d}").status_code == 204
    assert_error(api.as_tenant(a, "GET", f"{DOCS}/{d}"), 404, "NOT_FOUND")
    assert api.as_tenant(a, "POST", f"{DOCS}/{d}/restore", {"comment": "needed again"}).json()["data"]["lifecycle_state"] == "Draft"
    assert add(api, a, d).status_code == 202
    got = api.as_tenant(a, "GET", f"{DOCS}/{d}").json()["data"]
    assert got["version"] == 2 and got["legal_hold"] is False
    assert [v["version"] for v in api.as_tenant(a, "GET", f"{DOCS}/{d}/versions").json()["data"]] == [2, 1]
    for method, path in (("GET", f"{DOCS}/{d}"), ("DELETE", f"{DOCS}/{d}"), ("PUT", f"{DOCS}/{d}/legal-hold"), ("POST", f"{DOCS}/{d}/restore"), ("GET", f"{DOCS}/{d}/versions")):
        assert_error(api.as_tenant(b, method, path, {} if method in ("PUT", "POST") else None), 404, "NOT_FOUND")
    assert not any(x["action"] in ("document.deleted", "document.restored", "document.legal_hold_placed", "document.version_added") for x in audit_rows(api, b))
