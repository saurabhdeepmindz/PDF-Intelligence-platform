"""
@file    test_document_comparison_api.py
@module  EPIC-CMP-01 Document comparison and change detection
@description Contract tests of API-DOC-32 and API-DOC-33 (US-CMP01-001): two versions of a document are compared and the text that was added, deleted or changed is listed with page and place; the result is read again by its identifier; only the tenant's own.
@story   US-CMP01-001
@ac      AC-CMP-01, AC-CMP-02, AC-CMP-03, AC-CMP-04, AC-CMP-05, AC-SEC-CMP-01, AC-SEC-CMP-02, AC-SEC-CMP-04
@subtask ST-CMP01-001-BE-05
"""
from test_content_text_api import text_pdf
from test_documents_merge_split_api import make
from test_documents_upload_api import DOCS
from test_documents_versions_api import add
from test_tenants_api import UNKNOWN_ID, assert_error

V1 = text_pdf([(72, 740, "Introduction to the agreement."), (72, 720, "The late fee is five percent of the invoice."), (72, 700, "Old clause to be removed completely.")])
V2 = text_pdf([(72, 740, "Introduction to the agreement."), (72, 720, "The late fee is ten percent of the invoice."), (72, 700, "A brand new warranty clause appears here.")])


def cmp_path(d, c=""):
    return f"{DOCS}/{d}/comparisons" + (f"/{c}" if c else "")


def two(api, t):
    d = make(api, t, content=V1)
    assert add(api, t, d, content=V2).status_code == 202
    return d


def test_TC_CMP01_001_C01_two_versions_are_compared_and_the_changes_are_listed_with_their_place(api):
    t = api.make_tenant()["id"]
    d = two(api, t)
    r = api.as_tenant(t, "POST", cmp_path(d), {"from_version": 1, "to_version": 2})
    assert r.status_code == 201, r.text
    c = r.json()["data"]
    assert c["document_id"] == d and c["from_version"] == 1 and c["to_version"] == 2 and c["id"] and c["created_at"] and c["created_by"]
    assert c["summary"] == {"added": 1, "deleted": 1, "changed": 1, "unchanged": 1, "identical": False, "pages_from": 1, "pages_to": 1}
    kinds = {x["type"]: x for x in c["changes"]}
    ch = kinds["changed"]
    assert ch["from"]["page"] == 1 and ch["to"]["page"] == 1 and ch["from"]["block_id"] and ch["from"]["bbox"]["width"] > 0 and 0.5 <= ch["similarity"] < 1
    assert {"op": "delete", "text": "five"} in ch["segments"] and {"op": "insert", "text": "ten"} in ch["segments"]
    assert "Old clause" in kinds["deleted"]["from"]["text"] and kinds["deleted"]["to"] is None
    assert "warranty" in kinds["added"]["to"]["text"] and kinds["added"]["from"] is None


def test_TC_CMP01_001_C02_the_result_is_read_again_by_its_identifier(api):
    t = api.make_tenant()["id"]
    d = two(api, t)
    c = api.as_tenant(t, "POST", cmp_path(d), {"from_version": 1, "to_version": 2}).json()["data"]
    got = api.as_tenant(t, "GET", cmp_path(d, c["id"]))
    assert got.status_code == 200 and got.json()["data"] == c
    assert_error(api.as_tenant(t, "GET", cmp_path(d, UNKNOWN_ID)), 404, "NOT_FOUND")


def test_TC_CMP01_001_C03_the_same_version_or_the_same_text_reports_no_changes(api):
    t = api.make_tenant()["id"]
    d = two(api, t)
    for body in ({"from_version": 2, "to_version": 2}, {"from_version": 1, "to_version": 1}):
        s = api.as_tenant(t, "POST", cmp_path(d), body).json()["data"]
        assert s["summary"]["identical"] is True and s["changes"] == []


def test_TC_CMP01_001_C04_the_direction_can_be_reversed_and_the_options_are_kept(api):
    t = api.make_tenant()["id"]
    d = two(api, t)
    back = api.as_tenant(t, "POST", cmp_path(d), {"from_version": 2, "to_version": 1, "ignore_case": True}).json()["data"]
    assert back["options"] == {"ignore_whitespace": True, "ignore_case": True}
    assert {x["type"] for x in back["changes"]} == {"added", "deleted", "changed"} and "ten" in str(back["changes"])


def test_TC_CMP01_001_C05_a_wrong_body_or_version_is_refused_with_a_422_naming_the_field(api):
    t = api.make_tenant()["id"]
    d = two(api, t)
    for body in ({}, {"from_version": 1}, {"from_version": 0, "to_version": 1}, {"from_version": "1", "to_version": 2}, {"from_version": 1, "to_version": 2, "extra": 1}, {"from_version": 1, "to_version": 2, "ignore_case": "yes"}, {"from_version": 1, "to_version": 99}, []):
        assert_error(api.as_tenant(t, "POST", cmp_path(d), body), 422, "VALIDATION_FAILED")
    assert "extra" in api.as_tenant(t, "POST", cmp_path(d), {"from_version": 1, "to_version": 2, "extra": 1}).text
    assert "to_version" in api.as_tenant(t, "POST", cmp_path(d), {"from_version": 1, "to_version": 99}).text


def test_TC_CMP01_001_C06_another_tenant_no_sign_in_and_the_administrator_get_nothing(api):
    a, b = api.make_tenant()["id"], api.make_tenant()["id"]
    d = two(api, a)
    c = api.as_tenant(a, "POST", cmp_path(d), {"from_version": 1, "to_version": 2}).json()["data"]
    body = {"from_version": 1, "to_version": 2}
    r = api.as_tenant(b, "POST", cmp_path(d), body)
    assert_error(r, 404, "NOT_FOUND")
    assert "late fee" not in r.text
    assert_error(api.as_tenant(b, "GET", cmp_path(d, c["id"])), 404, "NOT_FOUND")
    assert_error(api.call("POST", cmp_path(d), None, body), 401, "UNAUTHENTICATED")
    assert_error(api.call("GET", cmp_path(d, c["id"]), None), 401, "UNAUTHENTICATED")
    assert_error(api.as_admin("POST", cmp_path(d), body), 403, "PERMISSION_DENIED")
    assert_error(api.as_admin("GET", cmp_path(d, c["id"])), 403, "PERMISSION_DENIED")
    own = make(api, b, content=V1)
    assert_error(api.as_tenant(b, "GET", cmp_path(own, c["id"])), 404, "NOT_FOUND")   # the comparison of another document is not found either
    for bad in ("x", "x'%20OR%20'1'='1", "..%2F..%2Fx"):
        assert api.as_tenant(a, "GET", cmp_path(d, bad)).status_code in (404, 414, 422)
        assert api.as_tenant(a, "POST", cmp_path(bad), body).status_code in (404, 414, 422)


def test_TC_CMP01_001_C07_the_comparison_is_recorded_for_audit_without_any_text(api):
    t = api.make_tenant()["id"]
    d = two(api, t)
    api.as_tenant(t, "POST", cmp_path(d), {"from_version": 1, "to_version": 2})
    rows = api.as_tenant(t, "GET", "/api/v1/audit/events?limit=100").json()["data"]
    mine = [x for x in rows if x["action"] == "document.compared"]
    assert len(mine) == 1 and mine[0]["detail"]["added"] == 1 and mine[0]["result"] == "success"
    assert "late fee" not in str(rows) and "warranty" not in str(rows)
