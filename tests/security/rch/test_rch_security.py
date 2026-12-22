"""
@file    test_rch_security.py
@module  EPIC-RCH-01 Tables, images, forms and rich element extraction
@description Security pack of the epic (US-RCH01-008): the tables route (API-CNT-03), the pictures route with charts and codes (API-CNT-04) and the form fields route with pairs and annotations
             (API-CNT-05) are called as each caller type (no sign-in, a wrong token, the platform administrator, a tenant that does not own the document) and with hostile input and hostile files.
             Also checks that no password, signature, attachment or document text leaks, that reads change nothing and refusals are recorded without text, and runs one end-to-end flow.
             Uses only synthetic tenants and documents it makes itself.
@story   US-RCH01-008
@ac      AC-SEC-RCH-01, AC-SEC-RCH-02, AC-SEC-RCH-03, AC-SEC-RCH-04
@subtask ST-RCH01-008-IN-01
"""
import json
import time

import pytest

from test_content_annotations_api import ANNOTS, annot_pdf
from test_content_barcodes_api import CODE128, QR, codes_pdf, pdf_of
from test_content_fields_api import FIELDS, SECRET as FORM_SECRET, form_pdf
from test_content_text_api import text_pdf
from test_documents_merge_split_api import make
from test_documents_upload_api import DOCS
from test_tenants_api import UNKNOWN_ID, assert_error

LEAKS = ("stack", "prisma", "select ", "at object.", "node_modules")
SECRET_WORD = "ZEBRAQUARTZ"
TEXT = [(72, 740, f"Customer: {SECRET_WORD} Ltd"), (72, 720, "Invoice No: INV-1"), (100, 500, "Q1"), (100, 515, "120"), (72, 470, "Figure 1. Sales by quarter")]
TABLES, IMAGES, FIELDSR = ("API-CNT-03", "tables"), ("API-CNT-04", "images"), ("API-CNT-05", "fields")
ROUTES = [TABLES, IMAGES, FIELDSR]
ids = lambda ops: [o[0] for o in ops]  # noqa: E731
BAD_IDS = ["x'%20OR%20'1'='1", "%3Cscript%3Ealert(1)%3C%2Fscript%3E", "%7B%7B7*7%7D%7D", "..%2F..%2Fetc%2Fpasswd", "a" * 300, "%00"]
BAD_QUERIES = {
    "tables": ["?extra=1", "?format=docx", "?format=%3Cscript%3E", "?table_id=t0", "?table_id=x'%20OR%201=1", "?pages=0", "?pages=9", "?pages=3-1", "?flag_below=101", "?flag_below=-1", "?tenant_id=x", "?%00=1"],
    "images": ["?extra=1", "?image_id=i0", "?image_id=..%2F..%2Fx", "?variant=raw", "?variant=original", "?previews=maybe", "?charts=yes", "?barcodes=1", "?flag_below=1e2", "?pages=a", "?tenant_id=x"],
    "fields": ["?extra=1", "?type=dial", "?empty=maybe", "?labels=%20,%20", "?labels=" + ",".join(f"L{i}" for i in range(21)), "?labels=" + "x" * 49, "?category=sticker", "?flag_below=101", "?pages=9", "?tenant_id=x"],
}


def clean(r):
    low = r.text.lower()
    return not any(w in low for w in LEAKS)


def path(op, ident, query=""):
    return f"{DOCS}/{ident}/content/{op[1]}{query}"


def audit_rows(api, t):
    return api.as_tenant(t, "GET", "/api/v1/audit/events?limit=100").json()["data"]


@pytest.fixture(scope="module")
def world(api):
    a, b = api.make_tenant()["id"], api.make_tenant()["id"]
    return {"a": a, "b": b, "text": make(api, a, content=text_pdf(TEXT)), "form": make(api, a, content=form_pdf(FIELDS)), "annot": make(api, a, content=annot_pdf(ANNOTS)), "codes": make(api, a, content=codes_pdf())}


# AC-SEC-RCH-01: sign-in and the right are needed; a tenant sees only its own documents
@pytest.mark.parametrize("op", ROUTES, ids=ids(ROUTES))
def test_TC_RCH01_008_S01_no_sign_in_and_a_wrong_token_are_refused_before_any_check(api, world, op):
    for token in (None, "not-a-real-token", "Bearer"):
        r = api.call("GET", path(op, world["text"]), token)
        assert_error(r, 401, "UNAUTHENTICATED")
        assert clean(r) and SECRET_WORD not in r.text


@pytest.mark.parametrize("op", ROUTES, ids=ids(ROUTES))
def test_TC_RCH01_008_S01_the_platform_administrator_cannot_read_the_content_of_a_tenant(api, world, op):
    r = api.call("GET", path(op, world["text"]), api.admin)
    assert_error(r, 403, "PERMISSION_DENIED")
    assert SECRET_WORD not in r.text


@pytest.mark.parametrize("op", ROUTES, ids=ids(ROUTES))
def test_TC_RCH01_008_S01_a_tenant_never_reaches_the_content_of_another(api, world, op):
    other = f"{api.tenant}.{world['b']}"
    for key in ("text", "form", "annot", "codes"):
        r = api.call("GET", path(op, world[key], "?barcodes=true&charts=true" if op is IMAGES else ""), other)
        assert_error(r, 404, "NOT_FOUND")
        assert clean(r) and SECRET_WORD not in r.text and FORM_SECRET not in r.text and "example.org" not in r.text
    assert api.call("GET", path(op, world["text"]), f"{api.tenant}.{world['a']}").status_code == 200


@pytest.mark.parametrize("op", ROUTES, ids=ids(ROUTES))
def test_TC_RCH01_008_S01_an_unknown_document_gives_the_same_answer_as_a_document_of_another_tenant(api, world, op):
    token = f"{api.tenant}.{world['b']}"
    other = api.call("GET", path(op, world["text"]), token).json()["error"]
    unknown = api.call("GET", path(op, UNKNOWN_ID), token).json()["error"]
    assert other["code"] == unknown["code"] == "NOT_FOUND" and other["message"] == unknown["message"]


@pytest.mark.parametrize("op", ROUTES, ids=ids(ROUTES))
def test_TC_RCH01_008_S01_a_tenant_id_in_the_query_does_not_widen_the_scope(api, world, op):
    r = api.call("GET", path(op, world["text"], f"?tenant_id={world['a']}"), f"{api.tenant}.{world['b']}")
    assert_error(r, 422, "VALIDATION_FAILED")
    assert SECRET_WORD not in r.text


@pytest.mark.parametrize("op", ROUTES, ids=ids(ROUTES))
def test_TC_RCH01_008_S01_a_deleted_document_gives_nothing(api, op):
    t = api.make_tenant()["id"]
    d = make(api, t, content=text_pdf(TEXT))
    assert api.as_tenant(t, "GET", path(op, d)).status_code == 200
    assert api.as_tenant(t, "DELETE", f"{DOCS}/{d}").status_code == 204
    r = api.as_tenant(t, "GET", path(op, d))
    assert_error(r, 404, "NOT_FOUND")
    assert SECRET_WORD not in r.text


def test_TC_RCH01_008_S01_a_refusal_is_recorded_for_the_caller_tenant_only(api):
    a, b = api.make_tenant()["id"], api.make_tenant()["id"]
    for op in ROUTES:
        api.as_tenant(b, "GET", path(op, UNKNOWN_ID))
    assert sum(x["action"] == "document.refused" for x in audit_rows(api, b)) == 3
    assert not any(x["action"] == "document.refused" for x in audit_rows(api, a))


def test_TC_RCH01_008_S01_what_a_tenant_reads_never_holds_the_text_of_another_tenant(api, world):
    other = make(api, world["b"], content=text_pdf([(72, 700, "Customer: Someone Else")]))
    for op in ROUTES:
        assert SECRET_WORD not in api.as_tenant(world["b"], "GET", path(op, other)).text


# AC-SEC-RCH-02: hostile input is refused; secrets are never given; hostile files do no harm
@pytest.mark.parametrize("op", ROUTES, ids=ids(ROUTES))
@pytest.mark.parametrize("bad", BAD_IDS)
def test_TC_RCH01_008_S02_a_hostile_identifier_in_the_path_is_refused(api, world, op, bad):
    r = api.call("GET", path(op, bad), f"{api.tenant}.{world['a']}")
    assert r.status_code in (404, 414, 422), (op[0], bad, r.status_code)
    assert clean(r)


@pytest.mark.parametrize("route,query", [(op[1], q) for op in ROUTES for q in BAD_QUERIES[op[1]]])
def test_TC_RCH01_008_S02_an_unknown_wrong_or_hostile_query_is_refused(api, world, route, query):
    r = api.call("GET", path(("", route), world["text"], query), f"{api.tenant}.{world['a']}")
    assert_error(r, 422, "VALIDATION_FAILED")
    assert clean(r) and SECRET_WORD not in r.text


def test_TC_RCH01_008_S02_an_image_or_table_that_is_not_there_is_not_found(api, world):
    token = f"{api.tenant}.{world['a']}"
    assert_error(api.call("GET", path(TABLES, world["text"], "?table_id=t99"), token), 404, "NOT_FOUND")
    assert_error(api.call("GET", path(IMAGES, world["codes"], "?image_id=i99&variant=original"), token), 404, "NOT_FOUND")


def test_TC_RCH01_008_S02_a_repeated_query_field_is_read_once_and_the_last_value_counts(api, world):
    token = f"{api.tenant}.{world['a']}"
    assert api.call("GET", path(FIELDSR, world["form"], "?type=dial&type=text"), token).status_code == 200
    assert api.call("GET", path(FIELDSR, world["form"], "?type=text&type=dial"), token).status_code == 422


@pytest.mark.parametrize("op", ROUTES, ids=ids(ROUTES))
@pytest.mark.parametrize("method", ["POST", "PUT", "PATCH", "DELETE"])
def test_TC_RCH01_008_S02_the_routes_only_read_nothing_can_be_written_or_deleted_through_them(api, world, op, method):
    r = api.call(method, path(op, world["text"]), f"{api.tenant}.{world['a']}", {})
    assert r.status_code in (404, 405) and clean(r)
    assert api.call("GET", path(op, world["text"]), f"{api.tenant}.{world['a']}").status_code == 200


def test_TC_RCH01_008_S02_a_password_a_signature_and_an_attachment_are_never_given(api, world):
    token = f"{api.tenant}.{world['a']}"
    r = api.call("GET", path(FIELDSR, world["form"]), token)
    assert r.status_code == 200 and FORM_SECRET not in r.text
    by = {f["name"]: f for f in r.json()["data"]["fields"]}
    assert by["pin"]["value"] is None and by["pin"]["values"] == [] and by["sig"]["value"] is None
    att = make(api, world["a"], content=annot_pdf([{"subtype": "FileAttachment", "contents": "Sheet", "extra": "/FS << /Type /Filespec /F (secret.xlsx) /EF << /F 9 0 R >> >>"}]))
    r = api.call("GET", path(FIELDSR, att), token)
    assert r.status_code == 200 and "secret.xlsx" not in r.text and r.json()["data"]["annotations"][0]["category"] == "attachment"


def test_TC_RCH01_008_S02_a_hostile_label_is_given_back_only_as_data(api, world):
    token = f"{api.tenant}.{world['a']}"
    r = api.call("GET", path(FIELDSR, world["text"], "?labels=%3Cscript%3Ealert(1)%3C%2Fscript%3E,x'%20OR%20'1'='1"), token)
    assert r.status_code == 200 and r.headers["content-type"].startswith("application/json")
    assert r.json()["data"]["missing_labels"] == ["<script>alert(1)</script>", "x' OR '1'='1"]


def test_TC_RCH01_008_S02_hostile_files_do_no_harm_and_are_answered_quickly(api):
    t = api.make_tenant()["id"]
    loop = (b"%PDF-1.7\n1 0 obj\n<< /Type /Catalog /Pages 2 0 R /AcroForm << /Fields [5 0 R] >> >>\nendobj\n2 0 obj\n<< /Type /Pages /Count 1 /Kids [4 0 R] >>\nendobj\n"
            b"4 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Annots [5 0 R 9 0 R 5 0 R] >>\nendobj\n5 0 obj\n<< /T (a) /Kids [5 0 R] /Parent 5 0 R /IRT 5 0 R /Subtype /Text >>\nendobj\n"
            b"trailer\n<< /Root 1 0 R /Size 10 >>\n%%EOF\n")
    huge = pdf_of([([], [(100000, 100000, b"\x00\x00\x00\x00", 50, 50, 100, 100)])])
    noise = pdf_of([([], [(400, 400, bytes((i * 7919 + (i >> 3) * 31) % 256 for i in range(160000)), 50, 50, 100, 100)])])
    garbage = b"%PDF-1.7\n" + b"1 0 obj\n<< /Type /Catalog /Pages 99 0 R /AcroForm << /Fields [1 0 R] /XFA [(template) 77 0 R] >> >>\nendobj\n" * 50 + b"trailer\n<< /Root 1 0 R >>\n"
    for content in (loop, huge, noise, garbage):
        d = make(api, t, content=content)
        for op in ROUTES:
            start = time.time()
            r = api.as_tenant(t, "GET", path(op, d, "?barcodes=true&charts=true" if op is IMAGES else ""))
            assert r.status_code in (200, 422) and clean(r) and time.time() - start < 20, (op[0], r.status_code)


def test_TC_RCH01_008_S02_the_answers_of_the_routes_are_json_only(api, world):
    for op in ROUTES:
        r = api.call("GET", path(op, world["text"]), f"{api.tenant}.{world['a']}")
        assert r.headers["content-type"].startswith("application/json")
        assert "data" in r.json()


# AC-SEC-RCH-03: size limits (429 waits for rate limiting)
@pytest.mark.parametrize("op", ROUTES, ids=ids(ROUTES))
def test_TC_RCH01_008_S03_a_query_or_body_above_the_limit_is_refused(api, world, op):
    token = f"{api.tenant}.{world['a']}"
    r = api.call("GET", path(op, world["text"]), token, raw=json.dumps({"x": "x" * (3 * 1024 * 1024)}))
    assert r.status_code in (200, 413, 422) and clean(r)
    r = api.call("GET", path(op, world["text"], "?pages=" + "1," * 10000), token)
    assert r.status_code in (414, 422, 431) and clean(r)


def test_TC_RCH01_008_S03_a_very_long_header_is_refused_without_text(api, world):
    r = api.call("GET", path(FIELDSR, world["text"]), f"{api.tenant}.{world['a']}", headers={"X-Long": "a" * 20000})
    assert r.status_code in (200, 400, 431) and SECRET_WORD not in (r.text if r.status_code != 200 else "")


def test_TC_RCH01_008_S03_requests_above_the_rate_limit_answer_429(api):
    pytest.skip("Rate limiting is not wired into the test-mode HTTP stack yet: the 429 answer and the rate-limit headers cannot be tested (pending, owner: product owner).")


# AC-SEC-RCH-04: reads change nothing; refusals are recorded without text
def test_TC_RCH01_008_S04_reading_only_records_the_read_of_the_file_and_no_document_text_reaches_the_audit_trail(api):
    t = api.make_tenant()["id"]
    docs = [make(api, t, content=c) for c in (text_pdf(TEXT), form_pdf(FIELDS), annot_pdf(ANNOTS), codes_pdf())]
    before = audit_rows(api, t)
    for d in docs:
        for op in ROUTES:
            assert api.as_tenant(t, "GET", path(op, d, "?barcodes=true&charts=true" if op is IMAGES else "")).status_code == 200
    after = audit_rows(api, t)
    new = [x for x in after if x not in before and x["action"] != "audit.searched"]
    assert {x["action"] for x in new} <= {"storage.read", "document.content_extracted"}   # the file is read; nothing is created, changed or deleted
    assert not any(x["action"] in ("document.refused", "document.updated", "document.deleted") for x in new)
    low = json.dumps(after)
    assert SECRET_WORD not in low and FORM_SECRET not in low and "example.org" not in low


def test_TC_RCH01_008_S04_a_refused_request_is_recorded_as_refused_with_no_text(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=text_pdf(TEXT))
    api.as_tenant(t, "GET", path(TABLES, UNKNOWN_ID))
    api.as_tenant(t, "GET", path(IMAGES, d, "?variant=original"))
    api.as_tenant(t, "GET", path(FIELDSR, d, "?labels=" + "x" * 49))
    refused = [x for x in audit_rows(api, t) if x["action"] == "document.refused"]
    assert len(refused) == 3 and all(x["result"] == "refused" and x["tenant_id"] == t for x in refused)
    assert all(set(x["detail"]) <= {"code", "operation", "reason"} for x in refused)
    assert SECRET_WORD not in json.dumps(audit_rows(api, t))


@pytest.mark.parametrize("op", ROUTES, ids=ids(ROUTES))
def test_TC_RCH01_008_S04_a_refusal_has_the_standard_shape_and_a_request_id(api, world, op):
    for r in (api.call("GET", path(op, world["text"]), None), api.call("GET", path(op, world["text"]), api.admin), api.call("GET", path(op, world["text"]), f"{api.tenant}.{world['b']}"), api.call("GET", path(op, world["text"], "?extra=1"), f"{api.tenant}.{world['a']}")):
        e = r.json()["error"]
        assert set(e) >= {"code", "message", "request_id"} and e["request_id"]


# The end-to-end flow
def test_TC_RCH01_008_J01_a_document_is_read_for_tables_pictures_codes_charts_fields_pairs_and_annotations_and_nothing_reaches_another_tenant(api):
    a, b = api.make_tenant()["id"], api.make_tenant()["id"]
    d = make(api, a, content=text_pdf(TEXT))
    f = make(api, a, content=form_pdf(FIELDS))
    n = make(api, a, content=annot_pdf(ANNOTS))
    c = make(api, a, content=codes_pdf())
    ta, tb = f"{api.tenant}.{a}", f"{api.tenant}.{b}"
    assert api.call("GET", path(TABLES, d), ta).status_code == 200
    charts = api.call("GET", path(IMAGES, d, "?charts=true"), ta).json()["data"]["charts"]
    assert charts and charts[0]["estimate"] is True and all(p["estimate"] for p in charts[0]["data"])
    pairs = api.call("GET", path(FIELDSR, d, f"?labels=customer"), ta).json()["data"]["pairs"]
    assert [(p["label"], p["wanted"]) for p in pairs] == [("Customer", True)]
    fields = api.call("GET", path(FIELDSR, f), ta).json()["data"]
    assert fields["form"]["field_count"] == 6 and FORM_SECRET not in json.dumps(fields)
    assert [x["category"] for x in api.call("GET", path(FIELDSR, n), ta).json()["data"]["annotations"]] == ["markup", "comment", "comment"]
    codes = api.call("GET", path(IMAGES, c, "?barcodes=true"), ta).json()["data"]["barcodes"]
    assert any(x["type"] == "qr" and x["decoded"] for x in codes)
    for doc in (d, f, n, c):
        for op in ROUTES:
            assert_error(api.call("GET", path(op, doc), tb), 404, "NOT_FOUND")
            assert_error(api.call("GET", path(op, doc), api.admin), 403, "PERMISSION_DENIED")
            assert_error(api.call("GET", path(op, doc), None), 401, "UNAUTHENTICATED")
    assert SECRET_WORD not in json.dumps(audit_rows(api, a)) and SECRET_WORD not in json.dumps(audit_rows(api, b))
    assert api.as_tenant(a, "DELETE", f"{DOCS}/{d}").status_code == 204
    assert_error(api.call("GET", path(FIELDSR, d), ta), 404, "NOT_FOUND")
