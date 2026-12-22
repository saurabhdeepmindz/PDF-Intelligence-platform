"""
@file    test_content_charts_api.py
@module  EPIC-RCH-01 Tables, images and forms
@description Contract tests of the charts on API-CNT-04 (US-RCH01-005): a chart is found from its caption, described in text, its values come as estimates with a confidence and a pointer to page and place; charts only when asked; flag level; no chart note; wrong input, other tenants and callers without the right.
@story   US-RCH01-005
@ac      AC-RCH-18, AC-RCH-19, AC-RCH-20, AC-RCH-21, AC-RCH-22
@subtask ST-RCH01-005-BE-05
"""
from test_content_text_api import text_pdf
from test_documents_merge_split_api import make
from test_documents_upload_api import DOCS
from test_tenants_api import UNKNOWN_ID, assert_error

CHART = [(72, 740, "A report with a chart"), (100, 500, "Q1"), (100, 515, "120"), (160, 500, "Q2"), (160, 515, "150"), (220, 500, "Q3"), (220, 515, "90"), (72, 470, "Figure 1. Sales by quarter")]


def images_of(doc):
    return f"{DOCS}/{doc}/content/images"


def test_TC_RCH01_005_C01_a_chart_is_described_and_its_values_come_as_estimates_with_a_confidence(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=text_pdf(CHART))
    data = api.as_tenant(t, "GET", images_of(d) + "?charts=true").json()["data"]
    assert data["chart_note"] is None and data["charts_truncated"] is False
    c = data["charts"][0]
    assert (c["chart_id"], c["page"], c["chart_type"], c["estimate"], c["confidence"], c["model"]) == ("c1", 1, "bar", True, 0.45, "stand-in-chart-1")
    assert [(p["label"], p["value"], p["estimate"]) for p in c["data"]] == [("Q1", 120, True), ("Q2", 150, True), ("Q3", 90, True)]
    assert "Q1 120" in c["description"] and c["caption"] == "Figure 1. Sales by quarter"
    assert c["bbox"]["width"] > 0 and c["needs_review"] is True and c["reason"]


def test_TC_RCH01_005_C02_charts_come_only_when_asked_and_the_flag_level_decides_the_review(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=text_pdf(CHART))
    assert api.as_tenant(t, "GET", images_of(d)).json()["data"]["charts"] == []
    c = api.as_tenant(t, "GET", images_of(d) + "?charts=true&flag_below=40").json()["data"]["charts"][0]
    assert c["needs_review"] is False and c["reason"] is None


def test_TC_RCH01_005_C03_a_document_without_a_chart_says_so_and_wrong_input_gets_a_422(api):
    t = api.make_tenant()["id"]
    plain = make(api, t, content=text_pdf([(72, 700, "Only some text here")]))
    assert api.as_tenant(t, "GET", images_of(plain) + "?charts=true").json()["data"]["chart_note"] == "no chart or diagram was found in the document"
    d = make(api, t, content=text_pdf(CHART))
    assert api.as_tenant(t, "GET", images_of(d) + "?charts=true&pages=2").status_code == 422
    for q in ("?charts=yes", "?charts=true&flag_below=101"):
        assert_error(api.as_tenant(t, "GET", images_of(d) + q), 422, "VALIDATION_FAILED")


def test_TC_RCH01_005_C04_another_tenant_no_sign_in_and_the_administrator_get_nothing(api):
    a, b = api.make_tenant()["id"], api.make_tenant()["id"]
    d = make(api, a, content=text_pdf(CHART))
    r = api.as_tenant(b, "GET", images_of(d) + "?charts=true")
    assert_error(r, 404, "NOT_FOUND")
    assert "Sales by quarter" not in r.text
    assert_error(api.as_tenant(a, "GET", images_of(UNKNOWN_ID) + "?charts=true"), 404, "NOT_FOUND")
    assert_error(api.call("GET", images_of(d), None), 401, "UNAUTHENTICATED")
    assert_error(api.call("GET", images_of(d), api.admin), 403, "PERMISSION_DENIED")
