"""
@file    test_search_collections_api.py
@module  EPIC-SRC-01 Semantic search and knowledge base
@description Contract tests of API-SRC-03 to API-SRC-09 (US-SRC01-004): collections of documents are created, read, listed, renamed and deleted; documents are put in and taken out; a search is limited to collections; deleting a collection never deletes the documents; only the tenant's own.
@story   US-SRC01-004
@ac      AC-SRC-15, AC-SRC-16, AC-SRC-17, AC-SRC-18, AC-SRC-19, AC-SEC-SRC-01, AC-SEC-SRC-02, AC-SEC-SRC-04
@subtask ST-SRC01-004-BE-05
"""
from test_content_text_api import text_pdf
from test_documents_merge_split_api import make
from test_documents_upload_api import DOCS
from test_tenants_api import UNKNOWN_ID, assert_error

COLS = "/api/v1/search/collections"
SEARCH = "/api/v1/search/query"
CONTRACT = text_pdf([(72, 720, "Payment is due within forty five days of the invoice.")])
NOTES = text_pdf([(72, 720, "Payment of the annual fee is made in advance.")])


def new(api, t, name="Contracts", **more):
    r = api.as_tenant(t, "POST", COLS, {"name": name, **more})
    assert r.status_code == 201, r.text
    return r.json()["data"]


def test_TC_SRC01_004_C01_a_collection_is_created_read_renamed_listed_and_deleted(api):
    t = api.make_tenant()["id"]
    c = new(api, t, "Contracts", description="All contracts")
    assert c["name"] == "Contracts" and c["description"] == "All contracts" and c["document_count"] == 0 and c["id"] and c["created_at"] and c["created_by"]
    got = api.as_tenant(t, "GET", f"{COLS}/{c['id']}").json()["data"]
    assert got["id"] == c["id"] and got["documents"] == []
    upd = api.as_tenant(t, "PATCH", f"{COLS}/{c['id']}", {"name": "Agreements", "description": None})
    assert upd.status_code == 200 and upd.json()["data"]["name"] == "Agreements" and upd.json()["data"]["description"] is None
    new(api, t, "Invoices")
    page = api.as_tenant(t, "GET", COLS).json()
    assert [x["name"] for x in page["data"]] == ["Agreements", "Invoices"] and page["next_cursor"] is None
    one = api.as_tenant(t, "GET", COLS + "?limit=1").json()
    assert [x["name"] for x in one["data"]] == ["Agreements"] and one["next_cursor"]
    rest = api.as_tenant(t, "GET", COLS + "?limit=1&cursor=" + one["next_cursor"]).json()
    assert [x["name"] for x in rest["data"]] == ["Invoices"] and rest["next_cursor"] is None
    assert api.as_tenant(t, "DELETE", f"{COLS}/{c['id']}").status_code == 204
    assert_error(api.as_tenant(t, "GET", f"{COLS}/{c['id']}"), 404, "NOT_FOUND")


def test_TC_SRC01_004_C02_documents_are_put_in_and_taken_out_and_the_collection_shows_them(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=CONTRACT)
    c = new(api, t)
    r = api.as_tenant(t, "PUT", f"{COLS}/{c['id']}/documents/{d}")
    assert r.status_code == 200 and r.json()["data"] | {"added_at": 0} == {"collection_id": c["id"], "document_id": d, "added_by": r.json()["data"]["added_by"], "added_at": 0, "added": True}
    again = api.as_tenant(t, "PUT", f"{COLS}/{c['id']}/documents/{d}").json()["data"]
    assert again["added"] is False
    got = api.as_tenant(t, "GET", f"{COLS}/{c['id']}").json()["data"]
    assert got["document_count"] == 1 and [m["document_id"] for m in got["documents"]] == [d]
    assert api.as_tenant(t, "DELETE", f"{COLS}/{c['id']}/documents/{d}").status_code == 204
    assert api.as_tenant(t, "GET", f"{COLS}/{c['id']}").json()["data"]["document_count"] == 0
    assert_error(api.as_tenant(t, "DELETE", f"{COLS}/{c['id']}/documents/{d}"), 404, "NOT_FOUND")


def test_TC_SRC01_004_C03_deleting_a_collection_never_deletes_the_documents_in_it(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=CONTRACT)
    c = new(api, t)
    api.as_tenant(t, "PUT", f"{COLS}/{c['id']}/documents/{d}")
    assert api.as_tenant(t, "DELETE", f"{COLS}/{c['id']}").status_code == 204
    assert api.as_tenant(t, "GET", f"{DOCS}/{d}").status_code == 200
    assert api.as_tenant(t, "POST", SEARCH, {"query": "payment"}).json()["data"]["results"]


def test_TC_SRC01_004_C04_a_search_can_be_limited_to_one_collection_or_several(api):
    t = api.make_tenant()["id"]
    d1, d2 = make(api, t, content=CONTRACT), make(api, t, content=NOTES)
    a, b = new(api, t, "A"), new(api, t, "B")
    api.as_tenant(t, "PUT", f"{COLS}/{a['id']}/documents/{d1}")
    api.as_tenant(t, "PUT", f"{COLS}/{b['id']}/documents/{d2}")
    ids = lambda body: {r["document"]["id"] for r in api.as_tenant(t, "POST", SEARCH, {"query": "payment", **body}).json()["data"]["results"]}  # noqa: E731
    assert ids({}) == {d1, d2} and ids({"collection_ids": [a["id"]]}) == {d1} and ids({"collection_ids": [a["id"], b["id"]]}) == {d1, d2}
    assert_error(api.as_tenant(t, "POST", SEARCH, {"query": "payment", "collection_ids": [UNKNOWN_ID]}), 404, "NOT_FOUND")
    assert_error(api.as_tenant(t, "POST", SEARCH, {"query": "payment", "collection_ids": []}), 422, "VALIDATION_FAILED")


def test_TC_SRC01_004_C05_a_name_in_use_is_refused_and_the_same_name_may_be_used_by_another_tenant(api):
    a, b = api.make_tenant()["id"], api.make_tenant()["id"]
    c = new(api, a, "Contracts")
    other = new(api, a, "Invoices")
    assert_error(api.as_tenant(a, "POST", COLS, {"name": "CONTRACTS"}), 422, "COLLECTION_NAME_TAKEN")
    assert_error(api.as_tenant(a, "PATCH", f"{COLS}/{other['id']}", {"name": "contracts"}), 422, "COLLECTION_NAME_TAKEN")
    assert new(api, b, "Contracts")["id"] != c["id"]


def test_TC_SRC01_004_C06_a_wrong_body_or_query_is_refused_with_a_422_naming_the_field(api):
    t = api.make_tenant()["id"]
    c = new(api, t, "A")
    for body in ({}, {"name": ""}, {"name": "x" * 101}, {"name": 5}, {"name": "B", "description": "x" * 501}, {"name": "B", "owner": "me"}):
        assert_error(api.as_tenant(t, "POST", COLS, body), 422, "VALIDATION_FAILED")
    for body in ({}, {"tenant_id": "x"}, {"name": ""}):
        assert_error(api.as_tenant(t, "PATCH", f"{COLS}/{c['id']}", body), 422, "VALIDATION_FAILED")
    for q in ("?limit=0", "?limit=101", "?limit=a", "?sort=name", "?cursor=nope"):
        assert_error(api.as_tenant(t, "GET", COLS + q), 422, "VALIDATION_FAILED")
    assert "owner" in api.as_tenant(t, "POST", COLS, {"name": "B", "owner": "me"}).text


def test_TC_SRC01_004_C07_another_tenant_no_sign_in_and_the_administrator_get_nothing(api):
    a, b = api.make_tenant()["id"], api.make_tenant()["id"]
    d = make(api, a, content=CONTRACT)
    c = new(api, a, "Private plans")
    api.as_tenant(a, "PUT", f"{COLS}/{c['id']}/documents/{d}")
    for method, path, body in (("GET", f"{COLS}/{c['id']}", None), ("PATCH", f"{COLS}/{c['id']}", {"name": "x"}), ("DELETE", f"{COLS}/{c['id']}", None), ("PUT", f"{COLS}/{c['id']}/documents/{d}", None), ("DELETE", f"{COLS}/{c['id']}/documents/{d}", None)):
        r = api.as_tenant(b, method, path, body)
        assert_error(r, 404, "NOT_FOUND")
        assert "Private" not in r.text
        assert_error(api.call(method, path, None, body), 401, "UNAUTHENTICATED")
        assert_error(api.as_admin(method, path, body), 403, "PERMISSION_DENIED")
    assert api.as_tenant(b, "GET", COLS).json()["data"] == []
    assert_error(api.call("GET", COLS, None), 401, "UNAUTHENTICATED")
    assert_error(api.as_admin("GET", COLS), 403, "PERMISSION_DENIED")
    assert_error(api.as_admin("POST", COLS, {"name": "x"}), 403, "PERMISSION_DENIED")
    mine = api.as_tenant(a, "GET", f"{COLS}/{c['id']}").json()["data"]
    assert mine["document_count"] == 1


def test_TC_SRC01_004_C08_only_the_tenants_own_documents_can_be_put_in_and_unknown_ids_are_not_found(api):
    a, b = api.make_tenant()["id"], api.make_tenant()["id"]
    d = make(api, a, content=CONTRACT)
    c = new(api, b, "Mine")
    assert_error(api.as_tenant(b, "PUT", f"{COLS}/{c['id']}/documents/{d}"), 404, "NOT_FOUND")
    assert_error(api.as_tenant(b, "PUT", f"{COLS}/{c['id']}/documents/{UNKNOWN_ID}"), 404, "NOT_FOUND")
    for bad in ("x", "x'%20OR%20'1'='1", "..%2F..%2Fx", "a" * 300):
        assert api.as_tenant(b, "GET", f"{COLS}/{bad}").status_code in (404, 414, 422)
        assert api.as_tenant(b, "PUT", f"{COLS}/{c['id']}/documents/{bad}").status_code in (404, 414, 422)
    assert api.as_tenant(b, "GET", f"{COLS}/{c['id']}").json()["data"]["document_count"] == 0
