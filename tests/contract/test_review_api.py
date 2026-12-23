"""
@file    test_review_api.py
@module  EPIC-REV-01 Human review and editing
@description Contract tests of the review routes (US-REV01-001): the review of a document is opened on first use with the sections the platform found as the nodes to edit, each with number, title, text, page and source, the machine output beside it; the same draft is given again; only the tenant that owns the document reaches it.
@story   US-REV01-001
@ac      AC-REV-01, AC-REV-04, AC-SEC-REV-01, AC-SEC-REV-02, AC-SEC-REV-04
@subtask ST-REV01-001-BE-05
"""
from test_content_text_api import text_pdf
from test_documents_merge_split_api import make
from test_documents_upload_api import DOCS
from test_tenants_api import UNKNOWN_ID, assert_error

REVIEWS = "/api/v1/reviews"
H1 = text_pdf([(72, 700, "1. Fees", 16), (72, 670, "The late fee is five percent of the invoice and is paid with the next instalment."),
               (72, 620, "2. Warranty", 16), (72, 590, "The warranty period is twelve months from the date of delivery of the goods.")])


def test_TC_REV01_001_C01_the_review_is_opened_with_the_sections_as_nodes_to_edit(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=H1)
    r = api.as_tenant(t, "GET", f"{REVIEWS}/{d}")
    assert r.status_code == 200, r.text
    v = r.json()["data"]
    assert v["id"] == d and v["document_id"] == d and v["version"] == 1 and v["status"] == "open" and v["revision"] == 1 and v["stale"] is False and v["opened_by"] and v["claimed_by"] is None
    assert v["summary"]["nodes"] == len(v["nodes"]) >= 2 and v["summary"]["threshold"] > 0 and "review_required" in v["summary"]
    by = {n["title"]: n for n in v["nodes"] if n["title"]}
    fees = by["Fees"]
    assert fees["number"] == "1." and "late fee" in fees["text"] and fees["page"] == 1 and fees["has_source"] is True and fees["source"]["bbox"]["width"] > 0
    assert fees["edited"] is False and fees["removed"] is False and fees["original"] == {"number": "1.", "title": "Fees", "text": fees["text"]}
    assert by["Warranty"]["number"] == "2." and [n["order"] for n in v["nodes"]] == list(range(1, len(v["nodes"]) + 1))
    ids = {n["id"] for n in v["nodes"]}
    assert all(n["parent_id"] is None or n["parent_id"] in ids for n in v["nodes"])


def test_TC_REV01_001_C02_the_same_draft_is_given_again_and_the_opening_is_recorded_once_without_text(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=H1)
    a = api.as_tenant(t, "GET", f"{REVIEWS}/{d}").json()["data"]
    b = api.as_tenant(t, "GET", f"{REVIEWS}/{d}").json()["data"]
    assert a == b
    rows = [x for x in api.as_tenant(t, "GET", "/api/v1/audit/events?limit=100").json()["data"] if x["action"] == "review.opened"]
    assert len(rows) == 1 and rows[0]["result"] == "success" and rows[0]["detail"]["nodes"] == a["summary"]["nodes"]
    assert "late fee" not in str(rows) and "Warranty" not in str(rows)


def test_TC_REV01_001_C03_a_document_without_headings_is_still_one_node_to_edit(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=text_pdf([(72, 700, "Just one paragraph of plain text without any heading at all.")]))
    v = api.as_tenant(t, "GET", f"{REVIEWS}/{d}").json()["data"]
    assert v["summary"]["nodes"] >= 1 and any("plain text" in n["text"] for n in v["nodes"])


def test_TC_REV01_001_S01_other_tenants_unknown_ids_and_no_sign_in_never_reach_the_review(api):
    a, b = api.make_tenant()["id"], api.make_tenant()["id"]
    d = make(api, a, content=H1)
    api.as_tenant(a, "GET", f"{REVIEWS}/{d}")
    assert_error(api.as_tenant(b, "GET", f"{REVIEWS}/{d}"), 404, "NOT_FOUND")
    assert_error(api.as_tenant(a, "GET", f"{REVIEWS}/{UNKNOWN_ID}"), 404, "NOT_FOUND")
    assert_error(api.as_tenant(a, "GET", f"{REVIEWS}/not-an-id"), 404, "NOT_FOUND")
    assert_error(api.call("GET", f"{REVIEWS}/{d}", None), 401, "UNAUTHENTICATED")
    assert_error(api.as_admin("GET", f"{REVIEWS}/{d}"), 403, "PERMISSION_DENIED")
    assert api.as_tenant(a, "DELETE", f"{DOCS}/{d}").status_code == 204
    assert_error(api.as_tenant(a, "GET", f"{REVIEWS}/{d}"), 404, "NOT_FOUND")
