"""
@file    test_content_text_api.py
@module  EPIC-EXT-01 Text and layout extraction from native PDFs
@description Contract tests of the text route (US-EXT01-001): API-CNT-01 gives the text of a document page by page, in reading order, with the box of each block in points from the top left
             corner of the page. The content is read the first time and kept; another tenant sees nothing.
@story   US-EXT01-001
@ac      AC-EXT-01, AC-EXT-02, AC-EXT-03, AC-EXT-04, AC-EXT-05, AC-SEC-EXT-01, AC-SEC-EXT-02, AC-SEC-EXT-03, AC-SEC-EXT-04
@subtask ST-EXT01-001-BE-01
"""
import uuid

from test_documents_merge_split_api import make
from test_documents_upload_api import DOCS
from test_documents_versions_api import add
from test_tenants_api import UNKNOWN_ID, assert_error


def text_pdf(*pages):
    """A small PDF; each page is a list of (x, y, text) from the bottom left corner of an A4-like page."""
    objs = ["<< /Type /Catalog /Pages 2 0 R >>", f"<< /Type /Pages /Count {len(pages)} /Kids [{' '.join(f'{4 + 2 * i} 0 R' for i in range(len(pages)))}] >>",
            "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>"]
    for i, items in enumerate(pages):
        body = "\n".join(f"BT /F1 12 Tf {x} {y} Td ({t}) Tj ET" for x, y, t in items)
        objs.append(f"<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R >> >> /Contents {5 + 2 * i} 0 R >>")
        objs.append(f"<< /Length {len(body)} >>\nstream\n{body}\nendstream")
    out = "%PDF-1.7\n" + "".join(f"{n + 1} 0 obj\n{o}\nendobj\n" for n, o in enumerate(objs)) + "trailer\n<< /Root 1 0 R >>\n%%EOF\n"
    return out.encode("latin1") + b"%" + uuid.uuid4().hex.encode()


def text_of(doc):
    return f"{DOCS}/{doc}/content/text"


def blocks(r, page=0):
    return [b["text"] for b in r.json()["data"]["pages"][page]["blocks"]]


def test_TC_EXT01_001_C01_the_text_comes_page_by_page_in_reading_order_with_the_place_of_each_block(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=text_pdf([(72, 100, "Last line"), (72, 760, "First line"), (72, 400, "Middle line")], [(72, 760, "Second page")]))
    r = api.as_tenant(t, "GET", text_of(d))
    assert r.status_code == 200, r.text
    data = r.json()["data"]
    assert data["document_id"] == d and data["version"] == 1 and data["page_count"] == 2
    assert data["position_unit"] == "pt" and data["position_origin"] == "top-left"
    assert [p["page"] for p in data["pages"]] == [1, 2] and data["pages"][0]["width"] == 595 and data["pages"][0]["height"] == 842
    assert blocks(r) == ["First line", "Middle line", "Last line"] and blocks(r, 1) == ["Second page"]
    box = data["pages"][0]["blocks"][0]["bbox"]
    assert box["x"] == 72 and box["height"] == 12 and 60 < box["y"] < 90 and box["width"] > 30


def test_TC_EXT01_001_C02_the_content_is_read_once_and_kept_with_one_audit_entry(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=text_pdf([(72, 700, "Kept")]))
    a = api.as_tenant(t, "GET", text_of(d)).json()["data"]
    b = api.as_tenant(t, "GET", text_of(d)).json()["data"]
    assert a == b
    rows = api.as_tenant(t, "GET", "/api/v1/audit/events?limit=100").json()["data"]
    mine = [x for x in rows if x["action"] == "document.content_extracted"]
    assert len(mine) == 1 and mine[0]["target_id"] == d and mine[0]["detail"]["pages"] == 1 and mine[0]["result"] == "success"


def test_TC_EXT01_001_C03_a_document_without_text_gives_empty_pages_and_a_new_version_gives_its_own_text(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=text_pdf([]))
    assert blocks(api.as_tenant(t, "GET", text_of(d))) == []
    assert add(api, t, d, text_pdf([(72, 700, "Version two")])).status_code == 202
    r = api.as_tenant(t, "GET", text_of(d))
    assert r.json()["data"]["version"] == 2 and blocks(r) == ["Version two"]


def test_TC_EXT01_001_C04_another_tenant_an_unknown_document_and_a_wrong_identifier_get_no_content(api):
    a, b = api.make_tenant()["id"], api.make_tenant()["id"]
    d = make(api, a, content=text_pdf([(72, 700, "Private")]))
    r = api.as_tenant(b, "GET", text_of(d))
    assert_error(r, 404, "NOT_FOUND")
    assert "Private" not in r.text
    assert_error(api.as_tenant(a, "GET", text_of(UNKNOWN_ID)), 404, "NOT_FOUND")
    assert_error(api.as_tenant(a, "GET", text_of("not-an-id")), 422, "VALIDATION_FAILED")


def test_TC_EXT01_001_C05_no_sign_in_gives_401_the_platform_administrator_403_and_an_unknown_query_field_422(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=text_pdf([(72, 700, "x")]))
    assert_error(api.call("GET", text_of(d), None), 401, "UNAUTHENTICATED")
    assert_error(api.call("GET", text_of(d), api.admin), 403, "PERMISSION_DENIED")
    assert_error(api.as_tenant(t, "GET", text_of(d) + "?extra=1"), 422, "VALIDATION_FAILED")
