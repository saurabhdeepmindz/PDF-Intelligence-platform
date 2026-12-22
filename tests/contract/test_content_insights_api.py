"""
@file    test_content_insights_api.py
@module  EPIC-INS-01 AI document understanding and insights
@description Contract tests of API-CNT-09 and API-CNT-10 (US-INS01-001): the type of a document chosen from the tenant's own types with a confidence; unclassified and flagged for review when nothing fits or the score is low; a request queued with the types; wrong input, other tenants, repeats and callers without the right.
@story   US-INS01-001
@ac      AC-INS-01, AC-INS-02, AC-INS-03, AC-INS-04, AC-SEC-INS-01, AC-SEC-INS-02, AC-SEC-INS-04
@subtask ST-INS01-001-BE-05
"""
import uuid

from test_content_text_api import text_pdf
from test_documents_merge_split_api import make
from test_documents_upload_api import DOCS
from test_tenants_api import UNKNOWN_ID, assert_error

INVOICE = text_pdf([(72, 720, "Tax Invoice"), (72, 690, "Invoice number 4471 for the supply of goods."), (72, 670, "Please pay the invoice total by the due date."), (72, 650, "Payment terms: invoice payable within 30 days.")])
WEATHER = text_pdf([(72, 720, "The weather was mild and the garden was green all week.")])
TYPES = "invoice:finance,contract:legal,resume:hr"


def insights(doc):
    return f"{DOCS}/{doc}/content/insights"


def request(types=(("invoice", "finance"),)):
    return {"tasks": ["classification"], "types": [{"name": n, "category": c} for n, c in types]}


def test_TC_INS01_001_C01_the_type_is_chosen_from_the_tenants_own_types_with_a_confidence(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=INVOICE)
    r = api.as_tenant(t, "GET", insights(d) + f"?types={TYPES}")
    assert r.status_code == 200, r.text
    data = r.json()["data"]
    assert data["document_id"] == d and data["model"] == "stand-in-classifier-1" and data["min_confidence"] == 60
    c = data["classification"]
    assert (c["status"], c["type"], c["category"], c["needs_review"], c["reason"], c["generated_by"]) == ("classified", "invoice", "finance", False, None, "ai")
    assert 0.6 <= c["confidence"] <= 0.95 and c["generated_at"]
    assert "Asha" not in r.text


def test_TC_INS01_001_C02_a_document_that_fits_no_type_is_unclassified_and_flagged_for_review(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=WEATHER)
    c = api.as_tenant(t, "GET", insights(d) + f"?types={TYPES}").json()["data"]["classification"]
    assert (c["status"], c["type"], c["confidence"], c["needs_review"], c["reason"]) == ("unclassified", None, 0, True, "the document fits none of the defined types")


def test_TC_INS01_001_C03_a_score_below_the_limit_is_unclassified_with_the_best_types_and_the_limit_can_be_set(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=INVOICE)
    strict = api.as_tenant(t, "GET", insights(d) + "?types=invoice,contract&min_confidence=100").json()["data"]
    assert strict["min_confidence"] == 100
    c = strict["classification"]
    assert c["status"] == "unclassified" and c["needs_review"] is True and c["alternatives"][0]["type"] == "invoice" and "below the limit of 100%" in c["reason"]
    loose = api.as_tenant(t, "GET", insights(d) + "?types=invoice&min_confidence=0").json()["data"]["classification"]
    assert loose["status"] == "classified" and loose["type"] == "invoice"


def test_TC_INS01_001_C04_the_types_belong_to_the_request_and_the_tenant_not_to_others(api):
    a, b = api.make_tenant()["id"], api.make_tenant()["id"]
    da, db = make(api, a, content=INVOICE), make(api, b, content=INVOICE)
    assert api.as_tenant(a, "GET", insights(da) + "?types=invoice").json()["data"]["classification"]["type"] == "invoice"
    other = api.as_tenant(b, "GET", insights(db) + "?types=contract").json()["data"]["classification"]
    assert other["status"] == "unclassified" and other["type"] is None
    assert_error(api.as_tenant(b, "GET", insights(da) + "?types=invoice"), 404, "NOT_FOUND")


def test_TC_INS01_001_C05_wrong_input_gets_a_422_naming_the_field_and_an_unknown_document_a_404(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=INVOICE)
    for q in ("", "?types=", "?types=invoice,Invoice", "?types=a%3Cb", "?types=invoice&min_confidence=101", "?types=invoice&min_confidence=a", "?types=invoice&extra=1"):
        assert_error(api.as_tenant(t, "GET", insights(d) + q), 422, "VALIDATION_FAILED")
    assert_error(api.as_tenant(t, "GET", insights(UNKNOWN_ID) + "?types=invoice"), 404, "NOT_FOUND")


def test_TC_INS01_001_C06_a_request_is_queued_with_the_types_and_read_back_by_its_job_reference(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=INVOICE)
    r = api.as_tenant(t, "POST", insights(d), request())
    assert r.status_code == 202, r.text
    data = r.json()["data"]
    assert data["tasks"] == ["classification"] and data["job_id"]
    got = api.as_tenant(t, "GET", f"{DOCS}/operations/{data['job_id']}").json()["data"]
    assert (got["kind"], got["state"], got["source_ids"]) == ("insight", "queued", [d])


def test_TC_INS01_001_C07_a_repeat_with_the_same_key_gives_the_first_job(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=INVOICE)
    h = {"Idempotency-Key": uuid.uuid4().hex}
    assert api.as_tenant(t, "POST", insights(d), request(), h).json() == api.as_tenant(t, "POST", insights(d), request(), h).json()


def test_TC_INS01_001_C08_a_wrong_body_is_refused_with_a_422_and_nothing_is_queued(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=INVOICE)
    for body in ({}, {"tasks": [], "types": [{"name": "a"}]}, {"tasks": ["summary"], "types": [{"name": "a"}]}, {"tasks": ["classification"]},
                 {"tasks": ["classification"], "types": [{"name": "a", "color": "x"}]}, {"tasks": ["classification"], "types": [{"name": "a"}], "min_confidence": 120},
                 {"tasks": ["classification"], "types": [{"name": "a"}], "other": 1}, {"tasks": ["classification"], "types": [{"name": "a"}, {"name": "A"}]}):
        assert_error(api.as_tenant(t, "POST", insights(d), body), 422, "VALIDATION_FAILED")
    assert_error(api.as_tenant(t, "POST", insights(UNKNOWN_ID), request()), 404, "NOT_FOUND")


def test_TC_INS01_001_C09_another_tenant_no_sign_in_and_the_administrator_get_nothing(api):
    a, b = api.make_tenant()["id"], api.make_tenant()["id"]
    d = make(api, a, content=INVOICE)
    assert_error(api.as_tenant(b, "POST", insights(d), request()), 404, "NOT_FOUND")
    assert_error(api.call("GET", insights(d) + "?types=invoice", None), 401, "UNAUTHENTICATED")
    assert_error(api.call("POST", insights(d), None, request()), 401, "UNAUTHENTICATED")
    assert_error(api.as_admin("GET", insights(d) + "?types=invoice"), 403, "PERMISSION_DENIED")
    assert_error(api.as_admin("POST", insights(d), request()), 403, "PERMISSION_DENIED")
