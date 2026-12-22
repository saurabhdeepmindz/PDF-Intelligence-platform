"""
@file    test_content_feedback_api.py
@module  EPIC-INS-01 AI document understanding and insights
@description Contract tests of API-CNT-13 (US-INS01-009): the feedback received on a document is summarised and grouped into themes with counts and examples, each comment and theme linked to the part of the document it refers to; the refusals.
@story   US-INS01-009
@ac      AC-INS-36, AC-INS-37, AC-INS-38, AC-INS-39, AC-INS-40, AC-SEC-INS-01, AC-SEC-INS-02, AC-SEC-INS-04
@subtask ST-INS01-009-BE-03
"""
from test_content_grounding_api import blocks_of
from test_content_text_api import text_pdf
from test_documents_merge_split_api import make
from test_documents_upload_api import DOCS
from test_tenants_api import UNKNOWN_ID, assert_error

CONTRACT = text_pdf([(72, 720, "The supplier shall deliver the goods within thirty days of the order date."), (72, 700, "Payment is due within forty five days of the invoice.")])
COMMENTS = [
    {"id": "c1", "text": "The payment terms are clear and helpful."},
    {"id": "c2", "text": "The payment schedule is confusing and unclear."},
    {"id": "c3", "text": "Payment deadline is not clear to me."},
    {"id": "c4", "text": "The delivery period is good."},
]


def feedback(doc):
    return f"{DOCS}/{doc}/content/feedback"


def test_TC_INS09_001_C01_the_feedback_is_summarised_and_grouped_into_themes(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=CONTRACT)
    r = api.as_tenant(t, "POST", feedback(d), {"comments": COMMENTS})
    assert r.status_code == 200, r.text
    a = r.json()["data"]
    assert a["document_id"] == d and a["total"] == 4 and a["model"] == "stand-in-feedback-1" and a["generated_by"] == "ai"
    assert a["sentiment"]["counts"] == {"positive": 2, "neutral": 0, "negative": 2} and a["sentiment"]["overall"] == "neutral"
    assert a["summary"].startswith("4 comments: 2 positive, 0 neutral and 2 negative")
    pay = next(x for x in a["themes"] if x["label"] == "payment")
    assert pay["count"] == 3 and pay["comment_ids"] == ["c1", "c2", "c3"] and pay["sentiment"] == {"positive": 1, "neutral": 0, "negative": 2}
    assert [e["id"] for e in pay["examples"]] == ["c1", "c2", "c3"] and pay["examples"][0]["text"] == COMMENTS[0]["text"]
    assert [c["sentiment"] for c in a["comments"]] == ["positive", "negative", "negative", "positive"]


def test_TC_INS09_001_C02_each_comment_and_theme_links_back_to_the_part_of_the_document(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=CONTRACT)
    first = api.as_tenant(t, "POST", feedback(d), {"comments": [{"id": "a", "text": "The payment terms are clear."}, {"id": "b", "text": "The payment terms are vague.", "page": 1}]}).json()["data"]
    assert first["comments"][1]["page"] == 1 and first["comments"][1]["block_id"] is None
    block_id = next(iter(blocks_of(api.as_tenant(t, "GET", f"{DOCS}/{d}/content/structure").json()["data"])))
    block = {"block_id": block_id, "page": 1}
    a = api.as_tenant(t, "POST", feedback(d), {"comments": [{"id": "a", "text": "The payment terms are clear.", "block_id": block["block_id"]}, {"id": "b", "text": "The payment terms are vague.", "block_id": block["block_id"]}]}).json()["data"]
    c = a["comments"][0]
    assert c["block_id"] == block["block_id"] and c["page"] == block["page"] and "section_id" in c and set(c["bbox"]) >= {"x", "y", "width", "height"}
    assert a["themes"][0]["refers_to"] == [{"page": block["page"], "section_id": c["section_id"], "block_id": block["block_id"], "bbox": c["bbox"]}]
    assert_error(api.as_tenant(t, "POST", feedback(d), {"comments": [{"id": "a", "text": "fine", "block_id": "nope"}]}), 422, "VALIDATION_FAILED")


def test_TC_INS09_001_C03_a_wrong_body_is_refused_with_a_422_naming_the_field(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=CONTRACT)
    for body in ({}, {"comments": []}, {"comments": [{"id": "a"}]}, {"comments": [{"id": "a", "text": "x"}, {"id": "a", "text": "y"}]}, {"comments": [{"id": "a", "text": "x"}], "max_themes": 99}, {"comments": [{"id": "a", "text": "x"}], "top": 3}):
        assert_error(api.as_tenant(t, "POST", feedback(d), body), 422, "VALIDATION_FAILED")
    assert "top" in api.as_tenant(t, "POST", feedback(d), {"comments": [{"id": "a", "text": "x"}], "top": 3}).text
    assert_error(api.as_tenant(t, "POST", feedback(UNKNOWN_ID), {"comments": COMMENTS}), 404, "NOT_FOUND")


def test_TC_INS09_001_C04_another_tenant_no_sign_in_and_the_administrator_get_nothing(api):
    a, b = api.make_tenant()["id"], api.make_tenant()["id"]
    d = make(api, a, content=CONTRACT)
    other = api.as_tenant(b, "POST", feedback(d), {"comments": COMMENTS})
    assert_error(other, 404, "NOT_FOUND")
    assert "payment" not in other.text
    assert_error(api.call("POST", feedback(d), None, {"comments": COMMENTS}), 401, "UNAUTHENTICATED")
    assert_error(api.as_admin("POST", feedback(d), {"comments": COMMENTS}), 403, "PERMISSION_DENIED")
