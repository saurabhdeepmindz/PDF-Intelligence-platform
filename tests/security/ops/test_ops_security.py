"""
@file    test_ops_security.py
@module  EPIC-OPS-01 PDF core operations
@description Security pack of the epic (US-OPS01-010): every operation of the epic (merge, split, pages, compress, watermark, protect, flatten, outline, PDF/A, page pictures and the operation
             status route) is called as each caller type (no sign-in, a wrong token, the platform administrator, a tenant that does not own the record) and with hostile input. Also checks that
             passwords, images and hostile text are never recorded, that a refused request is never queued, and runs one end-to-end flow. Uses only the synthetic tenants it makes itself.
@story   US-OPS01-010
@ac      AC-SEC-OPS-01, AC-SEC-OPS-02, AC-SEC-OPS-03, AC-SEC-OPS-04
@subtask ST-OPS01-010-IN-01
"""
import base64
import json

import pytest

from test_documents_merge_split_api import MERGE, make
from test_documents_upload_api import DOCS
from test_documents_validation_api import WITH_SCRIPT, send
from test_tenants_api import UNKNOWN_ID, assert_error

LEAKS = ("stack", "prisma", "select ", "at object.", "node_modules")
HOSTILE = ["x'; DROP TABLE documents;--", "<script>alert(1)</script>", "{{7*7}}", "a\r\nX-Injected: 1", "A" * 5000]
BAD_IDS = ["x'%20OR%20'1'='1", "%3Cscript%3Ealert(1)%3C%2Fscript%3E", "%7B%7B7*7%7D%7D", "..%2F..%2Fetc%2Fpasswd", "a" * 300, "%00"]
SECRET = "Tr0ub4dor&3-secret"
PNG = base64.b64encode(bytes([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]) + b"hostile-image-bytes").decode()
# (contract id, method, path template with {id}, valid body)
OPS = [
    ("API-DOC-19", "POST", DOCS + "/{id}/operations/split", {"mode": "every_pages", "every_pages": 2}),
    ("API-DOC-20", "POST", DOCS + "/{id}/operations/pages", {"steps": [{"action": "rotate", "pages": ["1"], "degrees": 90}]}),
    ("API-DOC-21", "POST", DOCS + "/{id}/operations/compress", {"quality": "medium"}),
    ("API-DOC-22", "POST", DOCS + "/{id}/operations/watermark", {"stamps": [{"kind": "text_watermark", "text": "DRAFT"}]}),
    ("API-DOC-23", "POST", DOCS + "/{id}/operations/protect", {"action": "decrypt", "password": SECRET}),
    ("API-DOC-24", "POST", DOCS + "/{id}/operations/flatten", {"actions": ["flatten_forms"]}),
    ("API-DOC-25", "PUT", DOCS + "/{id}/outline", {"bookmarks": [{"title": "Intro", "page": 1}]}),
    ("API-DOC-37", "POST", DOCS + "/{id}/operations/pdfa", {"level": "2b"}),
    ("API-DOC-17", "GET", DOCS + "/{id}/pages/1/image", None),
]
ids = lambda ops: [o[0] for o in ops]  # noqa: E731
WRITES = [o for o in OPS if o[1] != "GET"]
MERGE_OP = ("API-DOC-18", "POST", MERGE, None)
STATUS_OP = ("API-DOC-36", "GET", DOCS + "/operations/{id}", None)
EVERY = OPS + [MERGE_OP, STATUS_OP]


def clean(r):
    low = r.text.lower()
    return not any(w in low for w in LEAKS)


def call(api, op, token, ident=UNKNOWN_ID, body="default"):
    b = op[3] if body == "default" else body
    if op[0] == "API-DOC-18" and b is None:
        b = {"document_ids": [ident, ident[:-1] + "1"]}
    return api.call(op[1], op[2].replace("{id}", ident), token, b)


def audit_rows(api, t):
    return api.as_tenant(t, "GET", "/api/v1/audit/events?limit=100").json()["data"]


@pytest.fixture(scope="module")
def world(api):
    a, b = api.make_tenant()["id"], api.make_tenant()["id"]
    d1, d2 = make(api, a, 9), make(api, a, 9)
    bad = send(api, a, WITH_SCRIPT).json()["data"]["document_id"]
    job = api.as_tenant(a, "POST", DOCS + f"/{d1}/operations/compress", {"quality": "low"}).json()["data"]["job_id"]
    return {"a": a, "b": b, "d1": d1, "d2": d2, "bad": bad, "job": job}


# AC-SEC-OPS-01: sign-in and the right are needed
@pytest.mark.parametrize("op", EVERY, ids=ids(EVERY))
def test_TC_OPS01_010_S01_no_sign_in_and_a_wrong_token_are_refused_before_any_check(api, world, op):
    for token in (None, "not-a-real-token", "Bearer"):
        r = call(api, op, token, world["d1"])
        assert_error(r, 401, "UNAUTHENTICATED")
        assert clean(r)


@pytest.mark.parametrize("op", EVERY, ids=ids(EVERY))
def test_TC_OPS01_010_S01_the_platform_administrator_cannot_use_a_tenant_operation(api, world, op):
    assert_error(call(api, op, api.admin, world["d1"]), 403, "PERMISSION_DENIED")


@pytest.mark.parametrize("op", OPS, ids=ids(OPS))
def test_TC_OPS01_010_S01_a_tenant_never_reaches_the_document_of_another(api, world, op):
    r = call(api, op, f"{api.tenant}.{world['b']}", world["d1"])
    assert_error(r, 404, "NOT_FOUND")
    assert clean(r)


def test_TC_OPS01_010_S01_merge_and_the_operation_route_do_not_cross_tenants(api, world):
    assert_error(api.as_tenant(world["b"], "POST", MERGE, {"document_ids": [world["d1"], world["d2"]]}), 404, "NOT_FOUND")
    assert_error(api.as_tenant(world["b"], "GET", DOCS + f"/operations/{world['job']}"), 404, "NOT_FOUND")
    assert api.as_tenant(world["a"], "GET", DOCS + f"/operations/{world['job']}").json()["data"]["kind"] == "compress"
    assert_error(api.as_tenant(world["a"], "GET", DOCS + f"/operations/{UNKNOWN_ID}"), 404, "NOT_FOUND")


@pytest.mark.parametrize("op", WRITES, ids=ids(WRITES))
def test_TC_OPS01_010_S01_a_tenant_id_in_the_body_does_not_widen_the_scope(api, world, op):
    r = api.as_tenant(world["a"], op[1], op[2].replace("{id}", world["d1"]), {**op[3], "tenant_id": world["b"]})
    assert_error(r, 422, "VALIDATION_FAILED")


def test_TC_OPS01_010_S01_a_refusal_is_recorded_for_the_caller_tenant_only(api):
    a, b = api.make_tenant()["id"], api.make_tenant()["id"]
    api.as_tenant(b, "POST", DOCS + f"/{UNKNOWN_ID}/operations/compress", {"quality": "low"})
    assert any(x["action"] == "document.refused" for x in audit_rows(api, b))
    assert not any(x["action"] == "document.refused" for x in audit_rows(api, a))


# AC-SEC-OPS-02: hostile input is refused or kept as plain text; nothing is stored
@pytest.mark.parametrize("op", OPS, ids=ids(OPS))
@pytest.mark.parametrize("bad", BAD_IDS)
def test_TC_OPS01_010_S02_a_hostile_identifier_in_the_path_is_refused(api, world, op, bad):
    r = api.as_tenant(world["a"], op[1], op[2].replace("{id}", bad), op[3])
    assert r.status_code in (404, 414, 422), (op[0], bad, r.status_code)
    assert clean(r)


@pytest.mark.parametrize("op", WRITES, ids=ids(WRITES))
def test_TC_OPS01_010_S02_an_unknown_field_and_a_wrong_type_are_refused_and_nothing_is_queued(api, op):
    t = api.make_tenant()["id"]
    d = make(api, t, 9)
    for body in ({**op[3], "extra": 1}, ["not", "an", "object"], "text", 7):
        r = api.as_tenant(t, op[1], op[2].replace("{id}", d), body)
        assert_error(r, 422, "VALIDATION_FAILED")
        assert clean(r)
    assert not any(x["action"].startswith("document.") and x["action"].endswith("_requested") for x in audit_rows(api, t))


@pytest.mark.parametrize("text", HOSTILE)
def test_TC_OPS01_010_S02_hostile_text_in_a_stamp_or_a_title_is_kept_as_plain_text_or_refused_and_never_echoed(api, world, text):
    for op, body in ((OPS[3], {"stamps": [{"kind": "text_watermark", "text": text}]}), (OPS[5], {"actions": ["flatten_forms"], "title": text}), (OPS[7], {"level": "1b", "title": text})):
        r = api.as_tenant(world["a"], op[1], op[2].replace("{id}", world["d1"]), body)
        assert r.status_code in (202, 422) and clean(r), (op[0], text[:20], r.status_code)
        assert "X-Injected" not in r.headers
        assert "DROP TABLE" not in json.dumps(audit_rows(api, world["a"]))


def test_TC_OPS01_010_S02_wrong_values_are_refused_naming_the_field(api, world):
    d = world["d1"]
    cases = [(OPS[0], {"mode": "every_pages", "every_pages": 0}), (OPS[0], {"mode": "ranges", "ranges": ["1-99"]}), (OPS[1], {"steps": [{"action": "rotate", "pages": ["1"], "degrees": 45}]}),
             (OPS[2], {"quality": "extreme"}), (OPS[3], {"stamps": [{"kind": "text_watermark", "text": "x", "colour": "red"}]}), (OPS[3], {"stamps": [{"kind": "text_watermark", "text": "{name}"}]}),
             (OPS[4], {"action": "encrypt", "user_password": "abc"}), (OPS[5], {"actions": ["shred"]}), (OPS[6], {"bookmarks": [{"title": "a", "page": 500}]}), (OPS[7], {"level": "4u"}),
             (OPS[8], None)]
    for op, body in cases[:-1]:
        assert_error(api.as_tenant(world["a"], op[1], op[2].replace("{id}", d), body), 422, "VALIDATION_FAILED")
    for q in ("?format=gif", "?dpi=500", "?thumbnail=yes", "?x=1"):
        assert_error(api.as_tenant(world["a"], "GET", f"{DOCS}/{d}/pages/1/image{q}"), 422, "VALIDATION_FAILED")
    assert_error(api.as_tenant(world["a"], "GET", f"{DOCS}/{d}/pages/x/image"), 422, "VALIDATION_FAILED")
    assert_error(api.as_tenant(world["a"], "POST", MERGE, {"document_ids": [d]}), 422, "VALIDATION_FAILED")


@pytest.mark.parametrize("op", OPS, ids=ids(OPS))
def test_TC_OPS01_010_S02_a_quarantined_file_cannot_be_used_in_any_operation(api, world, op):
    r = api.as_tenant(world["a"], op[1], op[2].replace("{id}", world["bad"]), op[3])
    assert_error(r, 422, "VALIDATION_FAILED")


def test_TC_OPS01_010_S02_a_quarantined_file_cannot_be_merged_and_the_documents_stay_as_they_were(api, world):
    before = api.as_tenant(world["a"], "GET", f"{DOCS}/{world['d1']}/status").json()["data"]
    assert_error(api.as_tenant(world["a"], "POST", MERGE, {"document_ids": [world["d1"], world["bad"]]}), 422, "VALIDATION_FAILED")
    assert api.as_tenant(world["a"], "GET", f"{DOCS}/{world['d1']}/status").json()["data"] == before


def test_TC_OPS01_010_S02_an_image_that_is_not_an_image_or_is_too_large_is_refused(api, world):
    path = DOCS + f"/{world['d1']}/operations/watermark"
    fake = base64.b64encode(b"MZ\x90\x00 an executable").decode()
    big = base64.b64encode(bytes([0x89, 0x50, 0x4E, 0x47]) + b"0" * (600 * 1024)).decode()
    for img in (fake, "not base64!"):
        assert_error(api.as_tenant(world["a"], "POST", path, {"stamps": [{"kind": "image_watermark", "image_data": img}]}), 422, "VALIDATION_FAILED")
    # Finding: the JSON body limit of the server is 64 KB, so an image of the 512 KB the rules allow never reaches the rules; it is refused with 413 first.
    r = api.as_tenant(world["a"], "POST", path, {"stamps": [{"kind": "image_watermark", "image_data": big}]})
    assert_error(r, 413, "PAYLOAD_TOO_LARGE")


# AC-SEC-OPS-03: size limits (429 waits for rate limiting)
@pytest.mark.parametrize("op", WRITES, ids=ids(WRITES))
def test_TC_OPS01_010_S03_a_body_above_the_limit_is_refused(api, world, op):
    r = api.call(op[1], op[2].replace("{id}", world["d1"]), f"{api.tenant}.{world['a']}", raw=json.dumps({"title": "x" * (3 * 1024 * 1024)}))
    assert r.status_code in (413, 422), (op[0], r.status_code)
    assert clean(r)


def test_TC_OPS01_010_S03_requests_above_the_rate_limit_answer_429(api):
    pytest.skip("Rate limiting is not wired into the test-mode HTTP stack yet: the 429 answer and the rate-limit headers cannot be tested (pending, owner: product owner).")


# AC-SEC-OPS-04: every request and refusal is recorded, without passwords, images or hostile text
def test_TC_OPS01_010_S04_each_accepted_operation_writes_one_audit_entry_with_who_what_when_and_result(api):
    t = api.make_tenant()["id"]
    d = make(api, t, 9)
    other = make(api, t, 9)
    for op in WRITES:
        assert api.as_tenant(t, op[1], op[2].replace("{id}", d), op[3]).status_code == 202, op[0]
    assert api.as_tenant(t, "POST", MERGE, {"document_ids": [d, other]}).status_code == 202
    assert api.as_tenant(t, "GET", f"{DOCS}/{d}/pages/1/image").status_code == 202
    rows = audit_rows(api, t)
    wanted = {"document.split_requested", "document.pages_requested", "document.compress_requested", "document.watermark_requested", "document.protect_requested", "document.flatten_requested",
              "document.outline_requested", "document.pdfa_requested", "document.merge_requested", "document.render_requested"}
    seen = [x["action"] for x in rows]
    assert wanted <= set(seen) and all(seen.count(w) == 1 for w in wanted), seen
    assert all(x["tenant_id"] == t and x["at"] and x["result"] == "success" for x in rows if x["action"] in wanted)


def test_TC_OPS01_010_S04_passwords_images_and_hostile_text_are_never_recorded_or_returned(api):
    t = api.make_tenant()["id"]
    d = make(api, t, 9)
    r = api.as_tenant(t, "POST", DOCS + f"/{d}/operations/protect", {"action": "encrypt", "user_password": SECRET, "owner_password": SECRET + "-owner"})
    job = r.json()["data"]["job_id"]
    api.as_tenant(t, "POST", DOCS + f"/{d}/operations/watermark", {"stamps": [{"kind": "image_watermark", "image_data": PNG}, {"kind": "text_watermark", "text": "x'; DROP TABLE documents;--"}]})
    api.as_tenant(t, "POST", DOCS + f"/{d}/operations/protect", {"action": "decrypt", "password": SECRET + "-bad", "extra": 1})
    text = json.dumps(audit_rows(api, t)) + api.as_tenant(t, "GET", DOCS + f"/operations/{job}").text + r.text
    for secret in (SECRET, "hostile-image-bytes", PNG, "DROP TABLE"):
        assert secret not in text, secret


def test_TC_OPS01_010_S04_a_refused_request_is_recorded_as_refused_and_never_as_requested(api):
    t = api.make_tenant()["id"]
    d = make(api, t, 9)
    for op in WRITES:
        api.as_tenant(t, op[1], op[2].replace("{id}", d), {**op[3], "extra": 1})
    rows = audit_rows(api, t)
    assert not any((x["action"].startswith("document.") and x["action"].endswith("_requested")) for x in rows), sorted({x["action"] for x in rows})
    assert [x["action"] for x in rows].count("document.refused") == len(WRITES)
    assert all(set(x["detail"]) <= {"code", "operation"} for x in rows if x["action"] == "document.refused")


@pytest.mark.parametrize("op", EVERY, ids=ids(EVERY))
def test_TC_OPS01_010_S04_a_refusal_has_the_standard_shape_and_a_request_id(api, world, op):
    e = call(api, op, None, world["d1"]).json()["error"]
    assert set(e) >= {"code", "message", "request_id"} and e["request_id"]


def test_TC_OPS01_010_S04_a_repeat_with_the_same_key_gives_the_first_job_and_one_audit_entry(api):
    t = api.make_tenant()["id"]
    d = make(api, t, 9)
    h = {"Idempotency-Key": "abc-123"}
    a = api.as_tenant(t, "POST", DOCS + f"/{d}/operations/compress", {"quality": "low"}, h).json()
    b = api.as_tenant(t, "POST", DOCS + f"/{d}/operations/compress", {"quality": "low"}, h).json()
    assert a == b
    assert [x["action"] for x in audit_rows(api, t)].count("document.compress_requested") == 1


# The end-to-end flow
def test_TC_OPS01_010_J01_a_tenant_runs_every_operation_on_its_documents_and_nothing_reaches_another_tenant(api):
    a, b = api.make_tenant()["id"], api.make_tenant()["id"]
    d, e = make(api, a, 9), make(api, a, 9)
    before = [api.as_tenant(a, "GET", f"{DOCS}/{x}/status").json()["data"] for x in (d, e)]
    jobs = {}
    for op in WRITES:
        jobs[op[0]] = api.as_tenant(a, op[1], op[2].replace("{id}", d), op[3]).json()["data"]["job_id"]
    jobs["API-DOC-18"] = api.as_tenant(a, "POST", MERGE, {"document_ids": [d, e]}).json()["data"]["job_id"]
    jobs["API-DOC-17"] = api.as_tenant(a, "GET", f"{DOCS}/{d}/pages/all/image?format=webp").json()["data"]["job_id"]
    kinds = {api.as_tenant(a, "GET", f"{DOCS}/operations/{j}").json()["data"]["kind"] for j in jobs.values()}
    assert kinds == {"split", "pages", "compress", "watermark", "protect", "flatten", "outline", "pdfa", "merge", "render"}
    assert [api.as_tenant(a, "GET", f"{DOCS}/{x}/status").json()["data"] for x in (d, e)] == before
    for j in jobs.values():
        assert_error(api.as_tenant(b, "GET", f"{DOCS}/operations/{j}"), 404, "NOT_FOUND")
    assert not any((x["action"].startswith("document.") and x["action"].endswith("_requested")) for x in audit_rows(api, b))
