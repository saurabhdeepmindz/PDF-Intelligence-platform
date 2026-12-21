"""
@file    test_content_structure_api.py
@module  EPIC-STR-01 AI document structuring
@description Contract tests of the structured output route (US-STR01-006): API-CNT-06 gives the structure of a document in one versioned shape of sections and blocks, each block with its page and place, the printed numbers kept, and the same content as Markdown or HTML on request; the tenant settings of the structuring are part of the tenant settings.
@story   US-STR01-006
@ac      AC-STR-21, AC-STR-22, AC-STR-23, AC-STR-24
@subtask ST-STR01-006-BE-03
"""
from test_content_text_api import text_pdf
from test_documents_merge_split_api import make
from test_documents_upload_api import DOCS
from test_tenants_api import UNKNOWN_ID, assert_error

BODY = "Ordinary words of the body text go here and go on for a while."
REPORT = [(72, 740, "Annual Report", 28), (72, 700, "1 Introduction", 18), (72, 670, BODY), (72, 655, BODY), (72, 620, "1.1 Purpose", 16), (72, 590, BODY), (72, 560, "3 Results", 18), (72, 530, BODY)]
CURRENT = "/api/v1/tenants/current"


def structure_of(doc):
    return f"{DOCS}/{doc}/content/structure"


def test_TC_STR01_006_C01_the_structure_is_one_versioned_document_of_sections_and_blocks(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=text_pdf(REPORT))
    r = api.as_tenant(t, "GET", structure_of(d))
    assert r.status_code == 200, r.text
    data = r.json()["data"]
    assert data["format"] == "json" and data["schema_version"] == "1.0"
    assert data["document"]["document_id"] == d and data["document"]["page_count"] == 1
    heads = [(s["number"]["printed"] if s["number"] else None, s["title"], s["level"]) for s in data["sections"]]
    assert heads == [("1", "Introduction", 1), ("1.1", "Purpose", 2), ("3", "Results", 1)]
    assert data["sections"][1]["parent_id"] == data["sections"][0]["section_id"]
    assert data["sections"][0]["children"] == [data["sections"][1]["section_id"]]
    assert [len(s["blocks"]) for s in data["sections"]] == [2, 1, 1]


def test_TC_STR01_006_C02_every_block_carries_its_page_and_place_and_the_numbering_is_kept_as_found(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=text_pdf(REPORT))
    data = api.as_tenant(t, "GET", structure_of(d)).json()["data"]
    for s in data["sections"]:
        assert s["heading"]["page"] == 1 and s["heading"]["bbox"]["width"] > 0 and s["heading"]["origin"] == "rules"
        for b in s["blocks"]:
            assert b["page"] == 1 and {"x", "y", "width", "height"} <= set(b["bbox"]) and b["block_id"].startswith("p1-b") and 0 < b["confidence"] <= 1
    assert [o["kind"] for o in data["numbering_observations"]] == ["gap"] and data["numbering_observations"][0]["printed"] == "3"
    assert data["processing"]["chunks"]["count"] == 1 and data["processing"]["ai"]["limit"] == 20


def test_TC_STR01_006_C03_the_same_content_is_given_as_markdown_or_html_on_request(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=text_pdf(REPORT))
    md = api.as_tenant(t, "GET", structure_of(d) + "?format=markdown").json()["data"]
    assert md["format"] == "markdown" and md["document_id"] == d and "document" not in md
    assert md["content"].startswith("# Annual Report\n\n## 1 Introduction\n\n") and "### 1.1 Purpose" in md["content"]
    html = api.as_tenant(t, "GET", structure_of(d) + "?format=html&schema_version=1.0").json()["data"]
    assert "<h1>Annual Report</h1>" in html["content"] and "<h2" in html["content"] and "<script" not in html["content"]


def test_TC_STR01_006_C04_a_format_or_schema_version_that_is_not_offered_gets_a_422_naming_the_field(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=text_pdf(REPORT))
    for q in ("?format=docx", "?schema_version=0.1", "?schema_version=2.0", "?extra=1"):
        assert_error(api.as_tenant(t, "GET", structure_of(d) + q), 422, "VALIDATION_FAILED")


def test_TC_STR01_006_C05_another_tenant_no_sign_in_the_administrator_and_a_bad_id_get_no_structure(api):
    a, b = api.make_tenant()["id"], api.make_tenant()["id"]
    d = make(api, a, content=text_pdf([(72, 700, "Private")]))
    r = api.as_tenant(b, "GET", structure_of(d))
    assert_error(r, 404, "NOT_FOUND")
    assert "Private" not in r.text
    assert_error(api.as_tenant(a, "GET", structure_of(UNKNOWN_ID)), 404, "NOT_FOUND")
    assert_error(api.as_tenant(a, "GET", structure_of("not-an-id")), 422, "VALIDATION_FAILED")
    assert_error(api.call("GET", structure_of(d), None), 401, "UNAUTHENTICATED")
    assert_error(api.call("GET", structure_of(d), api.admin), 403, "PERMISSION_DENIED")


def test_TC_STR01_006_C06_the_structuring_settings_of_the_tenant_are_listed_checked_and_used(api):
    t = api.make_tenant()["id"]
    s = api.as_tenant(t, "GET", CURRENT).json()["data"]["settings"]["structure"]
    assert s == {"ai_limit_per_document": 20, "chunk_pages": 50, "chunk_overlap_pages": 2, "chunk_retries": 2, "flag_below": 60, "learning": True}
    assert api.as_tenant(t, "PATCH", CURRENT, {"structure_chunk_pages": 1, "structure_chunk_overlap": 0, "structure_ai_limit": 0, "structure_flag_below": 100}).status_code == 200
    assert api.as_tenant(t, "GET", CURRENT).json()["data"]["settings"]["structure"]["chunk_pages"] == 1
    for bad in ({"structure_chunk_pages": 0}, {"structure_chunk_retries": 6}, {"structure_flag_below": 101}, {"structure_ai_limit": -1}, {"structure_chunk_overlap": "x"}):
        assert_error(api.as_tenant(t, "PATCH", CURRENT, bad), 422, "VALIDATION_FAILED")
    d = make(api, t, content=text_pdf(REPORT))
    data = api.as_tenant(t, "GET", structure_of(d)).json()["data"]
    assert data["processing"]["flag_below"] == 1.0 and data["processing"]["ai"]["limit"] == 0
    assert data["processing"]["flagged"] == sum(1 for s in data["sections"] for b in s["blocks"] if b["needs_review"])
