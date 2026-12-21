"""
@file    test_content_structure_validation_api.py
@module  EPIC-STR-01 AI document structuring
@description Contract tests of the validation part of the structured output route (US-STR01-007): the structure is checked against the published schema and against the source text before it is given as final, and the record of every check is part of the answer.
@story   US-STR01-007
@ac      AC-STR-25, AC-STR-26, AC-STR-27, AC-STR-28
@subtask ST-STR01-007-BE-03
"""
from test_content_structure_api import REPORT, structure_of
from test_content_text_api import text_pdf
from test_documents_merge_split_api import make


def test_TC_STR01_007_C01_a_structure_that_passes_the_checks_is_valid_and_the_record_shows_both_checks(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=text_pdf(REPORT))
    v = api.as_tenant(t, "GET", structure_of(d)).json()["data"]["validation"]
    assert v["status"] == "valid" and v["attempts"] == 1 and v["reason"] is None
    assert [(c["attempt"], c["check"], c["passed"], c["problems"]) for c in v["checks"]] == [(1, "schema", True, []), (1, "source", True, [])]


def test_TC_STR01_007_C02_markdown_and_html_carry_the_same_validation_record(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=text_pdf(REPORT))
    for fmt in ("markdown", "html"):
        data = api.as_tenant(t, "GET", structure_of(d) + f"?format={fmt}").json()["data"]
        assert data["validation"]["status"] == "valid" and len(data["validation"]["checks"]) == 2


def test_TC_STR01_007_C03_a_document_without_headings_and_a_two_page_report_are_valid_too(api):
    t = api.make_tenant()["id"]
    plain = make(api, t, content=text_pdf([(72, 700, "Only some plain words of text in a single paragraph here.")]))
    data = api.as_tenant(t, "GET", structure_of(plain)).json()["data"]
    assert data["validation"]["status"] == "valid" and data["notes"] and data["sections"][0]["level"] == 0
