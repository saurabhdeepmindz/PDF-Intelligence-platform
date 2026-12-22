"""
@file    test_content_tables_api.py
@module  EPIC-RCH-01 Tables, images and forms
@description Contract tests of API-CNT-03 (US-RCH01-001): the tables of a document with page, place, cells, merged cells and header rows; export as JSON, CSV or an Excel workbook; some pages or one table; the level below which a table is flagged; wrong input, other tenants and callers without the right.
@story   US-RCH01-001
@ac      AC-RCH-01, AC-RCH-02, AC-RCH-03, AC-RCH-04, AC-RCH-05
@subtask ST-RCH01-001-BE-05
"""
import base64

from test_content_text_api import text_pdf
from test_documents_merge_split_api import make
from test_documents_upload_api import DOCS
from test_tenants_api import UNKNOWN_ID, assert_error

PROSE = "A closing line of words with no table in it at all."


def row(y, a, b, c, head=False):
    return [(72, y, a, 12) if head else (72, y, a), (220, y, b, 12) if head else (220, y, b), (340, y, c, 12) if head else (340, y, c)]


SALES = [(72, 740, "Fruit sales", 20)] + row(690, "Item", "Qty", "Price", True) + row(672, "Apples", "12", "3.50") + row(654, "Pears", "7", "4.25")


def tables_of(doc):
    return f"{DOCS}/{doc}/content/tables"


def test_TC_RCH01_001_C01_a_table_without_borders_is_found_with_its_cells_page_and_place(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=text_pdf(SALES))
    r = api.as_tenant(t, "GET", tables_of(d))
    assert r.status_code == 200, r.text
    data = r.json()["data"]
    assert data["document_id"] == d and data["format"] == "json" and data["table_count"] == 1 and data["note"] is None and data["files"] == []
    x = data["tables"][0]
    assert x["table_id"] == "t1" and x["page"] == 1 and x["pages"] == [1] and (x["row_count"], x["column_count"]) == (3, 3) and x["bbox"]["width"] > 0
    assert x["parts"] == [{"page": 1, "bbox": x["bbox"], "first_row": 1, "last_row": 3}]
    assert [c["text"] for c in x["cells"] if c["row"] == 2] == ["Apples", "12", "3.50"]
    assert all(c["page"] == 1 and c["bbox"]["width"] > 0 and c["block_ids"] for c in x["cells"])


def test_TC_RCH01_001_C02_the_header_row_and_the_confidence_are_reported(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=text_pdf(SALES))
    x = api.as_tenant(t, "GET", tables_of(d)).json()["data"]["tables"][0]
    assert x["header_rows"] == 1 and [c["text"] for c in x["cells"] if c["header"]] == ["Item", "Qty", "Price"]
    assert 0.7 <= x["confidence"] <= 0.95 and x["needs_review"] is False and x["reason"] is None and x["merged_cells"] == 0 and x["continued"] is False


def test_TC_RCH01_001_C03_each_table_is_given_as_csv_or_all_as_one_excel_workbook(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=text_pdf(SALES))
    csv = api.as_tenant(t, "GET", tables_of(d) + "?format=csv").json()["data"]
    assert csv["files"] == [{"table_id": "t1", "file_name": "table-t1.csv", "media_type": "text/csv", "encoding": "utf-8", "content": "Item,Qty,Price\r\nApples,12,3.50\r\nPears,7,4.25\r\n"}]
    xl = api.as_tenant(t, "GET", tables_of(d) + "?format=xlsx").json()["data"]["files"]
    assert len(xl) == 1 and xl[0]["encoding"] == "base64" and xl[0]["media_type"].endswith("spreadsheetml.sheet") and xl[0]["file_name"] == f"tables-{d}.xlsx"
    assert base64.b64decode(xl[0]["content"])[:2] == b"PK"


def test_TC_RCH01_001_C04_a_cell_that_looks_like_a_formula_is_made_safe_in_the_csv(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=text_pdf([(72, 700, "Name", 12), (220, 700, "Note", 12), (72, 682, "Ann"), (220, 682, "=1+1"), (72, 664, "Bob"), (220, 664, "ok")]))
    csv = api.as_tenant(t, "GET", tables_of(d) + "?format=csv").json()["data"]["files"][0]["content"]
    assert "'=1+1" in csv and ",=1+1" not in csv


def test_TC_RCH01_001_C05_a_table_over_two_pages_is_one_table_and_pages_and_table_id_narrow_the_answer(api):
    t = api.make_tenant()["id"]
    first = [(72, 120, "Item", 12), (220, 120, "Qty", 12), (72, 102, "Apples"), (220, 102, "12"), (72, 84, "Pears"), (220, 84, "7")]
    second = [(72, 780, "Item", 12), (220, 780, "Qty", 12), (72, 762, "Figs"), (220, 762, "5"), (72, 744, "Dates"), (220, 744, "8")]
    d = make(api, t, content=text_pdf(first, second))
    x = api.as_tenant(t, "GET", tables_of(d)).json()["data"]["tables"][0]
    assert x["continued"] is True and x["pages"] == [1, 2] and x["row_count"] == 5 and [p["page"] for p in x["parts"]] == [1, 2]
    assert [c["text"] for c in x["cells"] if c["row"] == 4] == ["Figs", "5"] and {c["page"] for c in x["cells"] if c["row"] >= 4} == {2}
    assert api.as_tenant(t, "GET", tables_of(d) + "?pages=2").json()["data"]["table_count"] == 1
    assert api.as_tenant(t, "GET", tables_of(d) + "?table_id=t1&pages=1-2").json()["data"]["table_count"] == 1


def test_TC_RCH01_001_C06_the_flag_level_decides_what_is_flagged_for_review(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=text_pdf(SALES))
    data = api.as_tenant(t, "GET", tables_of(d) + "?flag_below=100").json()["data"]
    assert data["flag_below"] == 1.0 and data["flagged"] == 1 and data["tables"][0]["needs_review"] is True and data["tables"][0]["reason"]
    assert api.as_tenant(t, "GET", tables_of(d) + "?flag_below=0").json()["data"]["flagged"] == 0


def test_TC_RCH01_001_C07_a_document_without_a_table_says_so(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=text_pdf([(72, 700, PROSE)]))
    data = api.as_tenant(t, "GET", tables_of(d)).json()["data"]
    assert data["tables"] == [] and data["table_count"] == 0 and data["note"] == "no table was found in the document"


def test_TC_RCH01_001_C08_wrong_input_gets_a_422_and_an_unknown_table_a_404(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=text_pdf(SALES))
    for q in ("?format=docx", "?table_id=x1", "?flag_below=101", "?flag_below=-1", "?extra=1", "?pages=a", "?pages=9", "?pages=3-1"):
        assert_error(api.as_tenant(t, "GET", tables_of(d) + q), 422, "VALIDATION_FAILED")
    assert_error(api.as_tenant(t, "GET", tables_of(d) + "?table_id=t9"), 404, "NOT_FOUND")
    assert_error(api.as_tenant(t, "GET", tables_of(UNKNOWN_ID)), 404, "NOT_FOUND")
    assert_error(api.as_tenant(t, "GET", tables_of("not-an-id")), 422, "VALIDATION_FAILED")


def test_TC_RCH01_001_C09_another_tenant_no_sign_in_and_the_administrator_get_nothing(api):
    a, b = api.make_tenant()["id"], api.make_tenant()["id"]
    d = make(api, a, content=text_pdf(SALES))
    r = api.as_tenant(b, "GET", tables_of(d))
    assert_error(r, 404, "NOT_FOUND")
    assert "Apples" not in r.text
    assert_error(api.call("GET", tables_of(d), None), 401, "UNAUTHENTICATED")
    assert_error(api.call("GET", tables_of(d), api.admin), 403, "PERMISSION_DENIED")
