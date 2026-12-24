"""
@file    test_generation_api.py
@module  EPIC-GEN-01 Generation, conversion and export
@description Contract tests of the export of structured output (US-GEN01-001): a document of the own tenant is exported as JSON, Markdown, HTML, plain text or DOCX, the file carries the document number and version and the page of each section, can be fetched again, uses the reviewed sections when a review exists, and is never reached by another tenant.
@story   US-GEN01-001
@ac      AC-GEN-01, AC-GEN-02, AC-GEN-03, AC-GEN-04, AC-GEN-05, AC-SEC-GEN-01, AC-SEC-GEN-02, AC-SEC-GEN-04
@subtask ST-GEN01-001-BE-05
"""
import datetime
import io
import json
import struct
import uuid
import zipfile
import zlib

import openpyxl
import requests

from test_documents_merge_split_api import make
from test_documents_upload_api import DOCS, tenant_token
from test_content_images_api import PAGES as PICTURE_PAGES, image_pdf
from test_content_structure_api import CURRENT
from test_content_tables_api import SALES
from test_content_text_api import text_pdf
from test_review_api import H1, REVIEWS, decide, op, opened
from test_tenants_api import UNKNOWN_ID, assert_error

TYPES = {"json": "application/json", "markdown": "text/markdown", "html": "text/html", "text": "text/plain",
         "docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document"}


def export(api, t, d, body):
    return api.as_tenant(t, "POST", f"{DOCS}/{d}/exports", body)


def file_of(api, t, d, e):
    return api.as_tenant(t, "GET", f"{DOCS}/{d}/exports/{e}/file")


def events(api, t, action):
    return [x for x in api.as_tenant(t, "GET", "/api/v1/audit/events?limit=100").json()["data"] if x["action"] == action]


def test_TC_GEN01_001_C01_a_document_is_exported_in_each_format_and_the_file_is_fetched_again(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=H1)
    for fmt, ctype in TYPES.items():
        r = export(api, t, d, {"format": fmt})
        assert r.status_code == 201, r.text
        e = r.json()["data"]
        assert e["document_id"] == d and e["format"] == fmt and e["version"] >= 1 and e["section_count"] >= 2 and e["content_type"] == ctype
        assert e["file_path"] == f"{DOCS}/{d}/exports/{e['id']}/file" and "storage" not in json.dumps(e).lower()
        f = file_of(api, t, d, e["id"])
        assert f.status_code == 200 and f.headers["Content-Type"] == ctype and len(f.content) == e["size_bytes"]
        assert f.headers["Content-Disposition"].startswith("attachment; filename=") and f.headers["X-Content-Type-Options"] == "nosniff"
        body = f.content
        if fmt == "json":
            j = json.loads(body)
            assert j["document"]["id"] == d and j["document"]["version"] == e["version"] and [s["title"] for s in j["sections"]][:2] == ["Fees", "Warranty"]
            assert j["sections"][0]["source"]["page"] == 1
        elif fmt == "docx":
            z = zipfile.ZipFile(io.BytesIO(body))
            assert z.testzip() is None
            xml = z.read("word/document.xml").decode("utf8")
            assert "Fees" in xml and "Warranty" in xml and d in xml
        else:
            assert d.encode() in body and b"Fees" in body and b"Warranty" in body
    assert len(events(api, t, "document.exported")) == 5 and len(events(api, t, "document.export_downloaded")) == 5


def test_TC_GEN01_001_C02_once_a_review_exists_the_reviewed_sections_are_exported_without_removed_ones(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=H1)
    first = export(api, t, d, {"format": "json"}).json()["data"]
    assert first["content_source"] == "structure" and first["review_revision"] is None
    v = api.as_tenant(t, "GET", f"{REVIEWS}/{d}").json()["data"]
    warranty = next(n for n in v["nodes"] if n["title"] == "Warranty")
    assert op(api, t, d, {"base_revision": v["revision"], "operation": "remove", "node_id": warranty["id"]}).status_code == 200
    again = export(api, t, d, {"format": "json"}).json()["data"]
    assert again["content_source"] == "review" and again["review_revision"] >= 2 and again["section_count"] == first["section_count"] - 1
    titles = [s["title"] for s in json.loads(file_of(api, t, d, again["id"]).content)["sections"]]
    assert "Fees" in titles and "Warranty" not in titles


def test_TC_GEN01_001_S01_other_tenants_unknown_ids_no_sign_in_and_bad_bodies_change_nothing(api):
    a, b = api.make_tenant()["id"], api.make_tenant()["id"]
    d, other = make(api, a, content=H1), make(api, a, content=H1 + b"\n% another")
    e = export(api, a, d, {"format": "json"}).json()["data"]
    assert_error(export(api, b, d, {"format": "json"}), 404, "NOT_FOUND")
    assert_error(file_of(api, b, d, e["id"]), 404, "NOT_FOUND")
    for bad in (UNKNOWN_ID, "not-an-id", "..%2F..%2Fetc%2Fpasswd", "%00"):
        assert_error(export(api, a, bad, {"format": "json"}), 404, "NOT_FOUND")
        assert_error(file_of(api, a, d, bad), 404, "NOT_FOUND")
    assert_error(file_of(api, a, other, e["id"]), 404, "NOT_FOUND")
    assert_error(api.call("POST", f"{DOCS}/{d}/exports", None, {"format": "json"}), 401, "UNAUTHENTICATED")
    assert_error(api.call("GET", f"{DOCS}/{d}/exports/{e['id']}/file", None), 401, "UNAUTHENTICATED")
    assert_error(api.as_admin("POST", f"{DOCS}/{d}/exports", {"format": "json"}), 403, "PERMISSION_DENIED")
    for bad in ({}, {"format": "rtf"}, {"format": "JSON"}, {"format": 5}, {"format": "json", "tenant_id": b}, {"format": "json", "path": "../x"}, [], "json"):
        assert_error(export(api, a, d, bad), 422, "VALIDATION_FAILED")
    assert len(events(api, a, "document.exported")) == 1


# ---- US-GEN01-003: convert Office, HTML or images to PDF (API-DOC-27); sub-task ST-GEN01-003-BE-05, AC-GEN-10 to AC-GEN-13

CONVERT = f"{DOCS}/convert"
SUPPORTED = "DOCX, XLSX, PPTX, HTML, PNG, JPEG"


def _zip(files):
    b = io.BytesIO()
    with zipfile.ZipFile(b, "w", zipfile.ZIP_DEFLATED) as z:
        for n, d in files.items():
            z.writestr(n, d)
    return b.getvalue()


def _png(w=8, h=8):
    def chunk(k, d):
        return struct.pack(">I", len(d)) + k + d + struct.pack(">I", zlib.crc32(k + d) & 0xFFFFFFFF)
    rows = (b"\x00" + b"\x40" * (w * 3)) * h
    return b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", w, h, 8, 2, 0, 0, 0)) + chunk(b"IDAT", zlib.compress(rows)) + chunk(b"IEND", b"")


SOURCES = {
    "page.html": ("<html><body><h1>Fee notice</h1><p>Pay by <b>31 March</b></p></body></html>", "HTML"),
    "letter.docx": (_zip({"[Content_Types].xml": "<Types/>", "word/document.xml": "<w:document><w:body><w:p><w:r><w:t>Dear parent</w:t></w:r></w:p></w:body></w:document>"}), "DOCX"),
    "fees.xlsx": (_zip({"xl/workbook.xml": '<workbook><sheets><sheet name="Fees" r:id="rId1"/></sheets></workbook>', "xl/_rels/workbook.xml.rels": '<Relationships><Relationship Id="rId1" Target="worksheets/sheet1.xml"/></Relationships>', "xl/worksheets/sheet1.xml": '<worksheet><sheetData><row r="1"><c r="A1"><v>1200</v></c></row></sheetData></worksheet>'}), "XLSX"),
    "scan.png": (_png(), "PNG"),
}


def convert(api, t, name, data, fields=None, headers=None, token=True):
    parts = [(k, (None, v)) for k, v in (fields or {}).items()]
    if data is not None:
        parts.append(("file", (name, data, "application/octet-stream")))
    h = {"Authorization": f"Bearer {tenant_token(api, t)}"} if token else {}
    return requests.post(api.base + CONVERT, files=parts, headers={**h, **(headers or {})}, timeout=60)


def test_TC_GEN01_003_C01_each_supported_format_becomes_a_pdf_document_with_its_original_name_and_date(api):
    t = api.make_tenant()["id"]
    today = datetime.date.today()
    for name, (data, fmt) in SOURCES.items():
        r = convert(api, t, name, data, {"description": "converted"})
        assert r.status_code == 202, r.text
        a = r.json()["data"]
        assert a["converted_from"] == name and a["source_format"] == fmt and a["pages"] >= 1 and a["document_id"] and a["job_id"]
        d = api.as_tenant(t, "GET", f"{DOCS}/{a['document_id']}")
        assert d.status_code == 200, d.text
        v = d.json()["data"]
        assert v["title"] == name.rsplit(".", 1)[0] and v["description"] == "converted"
        assert v["metadata"]["converted_from"] == name
        assert abs((datetime.date.fromisoformat(v["metadata"]["converted_at"]) - today).days) <= 1
        f = api.as_tenant(t, "GET", f"{DOCS}/{a['document_id']}/file")
        assert f.status_code in (200, 404) and (f.status_code == 404 or f.content.startswith(b"%PDF-"))
    ev = [x for x in api.as_tenant(t, "GET", "/api/v1/audit/events?limit=100").json()["data"] if x["action"] == "document.converted"]
    assert len(ev) == 4 and "letter" not in json.dumps(ev) and "Dear parent" not in json.dumps(ev)


def test_TC_GEN01_003_C02_a_format_that_is_not_supported_is_refused_naming_it_and_nothing_is_kept(api):
    t = api.make_tenant()["id"]
    r = convert(api, t, "notes.txt", b"plain text")
    body = assert_error(r, 422, "VALIDATION_FAILED")
    assert body["fields"][0]["name"] == "file" and "TXT" in body["fields"][0]["message"] and SUPPORTED in body["fields"][0]["message"]
    for name, data in (("old.doc", b"\xd0\xcf\x11\xe0" + b"\x00" * 20), ("a.pdf", b"%PDF-1.7\n%%EOF\n"), ("broken.png", _png()[:40]), ("empty.docx", b""), ("x.zip", _zip({"a.txt": "x"}))):
        assert_error(convert(api, t, name, data), 422, "VALIDATION_FAILED")
    assert_error(convert(api, t, "x", None), 422, "VALIDATION_FAILED")
    assert_error(convert(api, t, "a.html", b"<p>x</p>", {"colour": "red"}), 422, "VALIDATION_FAILED")
    assert api.as_tenant(t, "GET", DOCS).json()["data"] == []


def test_TC_GEN01_003_S01_walls_sign_in_and_repeat_with_the_same_key(api):
    t, other = api.make_tenant()["id"], api.make_tenant()["id"]
    assert convert(api, t, "page.html", b"<p>x</p>", token=False).status_code == 401
    key = {"Idempotency-Key": uuid.uuid4().hex}
    a = convert(api, t, "page.html", b"<p>one</p>", headers=key)
    b = convert(api, t, "page.html", b"<p>one</p>", headers=key)
    assert a.status_code == 202 and b.status_code == 202 and a.json()["data"]["document_id"] == b.json()["data"]["document_id"]
    assert len(api.as_tenant(t, "GET", DOCS).json()["data"]) == 1
    assert api.as_tenant(other, "GET", f"{DOCS}/{a.json()['data']['document_id']}").status_code == 404
    assert api.as_tenant(other, "GET", DOCS).json()["data"] == []


TEMPLATES = "/api/v1/document-templates"
GENERATE = "/api/v1/documents/generate"


def template(api, t, name="Fee letter", kind="letter", body="Dear {{name}}, your fee is {{fee}}.", **extra):
    return api.as_tenant(t, "POST", TEMPLATES, {"name": name, "kind": kind, "body": body, **extra})


def test_TC_GEN01_004_C01_a_template_makes_one_pdf_document_and_the_list_shows_it(api):
    t = api.make_tenant()["id"]
    for kind in ("letter", "certificate", "report"):
        r = template(api, t, name=f"T {kind}", kind=kind, description="d")
        assert r.status_code == 201, r.text
        assert r.json()["data"]["kind"] == kind and r.json()["data"]["placeholders"] == ["name", "fee"]
    listed = api.as_tenant(t, "GET", TEMPLATES)
    assert listed.status_code == 200 and [x["name"] for x in listed.json()["data"]] == ["T certificate", "T letter", "T report"]
    tid = listed.json()["data"][1]["id"]
    g = api.as_tenant(t, "POST", GENERATE, {"template_id": tid, "data": {"name": "Asha", "fee": 1500}})
    assert g.status_code == 202, g.text
    out = g.json()["data"]
    assert out["template_id"] == tid and out["count"] == 1 and out["documents"][0]["document_id"] and out["documents"][0]["job_id"]
    v = api.as_tenant(t, "GET", f"{DOCS}/{out['documents'][0]['document_id']}").json()["data"]
    assert v["title"] == "T letter" and v["metadata"]["template_id"] == tid and v["metadata"]["template_name"] == "T letter"
    f = api.as_tenant(t, "GET", f"{DOCS}/{out['documents'][0]['document_id']}/file")
    assert f.status_code in (200, 404) and (f.status_code == 404 or f.content.startswith(b"%PDF-"))
    ev = [x for x in api.as_tenant(t, "GET", "/api/v1/audit/events?limit=100").json()["data"] if x["action"] in ("document.generated", "template.created")]
    assert len(ev) == 4 and "Asha" not in json.dumps(ev) and "Dear" not in json.dumps(ev)


def test_TC_GEN01_004_C02_a_list_of_rows_makes_many_documents_in_one_request(api):
    t = api.make_tenant()["id"]
    tid = template(api, t).json()["data"]["id"]
    rows = [{"name": f"Parent {i}", "fee": 100 * i} for i in range(1, 6)]
    g = api.as_tenant(t, "POST", GENERATE, {"template_id": tid, "title": "Fee notice", "rows": rows})
    assert g.status_code == 202, g.text
    docs = g.json()["data"]["documents"]
    assert g.json()["data"]["count"] == 5 and len({d["document_id"] for d in docs}) == 5
    titles = sorted(api.as_tenant(t, "GET", f"{DOCS}/{d['document_id']}").json()["data"]["title"] for d in docs)
    assert titles == [f"Fee notice ({i} of 5)" for i in range(1, 6)]
    assert len(api.as_tenant(t, "GET", DOCS).json()["data"]) == 5


def test_TC_GEN01_004_C03_data_missing_for_a_blank_is_refused_naming_it_and_nothing_is_made(api):
    t = api.make_tenant()["id"]
    tid = template(api, t).json()["data"]["id"]
    b = assert_error(api.as_tenant(t, "POST", GENERATE, {"template_id": tid, "data": {"name": "Asha"}}), 422, "VALIDATION_FAILED")
    assert [f["name"] for f in b["fields"]] == ["data.fee"] and "missing" in b["fields"][0]["message"]
    b = assert_error(api.as_tenant(t, "POST", GENERATE, {"template_id": tid, "rows": [{"name": "A", "fee": 1}, {"name": "B", "fee": ""}, {"fee": 3}]}), 422, "VALIDATION_FAILED")
    assert [f["name"] for f in b["fields"]] == ["rows[1].fee", "rows[2].name"]
    assert api.as_tenant(t, "GET", DOCS).json()["data"] == []


def test_TC_GEN01_004_S01_walls_sign_in_roles_and_bad_bodies(api):
    t, other = api.make_tenant()["id"], api.make_tenant()["id"]
    tid = template(api, t).json()["data"]["id"]
    assert requests.post(api.base + GENERATE, json={}, timeout=30).status_code == 401
    assert requests.get(api.base + TEMPLATES, timeout=30).status_code == 401
    assert api.as_tenant(other, "GET", TEMPLATES).json()["data"] == []
    assert_error(api.as_tenant(other, "POST", GENERATE, {"template_id": tid, "data": {"name": "A", "fee": 1}}), 404, "NOT_FOUND")
    assert template(api, other).status_code == 201
    assert_error(template(api, t), 422, "VALIDATION_FAILED")
    for body in ({"template_id": tid}, {"template_id": tid, "data": {}, "rows": []}, {"template_id": "x", "data": {}}, {"template_id": tid, "data": {"name": "A", "fee": 1, "extra": 1}}, {"template_id": tid, "data": {"name": "A", "fee": 1}, "colour": "red"}):
        assert_error(api.as_tenant(t, "POST", GENERATE, body), 422, "VALIDATION_FAILED")
    for body in ({"name": "x", "kind": "poster", "body": "y"}, {"name": "x", "kind": "letter", "body": "{{bad name}}"}, {"name": "x", "kind": "letter", "body": "y", "extra": 1}):
        assert_error(api.as_tenant(t, "POST", TEMPLATES, body), 422, "VALIDATION_FAILED")
    key = {"Idempotency-Key": uuid.uuid4().hex}
    a = api.as_tenant(t, "POST", GENERATE, {"template_id": tid, "data": {"name": "A", "fee": 1}}, key)
    b = api.as_tenant(t, "POST", GENERATE, {"template_id": tid, "data": {"name": "A", "fee": 1}}, key)
    assert a.status_code == 202 and b.status_code == 202 and a.json()["data"]["documents"][0]["document_id"] == b.json()["data"]["documents"][0]["document_id"]
    assert len(api.as_tenant(t, "GET", DOCS).json()["data"]) == 1


def test_TC_GEN01_005_C01_a_clean_pdf_or_docx_is_made_from_the_approved_review_and_kept_beside_the_original(api):
    t = api.make_tenant()["id"]
    d, v, fees = opened(api, t)
    assert op(api, t, d, {"base_revision": v["revision"], "operation": "remove", "node_id": next(n["id"] for n in v["nodes"] if n["title"] == "Warranty")}).status_code == 200
    rev = api.as_tenant(t, "GET", f"{REVIEWS}/{d}").json()["data"]["revision"]
    assert decide(api, t, d, "approve", {"base_revision": rev}).json()["data"]["status"] == "approved"
    before = api.as_tenant(t, "GET", f"{DOCS}/{d}").json()["data"]
    a = export(api, t, d, {"format": "pdf", "assemble": True})
    assert a.status_code == 201, a.text
    ea = a.json()["data"]
    assert ea["assembled"] is True and ea["assembly_number"] == 1 and ea["draft"] is False and ea["content_source"] == "review" and ea["review_revision"] == rev + 1 and ea["version"] == before["version"]
    b = export(api, t, d, {"format": "docx", "assemble": True}).json()["data"]
    assert b["assembly_number"] == 2 and b["content_type"] == TYPES["docx"]
    plain = export(api, t, d, {"format": "pdf"}).json()["data"]
    assert plain["assembled"] is False and plain["assembly_number"] is None
    f = file_of(api, t, d, ea["id"])
    assert f.status_code == 200 and f.content.startswith(b"%PDF-") and b"Fees" in f.content and b"Warranty" not in f.content and b"DRAFT" not in f.content
    assert f.headers["Content-Type"] == "application/pdf" and "clean" in f.headers["Content-Disposition"]
    z = zipfile.ZipFile(io.BytesIO(file_of(api, t, d, b["id"]).content))
    assert z.testzip() is None and "Fees" in z.read("word/document.xml").decode("utf8")
    after = api.as_tenant(t, "GET", f"{DOCS}/{d}").json()["data"]
    assert after["version"] == before["version"] and after["title"] == before["title"]
    assert len(api.as_tenant(t, "GET", DOCS).json()["data"]) == 1
    ev = events(api, t, "document.assembled")
    assert len(ev) == 2 and "Fees" not in json.dumps(ev)


def test_TC_GEN01_005_C02_a_review_that_is_not_approved_is_refused_unless_the_tenant_allows_drafts(api):
    t = api.make_tenant()["id"]
    d, v, fees = opened(api, t)
    r = export(api, t, d, {"format": "pdf", "assemble": True})
    body = assert_error(r, 422, "VALIDATION_FAILED")
    assert body["fields"][0]["name"] == "document_id" and "not approved" in body["fields"][0]["message"]
    plain = make(api, t, content=H1)
    assert "no review" in assert_error(export(api, t, plain, {"format": "docx", "assemble": True}), 422, "VALIDATION_FAILED")["fields"][0]["message"]
    assert api.as_tenant(t, "GET", CURRENT).json()["data"]["settings"]["generation"]["allow_draft_assembly"] is False
    assert api.as_tenant(t, "PATCH", CURRENT, {"allow_draft_assembly": True}).status_code == 200
    e = export(api, t, d, {"format": "pdf", "assemble": True})
    assert e.status_code == 201, e.text
    assert e.json()["data"]["draft"] is True and e.json()["data"]["assembly_number"] == 1
    assert b"DRAFT" in file_of(api, t, d, e.json()["data"]["id"]).content
    assert api.as_tenant(t, "PATCH", CURRENT, {"reset": ["allow_draft_assembly"]}).json()["data"]["settings"]["generation"]["allow_draft_assembly"] is False
    assert_error(export(api, t, d, {"format": "pdf", "assemble": True}), 422, "VALIDATION_FAILED")


def test_TC_GEN01_005_S01_other_tenants_bad_bodies_and_the_setting_are_walled(api):
    t, other = api.make_tenant()["id"], api.make_tenant()["id"]
    d, v, fees = opened(api, t)
    assert api.as_tenant(t, "PATCH", CURRENT, {"allow_draft_assembly": True}).status_code == 200
    assert api.as_tenant(other, "GET", CURRENT).json()["data"]["settings"]["generation"]["allow_draft_assembly"] is False
    assert_error(export(api, other, d, {"format": "pdf", "assemble": True}), 404, "NOT_FOUND")
    assert_error(export(api, other, d, {"format": "pdf", "assemble": True}), 404, "NOT_FOUND")
    for body in ({"format": "json", "assemble": True}, {"format": "html", "assemble": True}, {"format": "pdf", "assemble": "yes"}, {"format": "pdf", "assemble": True, "draft": True}):
        assert_error(export(api, t, d, body), 422, "VALIDATION_FAILED")
    assert_error(api.as_tenant(t, "PATCH", CURRENT, {"allow_draft_assembly": "yes"}), 422, "VALIDATION_FAILED")
    assert requests.post(api.base + f"{DOCS}/{d}/exports", json={"format": "pdf", "assemble": True}, timeout=30).status_code == 401


def test_TC_GEN01_002_C01_a_pdf_becomes_a_word_excel_or_powerpoint_file_and_its_table_stays_a_table(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=text_pdf(SALES))
    made = {}
    for fmt, ctype in (("docx", TYPES["docx"]), ("xlsx", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"), ("pptx", "application/vnd.openxmlformats-officedocument.presentationml.presentation")):
        r = export(api, t, d, {"format": fmt})
        assert r.status_code == 201, r.text
        e = r.json()["data"]
        assert e["format"] == fmt and e["content_type"] == ctype and e["status"] == "completed" and e["assembled"] is False and isinstance(e["unconverted"], list)
        f = file_of(api, t, d, e["id"])
        assert f.status_code == 200 and f.headers["Content-Type"] == ctype and f.content[:2] == b"PK"
        made[fmt] = f.content
    word = zipfile.ZipFile(io.BytesIO(made["docx"]))
    xml = word.read("word/document.xml").decode("utf8")
    assert word.testzip() is None and xml.count("<w:tbl>") == 1 and all(w in xml for w in ("Apples", "12", "3.50", "Pears", "4.25"))
    book = openpyxl.load_workbook(io.BytesIO(made["xlsx"]))
    assert book.sheetnames[0] == "Content" and len(book.sheetnames) == 2
    grid = [[c.value for c in r] for r in book[book.sheetnames[1]].iter_rows()]
    assert grid == [["Item", "Qty", "Price"], ["Apples", 12, 3.5], ["Pears", 7, 4.25]]
    slides = zipfile.ZipFile(io.BytesIO(made["pptx"]))
    assert slides.testzip() is None
    table_slides = [n for n in slides.namelist() if n.startswith("ppt/slides/slide") and "<a:tbl>" in slides.read(n).decode("utf8")]
    assert len(table_slides) == 1 and "Pears" in slides.read(table_slides[0]).decode("utf8")
    assert len(events(api, t, "document.exported")) == 3


def test_TC_GEN01_002_C02_pictures_that_cannot_be_held_are_named_with_their_page(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=image_pdf(PICTURE_PAGES))
    e = export(api, t, d, {"format": "docx"}).json()["data"]
    pictures = [u for u in e["unconverted"] if u["part"] == "picture"]
    assert pictures and all(isinstance(u["page"], int) and u["page"] >= 1 and "not placed" in u["reason"] for u in pictures)
    assert not [u for u in export(api, t, d, {"format": "json"}).json()["data"]["unconverted"]]


def test_TC_GEN01_002_S01_other_tenants_and_bad_formats_get_nothing(api):
    t, other = api.make_tenant()["id"], api.make_tenant()["id"]
    d = make(api, t, content=text_pdf(SALES))
    assert_error(export(api, other, d, {"format": "xlsx"}), 404, "NOT_FOUND")
    for body in ({"format": "xls"}, {"format": "ppt"}, {"format": "XLSX"}, {"format": "xlsx", "assemble": True}, {"format": "pptx", "sheets": 1}):
        assert_error(export(api, t, d, body), 422, "VALIDATION_FAILED")
    assert requests.post(api.base + f"{DOCS}/{d}/exports", json={"format": "xlsx"}, timeout=30).status_code == 401

