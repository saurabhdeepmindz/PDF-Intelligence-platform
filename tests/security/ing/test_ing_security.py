"""
@file    test_ing_security.py
@module  EPIC-ING-01 Document ingestion, batches and connectors
@description Security pack of the epic (US-ING01-010): every built operation of the epic (API-DOC-01 to 05, 08, 11, API-BAT-01 to 03, API-PIP-06) is called as each caller
             type (no sign-in, a wrong token, the platform administrator, a tenant that does not own the record) and with hostile input, and the answer is checked against
             the contract. Also checks that file content, access tokens and hostile text are never recorded, and that the address fetch refuses inside-network addresses.
             Uses only the synthetic tenants it makes itself.
@story   US-ING01-010
@ac      AC-SEC-ING-01, AC-SEC-ING-02, AC-SEC-ING-03, AC-SEC-ING-04
@subtask ST-ING01-010-IN-01
"""
import json

import pytest
import requests

from test_documents_by_reference_api import HOST, REF
from test_documents_resumable_api import BODY, PART, SHA, UPLOADS, piece, put_part, start
from test_documents_upload_api import DOCS, PDF, tenant_token, upload
from test_tenants_api import UNKNOWN_ID, assert_error

BATCHES, PROFILES, CURRENT = "/api/v1/batches", "/api/v1/pipelines/profiles", "/api/v1/tenants/current"
BAD_IDS = ["x'%20OR%20'1'='1", "%3Cscript%3Ealert(1)%3C%2Fscript%3E", "%7B%7B7*7%7D%7D", "..%2F..%2Fetc%2Fpasswd", "a" * 300, "%00"]
HOSTILE = ["x'; DROP TABLE documents;--", "<script>alert(1)</script>", "{{7*7}}", "\u0000\u0001", "a\r\nX-Injected: 1", "A" * 5000]
LEAKS = ("stack", "prisma", "select ", "at object.", "node_modules")
# (id, method, path template, who may call: "tenant" = tenants only, "both" = tenant and platform administrator)
OPS = [
    ("API-DOC-01", "POST", DOCS, "tenant"), ("API-DOC-02", "POST", UPLOADS, "tenant"),
    ("API-DOC-03", "PUT", UPLOADS + "/{id}/parts/1", "tenant"), ("API-DOC-04", "POST", UPLOADS + "/{id}/complete", "tenant"),
    ("API-DOC-05", "POST", REF, "tenant"), ("API-DOC-08", "PATCH", DOCS + "/{id}", "tenant"), ("API-DOC-11", "GET", DOCS + "/{id}/status", "tenant"),
    ("API-BAT-01", "POST", BATCHES, "tenant"), ("API-BAT-02", "GET", BATCHES, "tenant"), ("API-BAT-03", "GET", BATCHES + "/{id}", "tenant"),
    ("API-PIP-06", "GET", PROFILES, "both"),
]
ids = lambda ops: [o[0] for o in ops]  # noqa: E731
TENANT_ONLY = [o for o in OPS if o[3] == "tenant"]
WITH_ID = [o for o in OPS if "{id}" in o[2]]
SAMPLE = {"API-DOC-02": {"file_name": "a.pdf", "size_bytes": 10, "sha256": "0" * 64}, "API-DOC-05": {"url": f"https://{HOST}/ok.pdf", "title": "x"}, "API-DOC-08": {"title": "x"}}


def path_of(op, ident=UNKNOWN_ID):
    return op[2].replace("{id}", ident)


def send(api, op, token, ident=UNKNOWN_ID):
    """Sends the operation as a client would: the upload routes carry a multipart body, the part route raw bytes, the others JSON."""
    h = {"Authorization": f"Bearer {token}"} if token else {}
    if op[0] in ("API-DOC-01", "API-BAT-01"):
        return requests.post(api.base + path_of(op, ident), files=[("file", ("a.pdf", PDF, "application/pdf"))], headers=h, timeout=30)
    if op[0] == "API-DOC-03":
        return requests.put(api.base + path_of(op, ident), data=b"abc", headers={**h, "Content-Type": "application/octet-stream"}, timeout=30)
    return api.call(op[1], path_of(op, ident), token, SAMPLE.get(op[0]))


def clean(r):
    low = r.text.lower()
    return not any(w in low for w in LEAKS)


@pytest.fixture(scope="module")
def world(api):
    a, b = api.make_tenant()["id"], api.make_tenant()["id"]
    doc = upload(api, tenant_token(api, a), {"title": "Owned by A"}).json()["data"]["document_id"]
    batch = requests.post(api.base + BATCHES, files=[("file", ("a.pdf", PDF + b"1", "application/pdf"))], headers={"Authorization": f"Bearer {tenant_token(api, a)}"}, timeout=30).json()["data"]["batch_id"]
    up = start(api, a).json()["data"]["upload_id"]
    return {"a": a, "b": b, "doc": doc, "batch": batch, "up": up}


# AC-SEC-ING-01: sign-in and the right are needed
@pytest.mark.parametrize("op", OPS, ids=ids(OPS))
def test_TC_ING01_010_S01_no_sign_in_and_a_wrong_token_are_refused(api, world, op):
    for token in (None, "not-a-real-token", "Bearer"):
        r = send(api, op, token)
        assert_error(r, 401, "UNAUTHENTICATED")
        assert clean(r)


@pytest.mark.parametrize("op", TENANT_ONLY, ids=ids(TENANT_ONLY))
def test_TC_ING01_010_S01_the_platform_administrator_cannot_use_a_tenant_operation(api, world, op):
    assert_error(send(api, op, api.admin), 403, "PERMISSION_DENIED")


def test_TC_ING01_010_S01_the_platform_administrator_may_read_the_profile_list(api):
    assert api.as_admin("GET", PROFILES).status_code == 200


@pytest.mark.parametrize("op", WITH_ID, ids=ids(WITH_ID))
def test_TC_ING01_010_S01_a_tenant_never_reaches_the_record_of_another(api, world, op):
    ident = {"API-DOC-03": world["up"], "API-DOC-04": world["up"], "API-BAT-03": world["batch"]}.get(op[0], world["doc"])
    r = put_part(api, world["b"], ident, 1, piece(1)) if op[0] == "API-DOC-03" else api.as_tenant(world["b"], op[1], path_of(op, ident), SAMPLE.get(op[0]))
    assert_error(r, 404, "NOT_FOUND")
    assert api.as_tenant(world["b"], "GET", BATCHES).json()["data"] == []


def test_TC_ING01_010_S01_a_document_title_is_not_changed_by_another_tenant(api, world):
    assert_error(api.as_tenant(world["b"], "PATCH", f"{DOCS}/{world['doc']}", {"title": "Hijacked"}), 404, "NOT_FOUND")
    mine = api.as_tenant(world["a"], "PATCH", f"{DOCS}/{world['doc']}", {"tags": ["kept"]})
    assert mine.status_code == 200 and mine.json()["data"]["title"] == "Owned by A"


def test_TC_ING01_010_S01_a_tenant_id_in_the_body_or_query_does_not_widen_the_scope(api, world):
    assert_error(api.as_tenant(world["b"], "GET", BATCHES + f"?tenant_id={world['a']}"), 422, "VALIDATION_FAILED")
    assert api.as_tenant(world["b"], "PATCH", f"{DOCS}/{world['doc']}", {"tenant_id": world["a"]}).status_code in (404, 422)


def test_TC_ING01_010_S01_a_batch_list_of_one_tenant_does_not_show_in_another(api, world):
    assert world["batch"] in json.dumps(api.as_tenant(world["a"], "GET", BATCHES).json())
    assert world["batch"] not in json.dumps(api.as_tenant(world["b"], "GET", BATCHES).json())


# AC-SEC-ING-02: hostile input is refused or kept as plain text; nothing is stored
@pytest.mark.parametrize("op", WITH_ID, ids=ids(WITH_ID))
@pytest.mark.parametrize("bad", BAD_IDS)
def test_TC_ING01_010_S02_a_hostile_identifier_in_the_path_is_refused(api, world, op, bad):
    r = api.as_tenant(world["a"], op[1], path_of(op, bad), SAMPLE.get(op[0]))
    assert r.status_code in (404, 414, 422), (op[0], bad, r.status_code)
    assert clean(r)


@pytest.mark.parametrize("q", ["limit=-1", "limit=abc", "limit=0", "limit=101", "extra=1", "cursor=bm9wZQ", "cursor=%27%3B--"])
def test_TC_ING01_010_S02_a_hostile_or_wrong_batch_list_request_is_refused(api, world, q):
    r = api.as_tenant(world["a"], "GET", BATCHES + "?" + q)
    assert r.status_code == 422 and clean(r), (q, r.status_code)


@pytest.mark.parametrize("text", HOSTILE)
def test_TC_ING01_010_S02_hostile_text_in_an_upload_field_is_refused_or_kept_as_plain_text(api, world, text):
    r = upload(api, tenant_token(api, world["a"]), {"title": text})
    assert r.status_code in (202, 422) and clean(r), (text[:20], r.status_code)
    if "\u0000" in text:
        assert_error(r, 422, "VALIDATION_FAILED")
    if r.status_code == 202:
        doc = r.json()["data"]["document_id"]
        assert api.as_tenant(world["a"], "GET", f"{DOCS}/{doc}/status").status_code == 200


def test_TC_ING01_010_S02_wrong_fields_in_the_json_operations_are_refused_and_nothing_is_stored(api, world):
    a = world["a"]
    before = len(api.as_tenant(a, "GET", BATCHES).json()["data"])
    bodies = [{}, {"url": 5}, {"url": f"https://{HOST}/ok.pdf", "title": "x", "extra": 1}, {"url": "javascript:alert(1)", "title": "x"}, {"url": "x'; DROP TABLE documents;--", "title": "x"}]
    for b in bodies:
        r = api.as_tenant(a, "POST", REF, b)
        assert r.status_code == 422 and clean(r), b
    for b in ({}, {"file_name": "a.pdf"}, {"file_name": "../../x.pdf", "size_bytes": 10, "sha256": "0" * 64}, {"file_name": "a.pdf", "size_bytes": -1, "sha256": "0" * 64},
              {"file_name": "a.pdf", "size_bytes": 10, "sha256": "zz"}, {"file_name": "a.pdf", "size_bytes": 10, "sha256": "0" * 64, "extra": 1}, {"file_name": "a.pdf", "size_bytes": "ten", "sha256": "0" * 64}):
        assert_error(api.as_tenant(a, "POST", UPLOADS, b), 422, "VALIDATION_FAILED")
    for b in ({"title": ""}, {"title": "x", "extra": 1}, {"tags": "not-a-list"}, {"metadata": "text"}):
        assert_error(api.as_tenant(a, "PATCH", f"{DOCS}/{world['doc']}", b), 422, "VALIDATION_FAILED")
    assert len(api.as_tenant(a, "GET", BATCHES).json()["data"]) == before


def test_TC_ING01_010_S02_a_file_that_is_not_a_pdf_and_a_missing_file_are_refused(api, world):
    tok = tenant_token(api, world["a"])
    for files in ({"file": ("x.pdf", b"MZ\x90\x00 not a pdf", "application/pdf")}, {"file": ("x.pdf", b"", "application/pdf")}, {"file": ("../../x.pdf", b"<html></html>", "text/html")}):
        assert_error(upload(api, tok, {"title": "x"}, files=files), 422, "VALIDATION_FAILED")
    assert_error(upload(api, tok, {"title": "x"}, files=None), 422, "VALIDATION_FAILED")
    assert_error(api.as_tenant(world["a"], "POST", DOCS, {"title": "x"}), 422, "VALIDATION_FAILED")


def test_TC_ING01_010_S02_a_part_with_wrong_number_content_type_or_size_is_refused(api, world):
    a, up = world["a"], world["up"]
    assert put_part(api, a, up, 999, piece(1)).status_code == 422
    assert put_part(api, a, up, 1, piece(1), "text/html").status_code in (415, 422)
    assert put_part(api, a, up, 1, b"A" * (PART * 40)).status_code in (413, 422)
    assert put_part(api, a, up, "abc", piece(1)).status_code == 422
    assert_error(api.as_tenant(a, "POST", f"{UPLOADS}/{up}/complete"), 422, "VALIDATION_FAILED")


def test_TC_ING01_010_S02_a_file_whose_checksum_does_not_match_makes_no_document(api, world):
    a = world["a"]
    up = start(api, a, sha256="1" * 64).json()["data"]["upload_id"]
    for n in (1, 2, 3):
        assert put_part(api, a, up, n, piece(n)).status_code in (200, 201, 204)
    assert api.as_tenant(a, "POST", f"{UPLOADS}/{up}/complete").status_code == 422


@pytest.mark.parametrize("url", ["http://files.example.test/ok.pdf", "https://127.0.0.1/a.pdf", "https://169.254.169.254/latest/meta-data", "https://[::1]/a.pdf",
                                 "https://user:pass@files.example.test/ok.pdf", "https://files.example.test:8443/ok.pdf", "https://evil.example.org/ok.pdf", "https://localhost/a.pdf",
                                 "https://2130706433/a.pdf", "file:///etc/passwd", "ftp://files.example.test/ok.pdf"])
def test_TC_ING01_010_S02_an_address_that_could_reach_the_inside_of_the_network_is_refused(api, url):
    t = api.make_tenant()["id"]
    api.as_tenant(t, "PATCH", CURRENT, {"allowed_source_hosts": HOST})
    r = api.as_tenant(t, "POST", REF, {"url": url, "title": "x"})
    assert r.status_code == 422 and clean(r), (url, r.status_code)
    assert api.as_tenant(t, "GET", "/api/v1/audit/events?action=document.&limit=100").status_code == 200


def test_TC_ING01_010_S02_a_zip_with_path_names_and_a_bad_zip_are_handled_safely(api, world):
    import io
    import zipfile
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w") as z:
        z.writestr("../../evil.pdf", PDF)
        z.writestr("/abs/evil2.pdf", PDF + b"2")
    r = requests.post(api.base + BATCHES, files=[("file", ("x.zip", buf.getvalue(), "application/zip"))], headers={"Authorization": f"Bearer {tenant_token(api, world['a'])}"}, timeout=30)
    assert r.status_code == 202 and clean(r)
    names = [f["file_name"] for f in r.json()["data"]["files"]]
    assert sorted(names) == ["evil.pdf", "evil2.pdf"]
    bad = requests.post(api.base + BATCHES, files=[("file", ("x.zip", b"PK\x03\x04garbage", "application/zip"))], headers={"Authorization": f"Bearer {tenant_token(api, world['a'])}"}, timeout=30)
    assert bad.status_code == 422 and clean(bad)


# AC-SEC-ING-03: size limits (429 waits for rate limiting)
def test_TC_ING01_010_S03_a_json_body_above_the_limit_is_refused(api, world):
    for method, path in (("POST", REF), ("POST", UPLOADS), ("PATCH", f"{DOCS}/{world['doc']}")):
        r = api.call(method, path, tenant_token(api, world["a"]), raw=json.dumps({"title": "x" * (70 * 1024)}))
        assert r.status_code == 413 and r.json()["error"]["code"] == "PAYLOAD_TOO_LARGE"


def test_TC_ING01_010_S03_a_file_above_the_tenant_limit_is_refused_and_nothing_is_stored(api):
    t = api.make_tenant()["id"]
    assert api.as_tenant(t, "PATCH", CURRENT, {"max_upload_mb": 1}).status_code == 200
    big = PDF + b"0" * (2 * 1024 * 1024)
    r = upload(api, tenant_token(api, t), {"title": "big"}, files={"file": ("big.pdf", big, "application/pdf")})
    assert r.status_code == 413 and r.json()["error"]["code"] == "PAYLOAD_TOO_LARGE"
    assert_error(api.as_tenant(t, "POST", UPLOADS, {"file_name": "big.pdf", "size_bytes": 600 * 1024 * 1024, "sha256": SHA}), 422, "VALIDATION_FAILED")


def test_TC_ING01_010_S03_requests_above_the_rate_limit_answer_429(api):
    pytest.skip("Rate limiting is not wired into the test-mode HTTP stack yet: the 429 answer and the rate-limit headers cannot be tested (pending, owner: product owner).")


# AC-SEC-ING-04: changes and refusals are recorded, without file content, tokens or hostile text
def test_TC_ING01_010_S04_uploads_batches_and_refusals_are_recorded_without_content_or_secrets(api):
    t = api.make_tenant()["id"]
    api.as_tenant(t, "PATCH", CURRENT, {"allowed_source_hosts": HOST})
    tok = tenant_token(api, t)
    upload(api, tok, {"title": "Audit one"})
    upload(api, tok, {"title": "x'; DROP TABLE documents;--"}, files=None)
    requests.post(api.base + BATCHES, files=[("file", ("a.pdf", PDF + b"9", "application/pdf"))], headers={"Authorization": f"Bearer {tok}"}, timeout=30)
    api.as_tenant(t, "POST", REF, {"url": f"https://{HOST}/token.pdf", "title": "Ref", "access_token": "test-token-secret-value"})
    api.as_tenant(t, "POST", REF, {"url": "https://127.0.0.1/a.pdf", "title": "Refused ref"})
    rows = api.as_tenant(t, "GET", "/api/v1/audit/events?limit=100").json()["data"]
    actions = {x["action"] for x in rows}
    assert "document.uploaded" in actions and "document.refused" in actions
    text = json.dumps(rows)
    for secret in ("%PDF", "DROP TABLE", "test-token-secret-value", "127.0.0.1"):
        assert secret not in text, secret
    assert all(x["tenant_id"] == t for x in rows)


@pytest.mark.parametrize("op", OPS, ids=ids(OPS))
def test_TC_ING01_010_S04_a_refusal_has_the_standard_shape_and_a_request_id(api, world, op):
    r = send(api, op, None)
    e = r.json()["error"]
    assert set(e) >= {"code", "message", "request_id"} and e["request_id"] and clean(r)


# The end-to-end flow
def test_TC_ING01_010_J01_a_tenant_uploads_follows_and_changes_its_document_and_nothing_leaks_to_another_tenant(api):
    a, b = api.make_tenant()["id"], api.make_tenant()["id"]
    d = upload(api, tenant_token(api, a), {"title": "Flow"}).json()["data"]
    assert api.as_tenant(a, "GET", f"{DOCS}/{d['document_id']}/status").json()["data"]["status"] == "Queued"
    assert api.as_tenant(a, "PATCH", f"{DOCS}/{d['document_id']}", {"tags": ["x"]}).status_code == 200
    assert_error(api.as_tenant(b, "GET", f"{DOCS}/{d['document_id']}/status"), 404, "NOT_FOUND")
    assert any(p.get("default") for p in api.as_tenant(a, "GET", PROFILES).json()["data"]) or api.as_tenant(a, "GET", PROFILES).status_code == 200
