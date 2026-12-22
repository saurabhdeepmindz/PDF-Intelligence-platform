"""
@file    test_content_rewrite_api.py
@module  EPIC-INS-01 AI document understanding and insights
@description Contract tests of the rewrite task on API-CNT-09 and API-CNT-10 (US-INS01-008): a simpler version of the text labelled as a rewrite and linked to the original, the original never changed, the reading level, the refusals.
@story   US-INS01-008
@ac      AC-INS-32, AC-INS-33, AC-INS-34, AC-INS-35, AC-SEC-INS-02
@subtask ST-INS01-008-BE-01
"""
from test_content_text_api import text_pdf
from test_documents_merge_split_api import make
from test_documents_upload_api import DOCS
from test_tenants_api import assert_error

LONG = "The purchaser shall remunerate the supplier prior to the commencement of delivery, and the supplier shall utilise the requisite materials in accordance with the specification herein; the aforementioned obligations shall continue until the agreement ends."
AGREEMENT = text_pdf(
    [(72, 740, "Supply Agreement", 28), (72, 700, "1 Terms", 18), (72, 670, LONG), (72, 640, "1.1 In the event that the buyer is late, the supplier may terminate."), (72, 600, "2 Notice", 18), (72, 570, "Either party may end this agreement with written notice.")],
    [(72, 740, "3 Customer", 18), (72, 710, "The customer pays the total amount.")],
)


def insights(doc):
    return f"{DOCS}/{doc}/content/insights"


def rw(api, t, d, q=""):
    r = api.as_tenant(t, "GET", insights(d) + "?tasks=rewrite" + q)
    assert r.status_code == 200, r.text
    return r.json()["data"]["rewrite"]


def blocks(x):
    return [b for s in x["sections"] for b in s["blocks"]]


def test_TC_INS08_001_C01_a_simpler_version_of_the_text_is_given(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=AGREEMENT)
    x = rw(api, t, d)
    b = next(b for b in blocks(x) if b["source_text"].startswith("The purchaser"))
    assert b["text"] == "The buyer must pay the supplier before the start of delivery, and the supplier must use the needed materials following the specification in this document. The earlier duties must continue until the agreement ends."
    assert x["level"] == "simple" and x["model"] == "stand-in-rewriter-1" and x["generated_by"] == "ai" and x["note"] is None
    assert x["readability"]["words_per_sentence_after"] < x["readability"]["words_per_sentence_before"]
    assert next(b for b in blocks(x) if b["source_text"].startswith("1.1"))["text"].startswith("1.1 ")


def test_TC_INS08_001_C02_the_rewrite_is_labelled_and_linked_to_the_original_and_the_original_is_not_changed(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=AGREEMENT)
    before = api.as_tenant(t, "GET", f"{DOCS}/{d}/content/structure").json()["data"]
    x = rw(api, t, d)
    assert x["rewrite"] is True and x["original_unchanged"] is True
    assert x["original"]["document_id"] == d and x["original"]["version"] == 1 and len(x["original"]["section_ids"]) == len(x["sections"])
    assert all(b["block_id"] and b["source_text"] and b["page"] >= 1 and set(b["bbox"]) >= {"x", "y", "width", "height"} for b in blocks(x))
    assert api.as_tenant(t, "GET", f"{DOCS}/{d}/content/structure").json()["data"] == before


def test_TC_INS08_001_C03_pages_can_be_chosen_and_a_wrong_scope_is_refused(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=AGREEMENT)
    x = rw(api, t, d, "&scope=pages&pages=2")
    assert [b["source_text"] for b in blocks(x)] == ["The customer pays the total amount."] and x["note"] == "the text is already plain; nothing needed changing"
    assert_error(api.as_tenant(t, "GET", insights(d) + "?tasks=rewrite&scope=pages&pages=9"), 422, "VALIDATION_FAILED")
    assert_error(api.as_tenant(t, "GET", insights(d) + "?tasks=rewrite&scope=section&section_id=snope"), 404, "NOT_FOUND")


def test_TC_INS08_001_C04_the_reading_level_is_taken_and_one_the_model_does_not_write_at_is_said_plainly(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=AGREEMENT)
    std = next(b for b in blocks(rw(api, t, d, "&level=standard")) if b["source_text"].startswith("The purchaser"))
    assert ". " not in std["text"] and "buyer must pay" in std["text"]
    pro = rw(api, t, d, "&level=professional")
    assert pro["sections"] == [] and pro["needs_review"] is True and pro["note"] == "the model does not write at the level professional; it offers: simple, standard"


def test_TC_INS08_001_C05_a_rewrite_can_be_queued_and_wrong_options_are_refused(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=AGREEMENT)
    r = api.as_tenant(t, "POST", insights(d), {"tasks": ["rewrite"], "level": "standard", "scope": "pages", "pages": "1"})
    assert r.status_code == 202, r.text
    assert r.json()["data"]["tasks"] == ["rewrite"]
    for body in ({"tasks": ["rewrite"], "level": "child"}, {"tasks": ["rewrite"], "level": 5}, {"tasks": ["entities"], "level": "simple"}):
        assert_error(api.as_tenant(t, "POST", insights(d), body), 422, "VALIDATION_FAILED")
    assert_error(api.as_tenant(t, "GET", insights(d) + "?tasks=rewrite&level=child"), 422, "VALIDATION_FAILED")


def test_TC_INS08_001_C06_another_tenant_and_no_sign_in_get_nothing(api):
    a, b = api.make_tenant()["id"], api.make_tenant()["id"]
    d = make(api, a, content=AGREEMENT)
    other = api.as_tenant(b, "GET", insights(d) + "?tasks=rewrite")
    assert_error(other, 404, "NOT_FOUND")
    assert "purchaser" not in other.text
    assert_error(api.call("GET", insights(d) + "?tasks=rewrite", None), 401, "UNAUTHENTICATED")
