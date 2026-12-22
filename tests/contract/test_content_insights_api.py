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
    assert data["document_id"] == d and data["tasks"] == ["classification"] and data["summary"] is None
    c = data["classification"]
    assert c["model"] == "stand-in-classifier-1" and c["min_confidence"] == 60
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
    c = api.as_tenant(t, "GET", insights(d) + "?types=invoice,contract&min_confidence=100").json()["data"]["classification"]
    assert c["min_confidence"] == 100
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
    for q in ("", "?types=", "?tasks=translation", "?tasks=entities&kinds=colour", "?tasks=entities&flag_below=101", "?tasks=summary&scope=pages", "?tasks=summary&scope=sections", "?tasks=summary&length=huge", "?tasks=summary&save=true", "?types=invoice,Invoice", "?types=a%3Cb", "?types=invoice&min_confidence=101", "?types=invoice&min_confidence=a", "?types=invoice&extra=1"):
        assert_error(api.as_tenant(t, "GET", insights(d) + q), 422, "VALIDATION_FAILED")
    assert_error(api.as_tenant(t, "GET", insights(UNKNOWN_ID) + "?types=invoice"), 404, "NOT_FOUND")


REPORT = text_pdf(
    [(72, 720, "The platform processed many documents during the quarter."), (72, 700, "Documents were sorted by type and checked by reviewers."), (72, 680, "The total cost of the quarter was 4200 and the risk of delay was low."), (72, 660, "Reviewers corrected the headings of several documents.")],
    [(72, 720, "The system uses a queue for each tenant."), (72, 700, "Documents were processed faster than planned.")],
)


def test_TC_INS02_001_C01_a_summary_is_given_with_sentences_that_point_back_to_the_page_and_place(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=REPORT)
    r = api.as_tenant(t, "GET", insights(d) + "?tasks=summary")
    assert r.status_code == 200, r.text
    data = r.json()["data"]
    assert data["tasks"] == ["summary"] and data["classification"] is None
    m = data["summary"]
    assert (m["scope"], m["length"], m["audience"], m["generated_by"], m["model"], m["note"]) == ("document", "medium", "general", "ai", "stand-in-summariser-1", None)
    assert m["text"] == " ".join(x["text"] for x in m["sentences"]) and m["generated_at"] and len(m["sentences"]) >= 3
    for x in m["sentences"]:
        assert x["page"] in (1, 2) and x["block_id"] and x["section_id"] and set(x["bbox"]) >= {"x", "y", "width", "height"}
    assert set(m["sections"]) <= {x["section_id"] for x in m["sentences"]}


def test_TC_INS02_001_C02_the_length_the_audience_and_the_pages_can_be_set(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=REPORT)
    get = lambda q: api.as_tenant(t, "GET", insights(d) + "?tasks=summary" + q).json()["data"]["summary"]  # noqa: E731
    assert len(get("&length=short")["sentences"]) == 3
    assert "4200" in get("&length=short&audience=executive")["text"]
    two = get("&scope=pages&pages=2")
    assert two["pages"] == [2, 2] and all(x["page"] == 2 for x in two["sentences"])
    assert_error(api.as_tenant(t, "GET", insights(d) + "?tasks=summary&scope=pages&pages=9"), 422, "VALIDATION_FAILED")
    assert_error(api.as_tenant(t, "GET", insights(d) + "?tasks=summary&scope=section&section_id=s99"), 404, "NOT_FOUND")


def test_TC_INS02_001_C03_classification_and_summary_can_be_asked_together_and_a_summary_request_is_queued_with_its_options(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=REPORT)
    both = api.as_tenant(t, "GET", insights(d) + "?tasks=classification,summary&types=report").json()["data"]
    assert both["tasks"] == ["classification", "summary"] and both["classification"] and both["summary"]
    r = api.as_tenant(t, "POST", insights(d), {"tasks": ["summary"], "scope": "pages", "pages": "1-2", "length": "short", "audience": "executive", "save": True})
    assert r.status_code == 202, r.text
    assert r.json()["data"]["tasks"] == ["summary"]
    for body in ({"tasks": ["summary"], "save": "yes"}, {"tasks": ["summary"], "scope": "pages"}, {"tasks": ["summary"], "types": [{"name": "a"}]}, {"tasks": ["classification"], "types": [{"name": "a"}], "length": "short"}):
        assert_error(api.as_tenant(t, "POST", insights(d), body), 422, "VALIDATION_FAILED")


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


ENTITIES = text_pdf([(72, 720, "Agreement dated 12 March 2025 between Mr Asha Rao and Northwind Traders Pvt Ltd."), (72, 700, "Invoice No: INV-2025-0042 for Rs. 1,25,000 payable by 2025-04-30. Contact: asha@example.com."), (72, 680, "Signed by A. Rao and countersigned by Asha Rao of Northwind Traders Limited."), (72, 660, "5.1 The supplier shall deliver the goods on time and hereby agrees to indemnify the buyer.")])


def test_TC_INS03_001_C01_the_entities_are_given_with_kind_text_page_place_and_confidence(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=ENTITIES)
    r = api.as_tenant(t, "GET", insights(d) + "?tasks=entities")
    assert r.status_code == 200, r.text
    n = r.json()["data"]["entities"]
    assert n["model"] == "stand-in-entities-1" and n["generated_by"] == "ai" and n["truncated"] is False and n["note"] is None
    by = {}
    for e in n["entities"]:
        by.setdefault(e["kind"], []).append(e)
        assert e["page"] == 1 and e["block_id"] and e["end"] > e["start"] and 0 <= e["confidence"] <= 1 and set(e["bbox"]) >= {"x", "y", "width", "height"}
    assert {e["text"] for e in by["date"]} == {"12 March 2025", "2025-04-30"}
    assert [(e["text"], e["normalized"]) for e in by["amount"]] == [("Rs. 1,25,000", "INR 125000")]
    assert {"INV-2025-0042", "asha@example.com"} <= {e["text"] for e in by["identifier"]}
    assert len(by["clause"]) == 1 and {"person", "organisation"} <= set(by)


def test_TC_INS03_001_C02_the_kinds_can_be_chosen_and_the_same_entity_is_grouped(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=ENTITIES)
    n = api.as_tenant(t, "GET", insights(d) + "?tasks=entities&kinds=person,organisation").json()["data"]["entities"]
    assert n["kinds"] == ["person", "organisation"] and {e["kind"] for e in n["entities"]} == {"person", "organisation"}
    org = [g for g in n["groups"] if g["kind"] == "organisation"]
    assert len(org) == 1 and sorted(org[0]["variants"]) == ["Northwind Traders Limited", "Northwind Traders Pvt Ltd"]
    people = [g for g in n["groups"] if g["kind"] == "person"]
    assert len(people) == 1 and sorted(people[0]["variants"]) == ["A. Rao", "Asha Rao"]
    assert {e["group_id"] for e in n["entities"] if e["kind"] == "person"} == {people[0]["group_id"]}


def test_TC_INS03_001_C03_an_entity_request_is_queued_with_its_kinds_and_wrong_options_are_refused(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=ENTITIES)
    r = api.as_tenant(t, "POST", insights(d), {"tasks": ["entities"], "kinds": ["person", "date"], "flag_below": 70})
    assert r.status_code == 202, r.text
    assert r.json()["data"]["tasks"] == ["entities"]
    for body in ({"tasks": ["entities"], "kinds": ["colour"]}, {"tasks": ["entities"], "flag_below": "x"}, {"tasks": ["summary"], "kinds": ["person"]}):
        assert_error(api.as_tenant(t, "POST", insights(d), body), 422, "VALIDATION_FAILED")
