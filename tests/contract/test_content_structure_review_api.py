"""
@file    test_content_structure_review_api.py
@module  EPIC-STR-01 AI document structuring
@description Contract tests of the confidence and flags part of the structured output route (US-STR01-008): every node has a confidence score, unclear structure is flagged with what is unclear and its page and place, the tenant setting structure_flag_below is the threshold, and many flags send the document to review.
@story   US-STR01-008
@ac      AC-STR-29, AC-STR-30, AC-STR-31, AC-STR-32
@subtask ST-STR01-008-BE-03
"""
from test_content_structure_api import BODY, CURRENT, REPORT, structure_of
from test_content_text_api import text_pdf
from test_documents_merge_split_api import make

CLEAR = [(72, 740, "Annual Report", 28), (72, 700, "1 Introduction", 18), (72, 670, BODY), (72, 655, BODY), (72, 620, "2 Results", 18), (72, 590, BODY)]


def test_TC_STR01_008_C01_every_node_has_a_confidence_and_a_clear_document_has_no_flags(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=text_pdf(CLEAR))
    data = api.as_tenant(t, "GET", structure_of(d)).json()["data"]
    assert all(0 < s["confidence"] <= 1 for s in data["sections"])
    assert all(0 < b["confidence"] <= 1 for s in data["sections"] for b in s["blocks"])
    assert data["review"] == {"required": False, "reason": None, "threshold": 0.6, "node_count": 5, "flag_count": 0, "truncated": False, "flags": []}


def test_TC_STR01_008_C02_a_gap_in_the_numbering_is_flagged_with_what_is_unclear_and_where(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=text_pdf(REPORT))
    flags = api.as_tenant(t, "GET", structure_of(d)).json()["data"]["review"]["flags"]
    assert [f["kind"] for f in flags] == ["numbering"]
    f = flags[0]
    assert f["flag_id"] == "f1" and f["page"] == 1 and f["bbox"]["width"] > 0 and "not continuous" in f["what"] and "expected 2" in f["what"]


def test_TC_STR01_008_C03_the_tenant_threshold_decides_what_is_flagged(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=text_pdf(CLEAR))
    assert api.as_tenant(t, "PATCH", CURRENT, {"structure_flag_below": 100}).status_code == 200
    review = api.as_tenant(t, "GET", structure_of(d)).json()["data"]["review"]
    assert review["threshold"] == 1.0 and review["flag_count"] > 0
    assert all(f["page"] == 1 and f["bbox"] and f["what"] and f["confidence"] is not None for f in review["flags"])
    assert {f["kind"] for f in review["flags"]} <= {"heading", "content"}
    assert api.as_tenant(t, "PATCH", CURRENT, {"structure_flag_below": 0}).status_code == 200
    assert api.as_tenant(t, "GET", structure_of(d)).json()["data"]["review"]["flag_count"] == 0


def test_TC_STR01_008_C04_many_flags_send_the_document_to_review_and_the_review_is_in_every_format(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=text_pdf(CLEAR))
    assert api.as_tenant(t, "PATCH", CURRENT, {"structure_flag_below": 100}).status_code == 200
    review = api.as_tenant(t, "GET", structure_of(d)).json()["data"]["review"]
    assert review["required"] is True and "flagged as unclear" in review["reason"]
    md = api.as_tenant(t, "GET", structure_of(d) + "?format=markdown").json()["data"]
    assert md["review"]["required"] is True and md["review"]["flag_count"] == review["flag_count"]
