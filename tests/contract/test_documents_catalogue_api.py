"""
@file    test_documents_catalogue_api.py
@module  EPIC-DOC-01 Documents, versions and retention
@description Contract tests of the document catalogue (US-DOC01-004): API-DOC-06 lists the documents of the caller's tenant in pages, filtered, searched and sorted; API-DOC-07 reads one document with
             its metadata and the history of its processing. Only the tenant's own, not removed documents appear.
@story   US-DOC01-004
@ac      AC-DOC-06, AC-DOC-07, AC-DOC-08, AC-DOC-09, AC-DOC-10, AC-SEC-DOC-01, AC-SEC-DOC-02
"""
import requests

from test_documents_merge_split_api import make
from test_documents_upload_api import DOCS, tenant_token
from test_documents_validation_api import WITH_SCRIPT, send
from test_tenants_api import UNKNOWN_ID, assert_error


def upload_named(api, t, title, **fields):
    from test_documents_validation_api import pages
    import uuid
    files = {"file": (f"{title}.pdf", pages(2) + uuid.uuid4().hex.encode(), "application/pdf")}
    r = requests.post(api.base + DOCS, data={"title": title, **fields}, files=files, headers={"Authorization": f"Bearer {tenant_token(api, t)}"}, timeout=30)
    assert r.status_code == 202, r.text
    return r.json()["data"]["document_id"]


def test_TC_DOC01_004_C01_the_list_gives_an_entry_per_document_newest_first_with_its_catalogue_fields(api):
    t = api.make_tenant()["id"]
    a, b = upload_named(api, t, "First"), upload_named(api, t, "Second")
    r = api.as_tenant(t, "GET", DOCS)
    assert r.status_code == 200, r.text
    rows = r.json()["data"]
    assert [x["document_id"] for x in rows] == [b, a] and r.json()["meta"]["next_cursor"] is None
    e = rows[0]
    assert set(e) >= {"document_id", "title", "tags", "metadata", "status", "original_name", "size_bytes", "page_count", "uploaded_by", "created_at", "updated_at"}
    assert e["title"] == "Second" and e["page_count"] == 2 and e["size_bytes"] > 0


def test_TC_DOC01_004_C02_the_list_is_read_in_pages_with_a_cursor_and_a_maximum_page_size(api):
    t = api.make_tenant()["id"]
    ids = [upload_named(api, t, f"Doc {n}") for n in range(5)]
    first = api.as_tenant(t, "GET", DOCS + "?limit=2").json()
    second = api.as_tenant(t, "GET", DOCS + f"?limit=2&cursor={first['meta']['next_cursor']}").json()
    third = api.as_tenant(t, "GET", DOCS + f"?limit=2&cursor={second['meta']['next_cursor']}").json()
    got = [x["document_id"] for p in (first, second, third) for x in p["data"]]
    assert got == list(reversed(ids)) and third["meta"]["next_cursor"] is None
    assert_error(api.as_tenant(t, "GET", DOCS + "?limit=101"), 422, "VALIDATION_FAILED")
    assert_error(api.as_tenant(t, "GET", DOCS + "?limit=0"), 422, "VALIDATION_FAILED")
    assert len(api.as_tenant(t, "GET", DOCS + "?limit=100").json()["data"]) == 5


def test_TC_DOC01_004_C03_the_list_can_be_sorted_filtered_and_searched(api):
    t = api.make_tenant()["id"]
    a = upload_named(api, t, "Zebra report", tags=["invoice"])
    b = upload_named(api, t, "Apple memo", tags=["invoice", "q4"])
    c = upload_named(api, t, "Mango", description="Annual Report")
    titles = lambda q: [x["title"] for x in api.as_tenant(t, "GET", DOCS + q).json()["data"]]  # noqa: E731
    assert titles("?sort=title") == ["Apple memo", "Mango", "Zebra report"]
    assert titles("?sort=-title") == ["Zebra report", "Mango", "Apple memo"]
    assert titles("?sort=created_at") == ["Zebra report", "Apple memo", "Mango"]
    assert titles("?tag=invoice") == ["Apple memo", "Zebra report"]
    assert titles("?tag=q4") == ["Apple memo"]
    assert titles("?q=annual%20report") == ["Mango"] and titles("?q=ZEBRA") == ["Zebra report"]
    assert titles("?q=nothing-like-this") == []
    assert titles("?status=Completed") == []
    assert len(titles("?status=Queued")) == 3
    assert {a, b, c}


def test_TC_DOC01_004_C04_a_quarantined_document_is_listed_with_its_status(api):
    t = api.make_tenant()["id"]
    bad = send(api, t, WITH_SCRIPT).json()["data"]["document_id"]
    rows = api.as_tenant(t, "GET", DOCS + "?status=Quarantined").json()["data"]
    assert [x["document_id"] for x in rows] == [bad] and rows[0]["status_reason"]


def test_TC_DOC01_004_C05_one_document_shows_its_metadata_and_the_history_of_its_processing(api):
    t = api.make_tenant()["id"]
    d = upload_named(api, t, "Contract", owner="legal", external_ref="REF-9")
    r = api.as_tenant(t, "GET", f"{DOCS}/{d}")
    assert r.status_code == 200, r.text
    e = r.json()["data"]
    assert e["document_id"] == d and e["title"] == "Contract" and e["owner"] == "legal" and e["external_ref"] == "REF-9"
    assert e["history"] and e["history"][-1]["status"] == e["status"] and e["history"][0]["at"]


def test_TC_DOC01_004_C06_only_the_documents_of_the_caller_tenant_appear(api):
    t, other = api.make_tenant()["id"], api.make_tenant()["id"]
    mine, theirs = make(api, t), make(api, other)
    assert [x["document_id"] for x in api.as_tenant(t, "GET", DOCS).json()["data"]] == [mine]
    assert [x["document_id"] for x in api.as_tenant(other, "GET", DOCS).json()["data"]] == [theirs]
    assert_error(api.as_tenant(other, "GET", f"{DOCS}/{mine}"), 404, "NOT_FOUND")
    assert_error(api.as_tenant(t, "GET", f"{DOCS}/{UNKNOWN_ID}"), 404, "NOT_FOUND")


def test_TC_DOC01_004_C07_wrong_query_fields_and_cursors_are_refused_naming_the_field(api):
    t = api.make_tenant()["id"]
    make(api, t)
    for q, name in (("?status=Done", "status"), ("?sort=owner", "sort"), ("?extra=1", "extra"), ("?q=", "q"), ("?cursor=garbage", "cursor"), ("?limit=x", "limit")):
        err = assert_error(api.as_tenant(t, "GET", DOCS + q), 422, "VALIDATION_FAILED")
        assert err["fields"][0]["name"] == name, (q, err)
    cursor = api.as_tenant(t, "GET", DOCS + "?limit=1").json()["meta"]["next_cursor"]
    assert cursor is None
    assert_error(api.as_tenant(t, "GET", DOCS + "/not-an-id"), 422, "VALIDATION_FAILED")


def test_TC_DOC01_004_C08_no_sign_in_gives_401_and_the_platform_administrator_gets_403(api):
    t = api.make_tenant()["id"]
    d = make(api, t)
    for path in (DOCS, f"{DOCS}/{d}"):
        assert_error(api.call("GET", path, None), 401, "UNAUTHENTICATED")
        assert_error(api.as_admin("GET", path), 403, "PERMISSION_DENIED")
