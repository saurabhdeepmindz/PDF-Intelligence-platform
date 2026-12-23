"""
@file    test_search_permission_api.py
@module  EPIC-SRC-01 Semantic search and knowledge base
@description Contract tests of the permission-aware results (US-SRC01-006) on API-SRC-01 and API-SRC-02: a document that is quarantined or deleted gives no result, no count and no answer; a change shows at the next search.
@story   US-SRC01-006
@ac      AC-SRC-25, AC-SRC-26, AC-SRC-27, AC-SRC-28, AC-SEC-SRC-01
@subtask ST-SRC01-006-BE-03
"""
from test_content_text_api import text_pdf
from test_documents_merge_split_api import make
from test_documents_upload_api import DOCS
from test_documents_validation_api import WITH_SCRIPT, send
from test_search_collections_api import COLS, new
from test_tenants_api import assert_error

SEARCH = "/api/v1/search/query"
ASK = "/api/v1/search/ask"
PDF = text_pdf([(72, 720, "The secret merger payment is due in thirty days.")])


def ids(api, t, body=None):
    r = api.as_tenant(t, "POST", SEARCH, {"query": "merger payment", **(body or {})})
    assert r.status_code == 200, r.text
    return r.json()["data"]


def test_TC_SRC01_006_C01_a_quarantined_document_is_never_a_result_and_is_not_counted(api):
    t = api.make_tenant()["id"]
    good = make(api, t, content=PDF)
    bad = send(api, t, WITH_SCRIPT).json()["data"]["document_id"]
    assert api.as_tenant(t, "GET", f"{DOCS}/{bad}").json()["data"]["status"] == "Quarantined"
    d = ids(api, t)
    assert {r["document"]["id"] for r in d["results"]} == {good} and bad not in str(d)
    assert d["documents_searched"] == 1 and d["documents_skipped"] == 0
    assert ids(api, t, {"document_id": bad})["results"] == []


def test_TC_SRC01_006_C02_a_document_that_is_deleted_disappears_at_the_next_search(api):
    t = api.make_tenant()["id"]
    d1, d2 = make(api, t, content=PDF), make(api, t, content=PDF)
    assert {r["document"]["id"] for r in ids(api, t)["results"]} == {d1, d2}
    assert api.as_tenant(t, "DELETE", f"{DOCS}/{d1}").status_code == 204
    assert {r["document"]["id"] for r in ids(api, t)["results"]} == {d2}


def test_TC_SRC01_006_C03_an_answer_is_never_taken_from_a_document_that_is_not_shown(api):
    t = api.make_tenant()["id"]
    bad = send(api, t, WITH_SCRIPT).json()["data"]["document_id"]
    c = new(api, t)
    api.as_tenant(t, "PUT", f"{COLS}/{c['id']}/documents/{bad}")
    a = api.as_tenant(t, "POST", ASK, {"question": "When is the merger payment due?", "collection_ids": [c["id"]]}).json()["data"]
    assert a["answered"] is False and a["answer"] is None and a["sources"] == [] and a["documents_searched"] == 0
    good = make(api, t, content=PDF)
    api.as_tenant(t, "PUT", f"{COLS}/{c['id']}/documents/{good}")
    b = api.as_tenant(t, "POST", ASK, {"question": "When is the merger payment due?", "collection_ids": [c["id"]]}).json()["data"]
    assert b["answered"] is True and [s["document"]["id"] for s in b["sources"]] == [good]


def test_TC_SRC01_006_C04_a_document_of_another_tenant_is_never_seen_and_the_rule_needs_a_sign_in(api):
    a, b = api.make_tenant()["id"], api.make_tenant()["id"]
    make(api, a, content=PDF)
    other = ids(api, b)
    assert other["results"] == [] and other["total"] == 0 and other["documents_searched"] == 0
    assert_error(api.call("POST", SEARCH, None, {"query": "merger payment"}), 401, "UNAUTHENTICATED")
