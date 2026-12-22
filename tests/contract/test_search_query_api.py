"""
@file    test_search_query_api.py
@module  EPIC-SRC-01 Semantic search and knowledge base
@description Contract tests of API-SRC-01 (US-SRC01-001): the words asked for are found in the text and the sections of the documents of the caller's own tenant, with document, page, section and the marked words; filters; limits; the refusals.
@story   US-SRC01-001
@ac      AC-SRC-01, AC-SRC-02, AC-SRC-03, AC-SRC-04, AC-SRC-05, AC-SEC-SRC-01, AC-SEC-SRC-02, AC-SEC-SRC-04
@subtask ST-SRC01-001-BE-05, ST-SRC01-002-BE-03, ST-SRC01-003-BE-02
"""
from test_content_text_api import text_pdf
from test_documents_merge_split_api import make
from test_documents_upload_api import DOCS
from test_tenants_api import UNKNOWN_ID, assert_error

SEARCH = "/api/v1/search/query"
CONTRACT = text_pdf([(72, 720, "The supplier shall deliver the goods within thirty days of the order date."), (72, 700, "Payment is due within forty five days of the invoice."), (72, 680, "Either party may terminate this agreement with ninety days written notice.")])
NOTES = text_pdf([(72, 720, "The weather was mild and the garden was green all week."), (72, 700, "Payment of the annual fee is made in advance.")])


def test_TC_SRC01_001_C01_the_words_are_found_with_document_page_section_and_marked_words(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=CONTRACT)
    r = api.as_tenant(t, "POST", SEARCH, {"query": "payment invoice"})
    assert r.status_code == 200, r.text
    a = r.json()["data"]
    assert a["mode"] == "words" and a["engine"] == "stand-in-fulltext-1" and a["total"] >= 1 and a["limit"] == 10 and a["documents_searched"] == 1
    top = a["results"][0]
    assert top["document"]["id"] == d and top["page"] == 1 and top["block_id"] and "id" in top["section"] and set(top["bbox"]) >= {"x", "y", "width", "height"}
    assert "Payment" in top["extract"] and top["score"] > 0 and top["matched"] == ["payment", "invoice"]
    assert {top["extract"][h["start"]:h["end"]] for h in top["highlights"]} == {"Payment", "invoice"}


def test_TC_SRC01_001_C02_the_search_covers_all_documents_of_the_tenant_and_ranks_them(api):
    t = api.make_tenant()["id"]
    d1, d2 = make(api, t, content=CONTRACT), make(api, t, content=NOTES)
    a = api.as_tenant(t, "POST", SEARCH, {"query": "payment"}).json()["data"]
    assert {r["document"]["id"] for r in a["results"]} == {d1, d2} and a["documents_searched"] == 2
    scores = [r["score"] for r in a["results"]]
    assert scores == sorted(scores, reverse=True)
    one = api.as_tenant(t, "POST", SEARCH, {"query": "payment", "document_id": d2}).json()["data"]
    assert {r["document"]["id"] for r in one["results"]} == {d2}


def test_TC_SRC01_001_C03_filters_narrow_the_results_and_nothing_found_gives_a_hint(api):
    t = api.make_tenant()["id"]
    make(api, t, content=CONTRACT)
    far = api.as_tenant(t, "POST", SEARCH, {"query": "payment", "filters": {"created_to": "2020-01-01"}}).json()["data"]
    assert far["results"] == [] and far["hint"]
    near = api.as_tenant(t, "POST", SEARCH, {"query": "payment", "filters": {"created_from": "2020-01-01"}}).json()["data"]
    assert near["results"] and near["hint"] is None
    none = api.as_tenant(t, "POST", SEARCH, {"query": "zebraquartz"}).json()["data"]
    assert none["results"] == [] and none["total"] == 0 and "widen" in none["hint"]


def test_TC_SRC01_001_C04_the_number_of_results_and_the_length_of_the_query_are_limited(api):
    t = api.make_tenant()["id"]
    make(api, t, content=CONTRACT)
    a = api.as_tenant(t, "POST", SEARCH, {"query": "days notice payment", "limit": 1}).json()["data"]
    assert len(a["results"]) == 1 and a["total"] >= 1
    for body in ({"query": "x" * 201}, {"query": "payment", "limit": 51}, {"query": "payment", "limit": 0}):
        assert_error(api.as_tenant(t, "POST", SEARCH, body), 422, "VALIDATION_FAILED")


def test_TC_SRC01_001_C05_a_wrong_body_is_refused_with_a_422_naming_the_field(api):
    t = api.make_tenant()["id"]
    for body in ({}, {"query": ""}, {"query": 5}, {"query": "the of a"}, {"query": "payment", "mode": "fast"}, {"query": "payment", "document_id": "x"}, {"query": "payment", "top": 3},
                 {"query": "payment", "filters": {"tags": []}}, {"query": "payment", "filters": {"created_from": "2026-13-01"}}, {"query": "payment", "filters": {"color": "red"}}):
        assert_error(api.as_tenant(t, "POST", SEARCH, body), 422, "VALIDATION_FAILED")
    assert "top" in api.as_tenant(t, "POST", SEARCH, {"query": "payment", "top": 3}).text
    assert_error(api.as_tenant(t, "POST", SEARCH, {"query": "payment", "document_id": UNKNOWN_ID}), 404, "NOT_FOUND")


def test_TC_SRC01_001_C06_another_tenant_no_sign_in_and_the_administrator_get_nothing(api):
    a, b = api.make_tenant()["id"], api.make_tenant()["id"]
    d = make(api, a, content=CONTRACT)
    mine = api.as_tenant(a, "POST", SEARCH, {"query": "payment"}).json()["data"]
    assert mine["results"] and mine["results"][0]["document"]["id"] == d
    other = api.as_tenant(b, "POST", SEARCH, {"query": "payment"})
    assert other.status_code == 200 and other.json()["data"]["results"] == [] and d not in other.text
    assert_error(api.as_tenant(b, "POST", SEARCH, {"query": "payment", "document_id": d}), 404, "NOT_FOUND")
    assert_error(api.call("POST", SEARCH, None, {"query": "payment"}), 401, "UNAUTHENTICATED")
    assert_error(api.as_admin("POST", SEARCH, {"query": "payment"}), 403, "PERMISSION_DENIED")


def test_TC_SRC01_001_C07_a_deleted_document_is_no_longer_found(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=CONTRACT)
    assert api.as_tenant(t, "POST", SEARCH, {"query": "payment"}).json()["data"]["results"]
    assert api.as_tenant(t, "DELETE", f"{DOCS}/{d}").status_code == 204
    assert api.as_tenant(t, "POST", SEARCH, {"query": "payment"}).json()["data"]["results"] == []


def test_TC_SRC01_002_C01_passages_are_found_by_meaning_when_no_word_is_the_same(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=CONTRACT)
    a = api.as_tenant(t, "POST", SEARCH, {"query": "cancel the contract", "mode": "meaning"}).json()["data"]
    assert a["mode"] == "meaning" and a["model"] == "stand-in-embedding-1" and a["engine"] == "stand-in-embedding-1"
    assert a["results"] and all(r["score"] >= 0.2 and r["matched"] == [] for r in a["results"])
    assert any("terminate" in r["extract"] and r["document"]["id"] == d for r in a["results"])
    scores = [r["score"] for r in a["results"]]
    assert scores == sorted(scores, reverse=True)
    words = api.as_tenant(t, "POST", SEARCH, {"query": "cancel the contract"}).json()["data"]
    assert words["mode"] == "words" and words["model"] is None and words["results"] == []


def test_TC_SRC01_002_C02_a_meaning_search_stays_in_the_tenant_and_can_be_limited_to_one_document(api):
    a, b = api.make_tenant()["id"], api.make_tenant()["id"]
    d1, d2 = make(api, a, content=CONTRACT), make(api, a, content=NOTES)
    q = {"query": "fee for the year", "mode": "meaning"}
    both = api.as_tenant(a, "POST", SEARCH, q).json()["data"]
    assert {r["document"]["id"] for r in both["results"]} <= {d1, d2} and both["documents_searched"] == 2
    one = api.as_tenant(a, "POST", SEARCH, {**q, "document_id": d2}).json()["data"]
    assert one["results"] and {r["document"]["id"] for r in one["results"]} == {d2}
    other = api.as_tenant(b, "POST", SEARCH, q)
    assert other.status_code == 200 and other.json()["data"]["results"] == [] and d1 not in other.text and d2 not in other.text
    assert_error(api.as_tenant(b, "POST", SEARCH, {**q, "document_id": d2}), 404, "NOT_FOUND")


def test_TC_SRC01_003_C01_words_and_meaning_are_put_into_one_ranking_and_the_parts_are_shown(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=CONTRACT)
    a = api.as_tenant(t, "POST", SEARCH, {"query": "payment due within forty days", "mode": "both"}).json()["data"]
    assert a["mode"] == "both" and a["weights"] == {"words": 0.5, "meaning": 0.5} and a["model"] == "stand-in-embedding-1"
    assert a["engine"].startswith("hybrid(")
    top = a["results"][0]
    assert top["document"]["id"] == d and "Payment" in top["extract"] and top["matched"]
    assert top["scoring"]["words"] == 1 and top["scoring"]["meaning"] > 0.2 and 0 < top["score"] <= 1
    scores = [r["score"] for r in a["results"]]
    assert scores == sorted(scores, reverse=True)
    only_words = api.as_tenant(t, "POST", SEARCH, {"query": "payment due", "mode": "words"}).json()["data"]["results"][0]["scoring"]
    assert only_words["meaning"] is None and only_words["words"] > 0


def test_TC_SRC01_003_C02_the_weights_of_a_request_change_the_ranking_and_wrong_weights_are_refused(api):
    t = api.make_tenant()["id"]
    make(api, t, content=CONTRACT)
    q = {"query": "cancel the contract", "mode": "both"}
    meaning = api.as_tenant(t, "POST", SEARCH, {**q, "weights": {"words": 0, "meaning": 1}}).json()["data"]
    assert meaning["weights"] == {"words": 0, "meaning": 1} and meaning["results"] and meaning["results"][0]["score"] == meaning["results"][0]["scoring"]["meaning"]
    words = api.as_tenant(t, "POST", SEARCH, {**q, "weights": {"words": 1, "meaning": 0}}).json()["data"]
    assert all(r["score"] == 0 or r["scoring"]["words"] for r in words["results"])
    for body in ({"query": "payment", "weights": {"words": 1, "meaning": 1}}, {**q, "weights": {"words": 2, "meaning": 0}}, {**q, "weights": {"words": 0, "meaning": 0}}, {**q, "weights": {"words": 1}}, {**q, "weights": []}):
        assert_error(api.as_tenant(t, "POST", SEARCH, body), 422, "VALIDATION_FAILED")
