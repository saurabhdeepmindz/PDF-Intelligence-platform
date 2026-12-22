"""
@file    test_content_translation_api.py
@module  EPIC-INS-01 AI document understanding and insights
@description Contract tests of the translation task on API-CNT-09 and API-CNT-10 (US-INS01-006): the text in the language asked for with the structure, numbering and order of the original, the machine-produced label and the link to the original, the request for human review, the refusals.
@story   US-INS01-006
@ac      AC-INS-24, AC-INS-25, AC-INS-26, AC-INS-27, AC-SEC-INS-02
@subtask ST-INS01-006-BE-01
"""
from test_content_text_api import text_pdf
from test_documents_merge_split_api import make
from test_documents_upload_api import DOCS
from test_tenants_api import assert_error

AGREEMENT = text_pdf(
    [(72, 740, "Supply Agreement", 28), (72, 700, "1 Terms", 18), (72, 670, "The supplier shall deliver the goods within thirty days."), (72, 650, "1.1 Payment is due within forty days of the invoice."), (72, 610, "2 Notice", 18), (72, 580, "Either party may terminate this agreement with written notice.")],
    [(72, 740, "3 Customer", 18), (72, 710, "The customer shall pay the total amount.")],
)


def insights(doc):
    return f"{DOCS}/{doc}/content/insights"


def blocks(data):
    return [b for s in data["translation"]["sections"] for b in s["blocks"]]


def test_TC_INS06_001_C01_the_text_is_given_in_the_language_asked_for_with_the_structure_and_numbering_kept(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=AGREEMENT)
    r = api.as_tenant(t, "GET", insights(d) + "?tasks=translation&target_language=es")
    assert r.status_code == 200, r.text
    data = r.json()["data"]
    assert data["tasks"] == ["translation"] and data["classification"] is None
    tr = data["translation"]
    assert tr["target_language"] == "es" and tr["model"] == "stand-in-translator-1" and tr["generated_by"] == "ai" and tr["note"] is None and tr["structure_preserved"] is True
    by = {b["source_text"]: b for b in blocks(data)}
    assert by["1.1 Payment is due within forty days of the invoice."]["text"].startswith("1.1 ")
    assert by["Either party may terminate this agreement with written notice."]["text"] == "Cualquiera parte puede terminar this acuerdo con escrito aviso."
    assert [s["number"] for s in tr["sections"] if s["number"]] == ["1", "2", "3"]
    assert next(s for s in tr["sections"] if s["source_title"] == "Terms")["title"] == "Términos"
    orders = [b["order"] for b in blocks(data)]
    assert orders == sorted(orders)
    assert all(b["page"] >= 1 and b["block_id"] and set(b["bbox"]) >= {"x", "y", "width", "height"} for b in blocks(data))


def test_TC_INS06_001_C02_the_translation_is_machine_produced_and_linked_to_the_original(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=AGREEMENT)
    tr = api.as_tenant(t, "GET", insights(d) + "?tasks=translation&target_language=fr").json()["data"]["translation"]
    assert tr["machine_produced"] is True and tr["status"] == "machine_draft" and tr["needs_review"] in (True, False)
    assert tr["original"]["document_id"] == d and tr["original"]["version"] == 1 and len(tr["original"]["section_ids"]) == len(tr["sections"])


def test_TC_INS06_001_C03_pages_or_a_section_can_be_chosen_and_a_wrong_scope_is_refused(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=AGREEMENT)
    tr = api.as_tenant(t, "GET", insights(d) + "?tasks=translation&target_language=de&scope=pages&pages=2").json()["data"]["translation"]
    assert [b["source_text"] for s in tr["sections"] for b in s["blocks"]] == ["The customer shall pay the total amount."] and tr["pages"] == "2"
    assert_error(api.as_tenant(t, "GET", insights(d) + "?tasks=translation&target_language=de&scope=pages&pages=9"), 422, "VALIDATION_FAILED")
    assert_error(api.as_tenant(t, "GET", insights(d) + "?tasks=translation&target_language=de&scope=section&section_id=snope"), 404, "NOT_FOUND")


def test_TC_INS06_001_C04_a_language_the_model_does_not_offer_is_said_plainly(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=AGREEMENT)
    tr = api.as_tenant(t, "GET", insights(d) + "?tasks=translation&target_language=hi").json()["data"]["translation"]
    assert tr["sections"] == [] and tr["needs_review"] is True and tr["note"] == "the model does not translate into hi; it offers: es, fr, de"


def test_TC_INS06_001_C05_a_translation_can_be_queued_for_human_review(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=AGREEMENT)
    r = api.as_tenant(t, "POST", insights(d), {"tasks": ["translation"], "target_language": "de", "for_review": True})
    assert r.status_code == 202, r.text
    assert r.json()["data"]["tasks"] == ["translation"]
    for body in ({"tasks": ["translation"]}, {"tasks": ["translation"], "target_language": "German"}, {"tasks": ["translation"], "target_language": "de", "for_review": "yes"},
                 {"tasks": ["entities"], "target_language": "de"}, {"tasks": ["entities"], "scope": "pages"}):
        assert_error(api.as_tenant(t, "POST", insights(d), body), 422, "VALIDATION_FAILED")


def test_TC_INS06_001_C06_a_wrong_query_another_tenant_and_no_sign_in_get_nothing(api):
    a, b = api.make_tenant()["id"], api.make_tenant()["id"]
    d = make(api, a, content=AGREEMENT)
    for q in ("?tasks=translation", "?tasks=translation&target_language=Spanish", "?tasks=translation&target_language=es&for_review=true"):
        assert_error(api.as_tenant(a, "GET", insights(d) + q), 422, "VALIDATION_FAILED")
    other = api.as_tenant(b, "GET", insights(d) + "?tasks=translation&target_language=es")
    assert_error(other, 404, "NOT_FOUND")
    assert "supplier" not in other.text
    assert_error(api.call("GET", insights(d) + "?tasks=translation&target_language=es", None), 401, "UNAUTHENTICATED")
