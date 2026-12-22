"""
@file    test_content_key_points_api.py
@module  EPIC-INS-01 AI document understanding and insights
@description Contract tests of the key points task on API-CNT-09 and API-CNT-10 (US-INS01-007): obligations, deadlines, risks and action items with their page and clause, deadlines as dates with the text they were read from, the statement that it is a reading and not legal advice, the refusals.
@story   US-INS01-007
@ac      AC-INS-28, AC-INS-29, AC-INS-30, AC-INS-31, AC-SEC-INS-02
@subtask ST-INS01-007-BE-01
"""
from test_content_text_api import text_pdf
from test_documents_merge_split_api import make
from test_documents_upload_api import DOCS
from test_tenants_api import assert_error

CONTRACT = text_pdf(
    [(72, 740, "Service Contract", 28), (72, 700, "1 Services", 18), (72, 670, "The supplier shall provide the services described in Annex A. Late delivery attracts a penalty of two percent."), (72, 620, "2 Payment", 18), (72, 590, "2.1 The customer must pay each invoice by 30 April 2027. Interest is charged on late payment."), (72, 570, "Please submit the signed copy within 15 days of receipt.")],
    [(72, 740, "3 Notices", 18), (72, 710, "A notice must reach the other party before 31/02/2027 to count.")],
)


def insights(doc):
    return f"{DOCS}/{doc}/content/insights"


def kp(api, t, d, q=""):
    r = api.as_tenant(t, "GET", insights(d) + "?tasks=key_points" + q)
    assert r.status_code == 200, r.text
    return r.json()["data"]["key_points"]


def test_TC_INS07_001_C01_obligations_deadlines_risks_and_actions_are_found(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=CONTRACT)
    k = kp(api, t, d)
    by = {}
    for i in k["items"]:
        by.setdefault(i["kind"], []).append(i["text"])
    assert "The supplier shall provide the services described in Annex A." in by["obligation"] and "2.1 The customer must pay each invoice by 30 April 2027." in by["obligation"]
    assert {"Late delivery attracts a penalty of two percent.", "Interest is charged on late payment."} <= set(by["risk"])
    assert by["action_item"] == ["Please submit the signed copy within 15 days of receipt."] and len(by["deadline"]) == 2 and by["key_point"]
    assert k["model"] == "stand-in-key-points-1" and k["generated_by"] == "ai" and k["note"] is None and k["counts"]["obligation"] == len(by["obligation"])


def test_TC_INS07_001_C02_each_item_links_to_its_page_and_clause(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=CONTRACT)
    items = kp(api, t, d)["items"]
    pay = next(i for i in items if i["kind"] == "obligation" and "customer must pay" in i["text"])
    assert pay["page"] == 1 and pay["clause"] == "2.1" and pay["block_id"] and pay["section_id"]
    sup = next(i for i in items if i["kind"] == "obligation" and "supplier" in i["text"])
    assert sup["clause"].startswith("1") and "Services" in sup["clause"]
    assert all(i["item_id"] and i["end"] > i["start"] and set(i["bbox"]) >= {"x", "y", "width", "height"} and 0 <= i["confidence"] <= 1 for i in items)


def test_TC_INS07_001_C03_a_deadline_is_a_date_with_the_text_it_was_read_from(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=CONTRACT)
    dl = [i for i in kp(api, t, d)["items"] if i["kind"] == "deadline"]
    assert {(i["date"], i["date_text"], i["period_days"]) for i in dl} == {("2027-04-30", "30 April 2027", None), (None, "within 15 days", 15)}
    assert not [i for i in kp(api, t, d, "&scope=pages&pages=2")["items"] if i["kind"] == "deadline"]


def test_TC_INS07_001_C04_the_answer_says_it_is_a_reading_and_not_legal_advice(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=CONTRACT)
    assert kp(api, t, d)["disclaimer"] == "this is a reading of the text of the document and is not legal advice"
    none = kp(api, t, d, "&items=deadline&scope=pages&pages=2")
    assert none["items"] == [] and none["note"] == "no item of these kinds was found in the text" and "not legal advice" in none["disclaimer"]


def test_TC_INS07_001_C05_the_kinds_can_be_chosen_and_a_request_queued(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=CONTRACT)
    k = kp(api, t, d, "&items=risk,obligation")
    assert k["kinds"] == ["risk", "obligation"] and {i["kind"] for i in k["items"]} == {"risk", "obligation"}
    r = api.as_tenant(t, "POST", insights(d), {"tasks": ["key_points"], "items": ["risk", "deadline"], "flag_below": 70, "scope": "pages", "pages": "1"})
    assert r.status_code == 202, r.text
    assert r.json()["data"]["tasks"] == ["key_points"]


def test_TC_INS07_001_C06_wrong_options_other_tenants_and_no_sign_in_get_nothing(api):
    a, b = api.make_tenant()["id"], api.make_tenant()["id"]
    d = make(api, a, content=CONTRACT)
    for q in ("&items=colour", "&flag_below=101", "&scope=pages", "&scope=section&section_id=snope"):
        assert api.as_tenant(a, "GET", insights(d) + "?tasks=key_points" + q).status_code in (404, 422)
    assert_error(api.as_tenant(a, "GET", insights(d) + "?tasks=key_points&items=colour"), 422, "VALIDATION_FAILED")
    for body in ({"tasks": ["key_points"], "items": ["colour"]}, {"tasks": ["entities"], "items": ["risk"]}, {"tasks": ["summary"], "flag_below": 50}):
        assert_error(api.as_tenant(a, "POST", insights(d), body), 422, "VALIDATION_FAILED")
    other = api.as_tenant(b, "GET", insights(d) + "?tasks=key_points")
    assert_error(other, 404, "NOT_FOUND")
    assert "supplier" not in other.text
    assert_error(api.call("GET", insights(d) + "?tasks=key_points", None), 401, "UNAUTHENTICATED")
