"""
@file    test_content_questions_api.py
@module  EPIC-INS-01 AI document understanding and insights
@description Contract tests of API-CNT-12 (US-INS01-005): a question is answered only from the document with the page of each source; when the answer is not there the platform says so; the language; the refusals.
@story   US-INS01-005
@ac      AC-INS-19, AC-INS-20, AC-INS-21, AC-INS-22, AC-INS-23, AC-SEC-INS-01, AC-SEC-INS-02, AC-SEC-INS-04
@subtask ST-INS01-005-BE-05
"""
from test_content_text_api import text_pdf
from test_documents_merge_split_api import make
from test_documents_upload_api import DOCS
from test_tenants_api import UNKNOWN_ID, assert_error

CONTRACT = text_pdf([(72, 720, "The supplier shall deliver the goods within thirty days of the order date."), (72, 700, "Payment is due within forty five days of the invoice."), (72, 680, "Either party may terminate this agreement with ninety days written notice.")])


def questions(doc):
    return f"{DOCS}/{doc}/content/questions"


def test_TC_INS05_001_C01_a_question_is_answered_from_the_document_with_its_source(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=CONTRACT)
    r = api.as_tenant(t, "POST", questions(d), {"question": "When may either party terminate the agreement?"})
    assert r.status_code == 200, r.text
    a = r.json()["data"]
    assert a["document_id"] == d and a["answered"] is True and a["reason"] is None and a["model"] == "stand-in-questions-1" and a["generated_by"] == "ai"
    assert "ninety days" in a["answer"] and 0.6 <= a["confidence"] <= 0.9 and a["needs_review"] is False and a["language"] is None
    assert len(a["sources"]) == 1
    s = a["sources"][0]
    assert s["page"] == 1 and s["text"] == a["answer"] and s["block_id"] and s["end"] - s["start"] == len(a["answer"]) and "section_id" in s
    assert set(s["bbox"]) >= {"x", "y", "width", "height"}


def test_TC_INS05_001_C02_when_the_answer_is_not_in_the_document_the_platform_says_so(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=CONTRACT)
    a = api.as_tenant(t, "POST", questions(d), {"question": "What is the colour of the moon?"}).json()["data"]
    assert (a["answered"], a["answer"], a["reason"], a["confidence"], a["needs_review"], a["sources"]) == (False, None, "the document does not contain the answer to this question", 0, True, [])


def test_TC_INS05_001_C03_the_language_asked_for_is_taken_and_a_wrong_one_is_refused(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=CONTRACT)
    a = api.as_tenant(t, "POST", questions(d), {"question": "When may either party terminate the agreement?", "language": "hi"}).json()["data"]
    assert a["language"] == "hi" and a["note"] == "the stand-in model answers in the language of the document"
    assert_error(api.as_tenant(t, "POST", questions(d), {"question": "Is it so?", "language": "English"}), 422, "VALIDATION_FAILED")


def test_TC_INS05_001_C04_a_wrong_body_is_refused_with_a_422_naming_the_field(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=CONTRACT)
    for body in ({}, {"question": ""}, {"question": "x" * 1001}, {"question": 5}, {"question": "Is it so?", "top": 3}):
        assert_error(api.as_tenant(t, "POST", questions(d), body), 422, "VALIDATION_FAILED")
    assert "top" in api.as_tenant(t, "POST", questions(d), {"question": "Is it so?", "top": 3}).text
    assert_error(api.as_tenant(t, "POST", questions(UNKNOWN_ID), {"question": "Is it so?"}), 404, "NOT_FOUND")


def test_TC_INS05_001_C05_another_tenant_no_sign_in_and_the_administrator_get_nothing(api):
    a, b = api.make_tenant()["id"], api.make_tenant()["id"]
    d = make(api, a, content=CONTRACT)
    q = {"question": "When may either party terminate the agreement?"}
    other = api.as_tenant(b, "POST", questions(d), q)
    assert_error(other, 404, "NOT_FOUND")
    assert "ninety" not in other.text
    assert_error(api.call("POST", questions(d), None, q), 401, "UNAUTHENTICATED")
    assert_error(api.as_admin("POST", questions(d), q), 403, "PERMISSION_DENIED")
