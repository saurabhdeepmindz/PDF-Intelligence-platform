"""
@file    test_content_layout_api.py
@module  EPIC-EXT-01 Text and layout extraction from native PDFs
@description Contract tests of the layout route (US-EXT01-002): API-CNT-02 gives each block of a document with its type (title, heading, paragraph, list, header, footer, footnote, caption),
             the confidence of the type, its column and its font, the columns of each page read column by column, and the styles used in the document.
@story   US-EXT01-002
@ac      AC-EXT-06, AC-EXT-07, AC-EXT-08, AC-EXT-09, AC-SEC-EXT-01, AC-SEC-EXT-02, AC-SEC-EXT-03, AC-SEC-EXT-04
@subtask ST-EXT01-002-BE-01
"""
from test_content_text_api import text_pdf, text_of
from test_documents_merge_split_api import make
from test_documents_upload_api import DOCS
from test_tenants_api import UNKNOWN_ID, assert_error


def layout_of(doc):
    return f"{DOCS}/{doc}/content/layout"


def test_TC_EXT01_002_C01_each_block_has_a_type_a_confidence_a_box_and_a_font(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=text_pdf([(72, 800, "Annual Report", 9), (72, 740, "Quarterly Review of Operations", 28), (72, 700, "Ordinary words of the body text go here"), (72, 680, "More ordinary words of the body text"), (300, 30, "Page 1", 9)]))
    r = api.as_tenant(t, "GET", layout_of(d))
    assert r.status_code == 200, r.text
    data = r.json()["data"]
    assert data["document_id"] == d and data["position_unit"] == "pt" and data["position_origin"] == "top-left"
    page = data["pages"][0]
    assert page["columns"] == 1 and page["body_size"] == 12
    kinds = {b["text"]: b for b in page["blocks"]}
    assert [kinds[k]["type"] for k in ("Annual Report", "Quarterly Review of Operations", "Ordinary words of the body text go here", "Page 1")] == ["header", "title", "paragraph", "footer"]
    assert [b["block_id"] for b in page["blocks"]] == [f"p1-b{i}" for i in range(1, 6)]
    b = kinds["Quarterly Review of Operations"]
    assert 0 < b["confidence"] <= 1 and b["needs_review"] is False and b["bbox"]["x"] == 72 and b["font"]["size"] == 28
    assert kinds["Annual Report"]["needs_review"] is True
    assert data["styles"][0]["characters"] > 0 and {"typeface", "size", "bold", "italic", "color", "characters"} <= set(data["styles"][0])


def test_TC_EXT01_002_C02_the_columns_are_read_one_after_the_other_under_a_spanning_line(api):
    t = api.make_tenant()["id"]
    left = [(72, 700 - 20 * i, f"Left {i}") for i in range(4)]
    right = [(330, 700 - 20 * i, f"Right {i}") for i in range(4)]
    d = make(api, t, content=text_pdf([(72, 760, "A line that runs across both of the columns of this page and a bit more of it", 14)] + [x for pair in zip(left, right) for x in pair]))
    page = api.as_tenant(t, "GET", layout_of(d)).json()["data"]["pages"][0]
    assert page["columns"] == 2
    assert [b["text"] for b in page["blocks"]][1:] == [f"Left {i}" for i in range(4)] + [f"Right {i}" for i in range(4)]
    assert [b["column"] for b in page["blocks"]] == [0, 1, 1, 1, 1, 2, 2, 2, 2]


def test_TC_EXT01_002_C03_the_layout_and_the_text_share_one_reading_and_one_audit_entry(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=text_pdf([(72, 700, "Shared reading")]))
    assert api.as_tenant(t, "GET", text_of(d)).status_code == 200
    assert api.as_tenant(t, "GET", layout_of(d)).status_code == 200
    rows = api.as_tenant(t, "GET", "/api/v1/audit/events?limit=100").json()["data"]
    assert len([x for x in rows if x["action"] == "document.content_extracted"]) == 1


def test_TC_EXT01_002_C04_another_tenant_no_sign_in_the_administrator_and_a_bad_request_get_no_layout(api):
    a, b = api.make_tenant()["id"], api.make_tenant()["id"]
    d = make(api, a, content=text_pdf([(72, 700, "Private")]))
    r = api.as_tenant(b, "GET", layout_of(d))
    assert_error(r, 404, "NOT_FOUND")
    assert "Private" not in r.text
    assert_error(api.as_tenant(a, "GET", layout_of(UNKNOWN_ID)), 404, "NOT_FOUND")
    assert_error(api.as_tenant(a, "GET", layout_of("not-an-id")), 422, "VALIDATION_FAILED")
    assert_error(api.as_tenant(a, "GET", layout_of(d) + "?extra=1"), 422, "VALIDATION_FAILED")
    assert_error(api.call("GET", layout_of(d), None), 401, "UNAUTHENTICATED")
    assert_error(api.call("GET", layout_of(d), api.admin), 403, "PERMISSION_DENIED")
