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
    assert c["summary"]["added"] == 1 and c["summary"]["deleted"] == 1 and c["summary"]["changed"] == 1 and c["summary"]["unchanged"] == 1 and c["summary"]["identical"] is False and c["summary"]["structured"] == {"from": False, "to": False} and c["sections"] == []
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


H1 = text_pdf([(72, 700, "1. Fees", 16), (72, 670, "The late fee is five percent of the invoice and is paid with the next instalment."),
               (72, 620, "2. Warranty", 16), (72, 590, "The warranty period is twelve months from the date of delivery of the goods.")])
H2 = text_pdf([(72, 700, "1. Warranty", 16), (72, 670, "The warranty period is twelve months from the date of delivery of the goods."),
               (72, 620, "2. Fees", 16), (72, 590, "The late fee is ten percent of the invoice and is paid with the next instalment."),
               (72, 540, "3. Termination", 16), (72, 510, "Either party may end the agreement with thirty days of written notice.")])


def test_TC_CMP01_002_C01_sections_are_matched_by_content_and_reported_as_moved_renumbered_changed_or_added(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=H1)
    assert add(api, t, d, content=H2).status_code == 202
    c = api.as_tenant(t, "POST", cmp_path(d), {"from_version": 1, "to_version": 2}).json()["data"]
    assert c["summary"]["structured"] == {"from": True, "to": True}
    assert c["summary"]["sections"] == {"added": 1, "removed": 0, "changed": 1, "unchanged": 1, "moved": c["summary"]["sections"]["moved"], "renumbered": 2, "needs_review": 0}
    by = {s["to"]["title"]: s for s in c["sections"]}
    w = by["Warranty"]
    assert w["status"] == "unchanged" and w["score"] == 1 and w["renumbered"] is True and w["from"]["number"] == "2" and w["to"]["number"] == "1" and w["from"]["section_id"] and w["to"]["page"] == 1
    f = by["Fees"]
    assert f["status"] == "changed" and 0.5 <= f["score"] < 1 and {"op": "insert", "text": "ten"} in f["changes"][0]["segments"]
    assert by["Termination"]["status"] == "added" and by["Termination"]["from"] is None
    assert any(x["to"] and x["to"]["section"] and "Fees" in x["to"]["section"] for x in c["changes"])


def test_TC_CMP01_002_C02_the_sections_are_kept_with_the_comparison_and_read_again(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=H1)
    assert add(api, t, d, content=H2).status_code == 202
    c = api.as_tenant(t, "POST", cmp_path(d), {"from_version": 1, "to_version": 2}).json()["data"]
    assert api.as_tenant(t, "GET", cmp_path(d, c["id"])).json()["data"] == c


def test_TC_CMP01_002_C03_the_same_sections_in_the_same_order_report_no_change(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=H1)
    c = api.as_tenant(t, "POST", cmp_path(d), {"from_version": 1, "to_version": 1}).json()["data"]
    assert [s["status"] for s in c["sections"]] == ["unchanged", "unchanged"] and not any(s["moved"] or s["renumbered"] for s in c["sections"]) and c["summary"]["identical"] is True


def test_TC_CMP01_003_C01_the_summary_is_machine_written_and_each_statement_points_at_changes_or_sections(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=H1)
    assert add(api, t, d, content=H2).status_code == 202
    c = api.as_tenant(t, "POST", cmp_path(d), {"from_version": 1, "to_version": 2}).json()["data"]
    s = c["ai_summary"]
    assert s["status"] == "machine_written" and s["machine_written"] is True and s["approved_by"] is None and s["approved_at"] is None
    assert s["model"] and s["generated_at"] and "not yet checked by a person" in s["note"] and s["dropped"] == 0 and s["statements"]
    for st in s["statements"]:
        assert st["text"] and (st["change_ids"] or st["section_ids"])
        assert all(1 <= n <= len(c["changes"]) for n in st["change_ids"]) and all(1 <= n <= len(c["sections"]) for n in st["section_ids"])
    assert any("Termination" in st["text"] and "added" in st["text"] for st in s["statements"])


def test_TC_CMP01_003_C02_the_summary_is_kept_with_the_comparison_and_read_again(api):
    t = api.make_tenant()["id"]
    d = two(api, t)
    c = api.as_tenant(t, "POST", cmp_path(d), {"from_version": 1, "to_version": 2, "language": "en"}).json()["data"]
    assert c["ai_summary"]["statements"]
    assert api.as_tenant(t, "GET", cmp_path(d, c["id"])).json()["data"] == c


def test_TC_CMP01_003_C03_no_summary_when_switched_off_when_nothing_changed_or_when_the_option_is_wrong(api):
    t = api.make_tenant()["id"]
    d = two(api, t)
    off = api.as_tenant(t, "POST", cmp_path(d), {"from_version": 1, "to_version": 2, "summary": False}).json()["data"]
    assert off["ai_summary"] is None and off["changes"]
    same = api.as_tenant(t, "POST", cmp_path(d), {"from_version": 2, "to_version": 2}).json()["data"]
    assert same["ai_summary"] is None
    for extra in ({"summary": "yes"}, {"language": "English please"}):
        assert_error(api.as_tenant(t, "POST", cmp_path(d), {"from_version": 1, "to_version": 2, **extra}), 422, "VALIDATION_FAILED")


def test_TC_CMP01_004_C01_feedback_of_the_earlier_version_follows_its_section_and_the_rest_is_flagged(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=H1)
    assert add(api, t, d, content=H2).status_code == 202
    first = api.as_tenant(t, "POST", cmp_path(d), {"from_version": 1, "to_version": 2}).json()["data"]
    assert first["carried_feedback"] == {"carried": 0, "needs_decision": 0, "items": []}
    ids = {s["from"]["title"]: s["from"]["section_id"] for s in first["sections"] if s["from"]}
    fb = [{"id": "f1", "section_id": ids["Warranty"], "text": "Warranty period is unclear."}, {"id": "f2", "section_id": ids["Fees"], "text": "Fee too high."},
          {"id": "f3", "section_id": None, "text": "General remark."}, {"id": "f4", "section_id": "nope", "text": "Unknown place."}]
    r = api.as_tenant(t, "POST", cmp_path(d), {"from_version": 1, "to_version": 2, "feedback": fb})
    assert r.status_code == 201, r.text
    c = r.json()["data"]["carried_feedback"]
    assert c["carried"] == 2 and c["needs_decision"] == 2 and len(c["items"]) == 4
    by = {i["feedback_id"]: i for i in c["items"]}
    assert by["f1"]["status"] == "carried" and by["f1"]["to_section"]["title"] == "Warranty" and by["f1"]["to_section"]["number"] == "1" and by["f1"]["from_section"]["number"] == "2"
    assert by["f1"]["came_from_version"] == 1 and by["f1"]["carried_to_version"] == 2 and by["f1"]["text"] == "Warranty period is unclear." and by["f1"]["confirm"] is False
    assert by["f2"]["status"] == "carried" and by["f2"]["section_changed"] is True
    assert by["f3"]["status"] == "needs_decision" and by["f3"]["to_section"] is None and by["f4"]["status"] == "needs_decision" and by["f4"]["reason"]


def test_TC_CMP01_004_C02_carried_feedback_is_kept_with_the_comparison_and_read_again(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=H1)
    assert add(api, t, d, content=H2).status_code == 202
    c = api.as_tenant(t, "POST", cmp_path(d), {"from_version": 1, "to_version": 2, "feedback": [{"id": "x1", "section_id": None, "text": "Kept."}]}).json()["data"]
    got = api.as_tenant(t, "GET", cmp_path(d, c["id"])).json()["data"]
    assert got == c and got["carried_feedback"]["needs_decision"] == 1


def test_TC_CMP01_004_C03_a_wrong_feedback_list_is_refused_and_a_version_without_headings_flags_everything(api):
    t = api.make_tenant()["id"]
    d = two(api, t)
    for bad in ("x", [{"id": "a", "section_id": None, "text": ""}], [{"id": "a", "section_id": None, "text": "t"}, {"id": "a", "section_id": None, "text": "t"}], [{"id": "a b", "section_id": None, "text": "t"}]):
        assert_error(api.as_tenant(t, "POST", cmp_path(d), {"from_version": 1, "to_version": 2, "feedback": bad}), 422, "VALIDATION_FAILED")
    c = api.as_tenant(t, "POST", cmp_path(d), {"from_version": 1, "to_version": 2, "feedback": [{"id": "a", "section_id": "s1", "text": "t"}]}).json()["data"]["carried_feedback"]
    assert c["carried"] == 0 and c["needs_decision"] == 1 and "no headings" in c["items"][0]["reason"]


def test_TC_CMP01_005_C01_the_regions_that_differ_are_given_page_by_page_with_position_for_a_viewer(api):
    t = api.make_tenant()["id"]
    d = two(api, t)
    r = api.as_tenant(t, "POST", cmp_path(d), {"from_version": 1, "to_version": 2})
    assert r.status_code == 201, r.text
    v = r.json()["data"]["visual"]
    assert v["unit"] == "pt" and v["origin"] == "top-left" and v["pages_with_differences"] >= 1 and v["region_count"] == 4
    assert set(v["views"]) == {"side_by_side", "overlay"} and v["views"]["side_by_side"]["left"] == "from" and v["views"]["overlay"]["base"] == "to"
    assert v["images"]["route"] == f"/api/v1/documents/{d}/pages/{{page_number}}/image" and v["images"]["from"]["available"] is False and v["images"]["to"]["available"] is True
    regions = [x for p in v["pages"] for x in p["regions"]]
    assert {x["type"] for x in regions} == {"added", "deleted", "changed"}
    for p in v["pages"]:
        assert p["from"]["width"] > 0 and p["to"]["height"] > 0 and p["aligned"] is True
        for x in p["regions"]:
            assert x["page"] == p["page"] and x["side"] in ("from", "to") and x["bbox"]["width"] > 0 and 0 <= x["relative"]["x"] <= 1 and 0 <= x["relative"]["y"] <= 1 and x["change_id"] >= 1
    ch = [x for x in regions if x["type"] == "changed"]
    assert {x["side"] for x in ch} == {"from", "to"} and len({x["change_id"] for x in ch}) == 1


def test_TC_CMP01_005_C02_the_visual_data_is_kept_with_the_comparison_and_read_again(api):
    t = api.make_tenant()["id"]
    d = two(api, t)
    c = api.as_tenant(t, "POST", cmp_path(d), {"from_version": 1, "to_version": 2}).json()["data"]
    assert api.as_tenant(t, "GET", cmp_path(d, c["id"])).json()["data"] == c


def test_TC_CMP01_005_C03_nothing_differs_switched_off_or_a_wrong_option(api):
    t = api.make_tenant()["id"]
    d = two(api, t)
    same = api.as_tenant(t, "POST", cmp_path(d), {"from_version": 2, "to_version": 2}).json()["data"]["visual"]
    assert same["region_count"] == 0 and same["pages"] == []
    assert api.as_tenant(t, "POST", cmp_path(d), {"from_version": 1, "to_version": 2, "visual": False}).json()["data"]["visual"] is None
    assert_error(api.as_tenant(t, "POST", cmp_path(d), {"from_version": 1, "to_version": 2, "visual": "no"}), 422, "VALIDATION_FAILED")
