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
from test_content_fields_api import FIELDS, SECRET, form_pdf
from test_content_structure_api import CURRENT
from test_content_tables_api import SALES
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


def opened(api, t):
    d = make(api, t, content=H1)
    v = api.as_tenant(t, "GET", f"{REVIEWS}/{d}").json()["data"]
    fees = next(n for n in v["nodes"] if n["title"] == "Fees")
    return d, v, fees


def test_TC_REV01_002_C01_a_heading_and_its_text_are_changed_and_the_machine_output_is_kept_beside_them(api):
    t = api.make_tenant()["id"]
    d, v, fees = opened(api, t)
    r = api.as_tenant(t, "PATCH", f"{REVIEWS}/{d}/nodes/{fees['id']}", {"base_revision": v["revision"], "title": "Late fees", "number": "1.1", "text": "The late fee is ten percent."})
    assert r.status_code == 200, r.text
    c = r.json()["data"]
    assert c["id"] == d and c["revision"] == 2 and c["status"] == "in_progress" and c["claimed_by"] and c["updated_at"]
    assert c["node"]["title"] == "Late fees" and c["node"]["number"] == "1.1" and c["node"]["text"] == "The late fee is ten percent." and c["node"]["edited"] is True
    assert c["node"]["original"] == {"number": "1.", "title": "Fees", "text": fees["text"]} and c["node"]["source"] == fees["source"]
    again = api.as_tenant(t, "GET", f"{REVIEWS}/{d}").json()["data"]
    assert again["revision"] == 2 and again["status"] == "in_progress"
    kept = next(n for n in again["nodes"] if n["id"] == fees["id"])
    assert kept == c["node"] and all(not n["edited"] for n in again["nodes"] if n["id"] != fees["id"])


def test_TC_REV01_002_C02_a_change_made_on_an_old_revision_is_refused_and_overwrites_nothing(api):
    t = api.make_tenant()["id"]
    d, v, fees = opened(api, t)
    url = f"{REVIEWS}/{d}/nodes/{fees['id']}"
    assert api.as_tenant(t, "PATCH", url, {"base_revision": 1, "title": "First"}).status_code == 200
    r = api.as_tenant(t, "PATCH", url, {"base_revision": 1, "title": "Second"})
    e = assert_error(r, 409, "CONFLICT")
    assert "revision 2" in e["message"]
    assert next(n for n in api.as_tenant(t, "GET", f"{REVIEWS}/{d}").json()["data"]["nodes"] if n["id"] == fees["id"])["title"] == "First"


def test_TC_REV01_002_C03_a_change_is_recorded_without_any_text(api):
    t = api.make_tenant()["id"]
    d, v, fees = opened(api, t)
    api.as_tenant(t, "PATCH", f"{REVIEWS}/{d}/nodes/{fees['id']}", {"base_revision": 1, "title": "SECRETHEADING"})
    rows = [x for x in api.as_tenant(t, "GET", "/api/v1/audit/events?limit=100").json()["data"] if x["action"] == "review.node_edited"]
    assert len(rows) == 1 and rows[0]["detail"] == {"node_id": fees["id"], "fields": ["title"], "revision": 2} and rows[0]["result"] == "success"
    assert "SECRETHEADING" not in str(rows)


def test_TC_REV01_002_S01_hostile_or_wrong_input_other_tenants_and_no_sign_in_change_nothing(api):
    a, b = api.make_tenant()["id"], api.make_tenant()["id"]
    d, v, fees = opened(api, a)
    url = f"{REVIEWS}/{d}/nodes/{fees['id']}"
    good = {"base_revision": 1, "title": "X"}
    assert_error(api.as_tenant(b, "PATCH", url, good), 404, "NOT_FOUND")
    assert_error(api.call("PATCH", url, None, good), 401, "UNAUTHENTICATED")
    assert_error(api.as_admin("PATCH", url, good), 403, "PERMISSION_DENIED")
    assert_error(api.as_tenant(a, "PATCH", f"{REVIEWS}/{d}/nodes/nope", good), 404, "NOT_FOUND")
    assert_error(api.as_tenant(a, "PATCH", f"{REVIEWS}/{UNKNOWN_ID}/nodes/{fees['id']}", good), 404, "NOT_FOUND")
    for bad in ({}, {"title": "X"}, {"base_revision": 1}, {"base_revision": 0, "title": "X"}, {"base_revision": 1, "title": 5}, {"base_revision": 1, "title": ""}, {"base_revision": 1, "id": "n9"}, {"base_revision": 1, "title": "x" * 501}, {"base_revision": 1, "text": "a\u0000b"}, [], "text"):
        assert_error(api.as_tenant(a, "PATCH", url, bad), 422, "VALIDATION_FAILED")
    after = api.as_tenant(a, "GET", f"{REVIEWS}/{d}").json()["data"]
    assert after["revision"] == 1 and all(not n["edited"] for n in after["nodes"])


def op(api, t, d, body):
    return api.as_tenant(t, "POST", f"{REVIEWS}/{d}/node-operations", body)


def by_title(v):
    return {n["title"]: n for n in v["nodes"] if n["title"]}


def test_TC_REV01_003_C01_a_section_is_added_removed_restored_and_the_others_are_renumbered(api):
    t = api.make_tenant()["id"]
    d, v, fees = opened(api, t)
    assert by_title(v)["Warranty"]["number"] == "2."
    r = op(api, t, d, {"base_revision": 1, "operation": "remove", "node_id": fees["id"]})
    assert r.status_code == 200, r.text
    c = r.json()["data"]
    assert c["revision"] == 2 and c["operation"] == "remove" and c["changed"] >= 2 and c["status"] == "in_progress" and c["summary"]["nodes"] == v["summary"]["nodes"] - 1
    n = by_title(c)
    assert n["Fees"]["removed"] is True and n["Fees"]["removed_with"] == fees["id"] and n["Warranty"]["number"] == "1." and n["Warranty"]["removed"] is False
    back = op(api, t, d, {"base_revision": 2, "operation": "restore", "node_id": fees["id"]}).json()["data"]
    assert by_title(back)["Fees"]["removed"] is False and by_title(back)["Warranty"]["number"] == "2." and back["revision"] == 3
    added = op(api, t, d, {"base_revision": 3, "operation": "add", "title": "Definitions", "parent_id": None, "after_id": None, "text": "Words used."}).json()["data"]
    new = by_title(added)["Definitions"]
    assert new["added"] is True and new["edited"] is True and new["source"] is None and new["has_source"] is False and new["order"] == 1 and new["id"]
    assert api.as_tenant(t, "GET", f"{REVIEWS}/{d}").json()["data"]["revision"] == 4


def test_TC_REV01_003_C02_sections_are_moved_merged_and_split_and_keep_their_link_to_the_page(api):
    t = api.make_tenant()["id"]
    d, v, fees = opened(api, t)
    wid = by_title(v)["Warranty"]["id"]
    moved = op(api, t, d, {"base_revision": 1, "operation": "move", "node_id": wid, "after_id": None}).json()["data"]
    top = [n["title"] for n in moved["nodes"] if n["parent_id"] is None]
    assert top[0] == "Warranty" and by_title(moved)["Warranty"]["number"] == "1." and by_title(moved)["Fees"]["number"] == "2."
    merged = op(api, t, d, {"base_revision": 2, "operation": "merge", "node_id": fees["id"], "into_id": wid}).json()["data"]
    w = by_title(merged)["Warranty"]
    assert "late fee" in w["text"] and "warranty period" in w["text"] and len(w["extra_sources"]) == 1 and w["extra_sources"][0]["page"] == 1 and w["source"]["page"] == 1
    assert by_title(merged)["Fees"]["removed"] is True and by_title(merged)["Fees"]["removed_with"] == f"merge:{wid}"
    split = op(api, t, d, {"base_revision": 3, "operation": "split", "node_id": wid, "at": 20, "title": "Second part"}).json()["data"]
    s = by_title(split)
    assert s["Second part"]["added"] is True and s["Second part"]["source"] == w["source"] and s["Warranty"]["text"] != w["text"] and (s["Warranty"]["text"] + " " + s["Second part"]["text"]).replace("\n", " ").split() == w["text"].replace("\n", " ").split()


def test_TC_REV01_003_C03_a_stale_revision_or_a_forbidden_move_is_refused_and_changes_nothing(api):
    t = api.make_tenant()["id"]
    d, v, fees = opened(api, t)
    wid = by_title(v)["Warranty"]["id"]
    assert op(api, t, d, {"base_revision": 1, "operation": "remove", "node_id": wid}).status_code == 200
    assert_error(op(api, t, d, {"base_revision": 1, "operation": "remove", "node_id": fees["id"]}), 409, "CONFLICT")
    assert_error(op(api, t, d, {"base_revision": 2, "operation": "move", "node_id": fees["id"], "parent_id": fees["id"]}), 422, "VALIDATION_FAILED")
    assert_error(op(api, t, d, {"base_revision": 2, "operation": "merge", "node_id": fees["id"], "into_id": fees["id"]}), 422, "VALIDATION_FAILED")
    assert_error(op(api, t, d, {"base_revision": 2, "operation": "remove", "node_id": "nope"}), 404, "NOT_FOUND")
    assert api.as_tenant(t, "GET", f"{REVIEWS}/{d}").json()["data"]["revision"] == 2


def test_TC_REV01_003_S01_hostile_input_other_tenants_and_no_sign_in_change_nothing_and_the_record_holds_no_text(api):
    a, b = api.make_tenant()["id"], api.make_tenant()["id"]
    d, v, fees = opened(api, a)
    good = {"base_revision": 1, "operation": "add", "title": "SECRETSECTION"}
    assert_error(op(api, b, d, good), 404, "NOT_FOUND")
    assert_error(api.call("POST", f"{REVIEWS}/{d}/node-operations", None, good), 401, "UNAUTHENTICATED")
    assert_error(api.as_admin("POST", f"{REVIEWS}/{d}/node-operations", good), 403, "PERMISSION_DENIED")
    for bad in ({}, {"operation": "add", "title": "x"}, {"base_revision": 1, "operation": "drop"}, {"base_revision": 1, "operation": "add"}, {"base_revision": 1, "operation": "remove", "node_id": fees["id"], "title": "x"},
                {"base_revision": 1, "operation": "add", "title": "x", "tenant_id": b}, {"base_revision": 1, "operation": "split", "node_id": fees["id"], "at": 0, "title": "x"}, {"base_revision": 1, "operation": "remove", "node_id": "x'; DROP TABLE x; --"}, [], "text"):
        assert api.as_tenant(a, "POST", f"{REVIEWS}/{d}/node-operations", bad).status_code in (404, 422)
    assert api.as_tenant(a, "GET", f"{REVIEWS}/{d}").json()["data"]["revision"] == 1
    assert op(api, a, d, good).status_code == 200
    rows = [x for x in api.as_tenant(a, "GET", "/api/v1/audit/events?limit=100").json()["data"] if x["action"] == "review.nodes_changed"]
    assert len(rows) == 1 and rows[0]["detail"]["operation"] == "add" and "SECRETSECTION" not in str(rows)


QUEUE = f"{REVIEWS}/queue"


def test_TC_REV01_004_C01_the_queue_lists_the_opened_reviews_oldest_first_with_the_counts_and_the_threshold(api):
    t = api.make_tenant()["id"]
    assert api.as_tenant(t, "GET", QUEUE).json()["data"]["items"] == []
    d1, _, fees = opened(api, t)
    d2 = make(api, t, content=H1)
    assert api.as_tenant(t, "GET", f"{REVIEWS}/{d2}").status_code == 200
    r = api.as_tenant(t, "GET", QUEUE)
    assert r.status_code == 200, r.text
    data = r.json()["data"]
    assert [i["id"] for i in data["items"]] == [d1, d2] and r.json()["meta"]["next_cursor"] is None
    first = data["items"][0]
    assert first["document_id"] == d1 and first["title"] and first["status"] == "open" and first["held"] is False and first["stale"] is False and first["summary"]["nodes"] >= 2 and "nodes" not in first
    assert data["counts"] == {"waiting": 2, "in_progress": 0, "done": 0} and 0 < data["threshold"] <= 1
    assert api.as_tenant(t, "PATCH", f"{REVIEWS}/{d1}/nodes/{fees['id']}", {"base_revision": 1, "title": "Charges"}).status_code == 200
    data = api.as_tenant(t, "GET", QUEUE).json()["data"]
    assert data["counts"] == {"waiting": 1, "in_progress": 1, "done": 0}
    assert [i["status"] for i in data["items"]] == ["in_progress", "open"] and data["items"][0]["claimed_by"]


def test_TC_REV01_004_C02_the_queue_is_filtered_by_status_and_confidence_and_paged(api):
    t = api.make_tenant()["id"]
    ids = []
    for _ in range(3):
        d = make(api, t, content=H1)
        assert api.as_tenant(t, "GET", f"{REVIEWS}/{d}").status_code == 200
        ids.append(d)
    node = api.as_tenant(t, "GET", f"{REVIEWS}/{ids[1]}").json()["data"]["nodes"][0]["id"]
    assert api.as_tenant(t, "PATCH", f"{REVIEWS}/{ids[1]}/nodes/{node}", {"base_revision": 1, "text": "Changed."}).status_code == 200
    assert [i["id"] for i in api.as_tenant(t, "GET", f"{QUEUE}?status=in_progress").json()["data"]["items"]] == [ids[1]]
    assert api.as_tenant(t, "GET", f"{QUEUE}?status=approved").json()["data"]["items"] == []
    assert len(api.as_tenant(t, "GET", f"{QUEUE}?confidence=1").json()["data"]["items"]) == 3
    assert api.as_tenant(t, "GET", f"{QUEUE}?confidence=0").json()["data"]["items"] == []
    seen, cursor = [], None
    for _ in range(4):
        r = api.as_tenant(t, "GET", f"{QUEUE}?limit=2" + (f"&cursor={cursor}" if cursor else ""))
        assert r.status_code == 200, r.text
        seen += [i["id"] for i in r.json()["data"]["items"]]
        cursor = r.json()["meta"]["next_cursor"]
        if not cursor:
            break
    assert seen == ids


def test_TC_REV01_004_S01_other_tenants_bad_filters_and_no_sign_in(api):
    a, b = api.make_tenant()["id"], api.make_tenant()["id"]
    d, _, _ = opened(api, a)
    assert api.as_tenant(b, "GET", QUEUE).json()["data"]["items"] == []
    assert api.as_tenant(b, "GET", QUEUE).json()["data"]["counts"] == {"waiting": 0, "in_progress": 0, "done": 0}
    for q in ("status=done", "confidence=2", "confidence=abc", "limit=0", "limit=101", "limit=x", "cursor=garbage", "sort=x", f"tenant_id={b}", "status=open&status=x"):
        assert_error(api.as_tenant(a, "GET", f"{QUEUE}?{q}"), 422, "VALIDATION_FAILED")
    assert_error(api.call("GET", QUEUE, None), 401, "UNAUTHENTICATED")
    assert_error(api.as_admin("GET", QUEUE), 403, "PERMISSION_DENIED")
    assert [i["id"] for i in api.as_tenant(a, "GET", QUEUE).json()["data"]["items"]] == [d]


def decide(api, t, d, what, body):
    return api.as_tenant(t, "POST", f"{REVIEWS}/{d}/{what}", body)


def test_TC_REV01_005_C01_a_review_with_one_level_is_approved_and_can_no_longer_be_changed(api):
    t = api.make_tenant()["id"]
    d, v, fees = opened(api, t)
    r = decide(api, t, d, "approve", {"base_revision": 1, "comment": "Checked."})
    assert r.status_code == 200, r.text
    a = r.json()["data"]
    assert a["status"] == "approved" and a["approved"] is True and a["approval_level"] == 1 and a["required_levels"] == 1 and a["revision"] == 2
    assert [(x["level"], x["decision"], x["reason"]) for x in a["approvals"]] == [(1, "approved", "Checked.")] and a["approvals"][0]["actor_id"] and a["approvals"][0]["at"]
    got = api.as_tenant(t, "GET", f"{REVIEWS}/{d}").json()["data"]
    assert got["status"] == "approved" and got["approval_level"] == 1
    assert_error(api.as_tenant(t, "PATCH", f"{REVIEWS}/{d}/nodes/{fees['id']}", {"base_revision": 2, "title": "Late"}), 409, "CONFLICT")
    assert_error(decide(api, t, d, "approve", {"base_revision": 2}), 409, "CONFLICT")
    assert_error(decide(api, t, d, "reject", {"base_revision": 2, "reason": "No"}), 409, "CONFLICT")
    q = api.as_tenant(t, "GET", QUEUE).json()["data"]
    assert q["counts"] == {"waiting": 0, "in_progress": 0, "done": 1} and q["items"][0]["approval_level"] == 1
    rows = [x for x in api.as_tenant(t, "GET", "/api/v1/audit/events?limit=100").json()["data"] if x["action"] == "review.approved"]
    assert len(rows) == 1 and rows[0]["detail"]["final"] is True and "Checked" not in str(rows)


def test_TC_REV01_005_C02_with_two_levels_the_same_person_cannot_give_both_and_the_level_is_set_per_tenant(api):
    t = api.make_tenant()["id"]
    assert api.as_tenant(t, "GET", CURRENT).json()["data"]["settings"]["review"]["approval_levels"] == 1
    assert api.as_tenant(t, "PATCH", CURRENT, {"review_approval_levels": 2}).status_code == 200
    assert api.as_tenant(t, "GET", CURRENT).json()["data"]["settings"]["review"]["approval_levels"] == 2
    d, _, _ = opened(api, t)
    a = decide(api, t, d, "approve", {"base_revision": 1}).json()["data"]
    assert a["status"] == "in_progress" and a["approval_level"] == 1 and a["required_levels"] == 2 and a["approved"] is False
    assert_error(decide(api, t, d, "approve", {"base_revision": 2}), 409, "CONFLICT")
    assert api.as_tenant(t, "GET", f"{REVIEWS}/{d}").json()["data"]["status"] == "in_progress"


def test_TC_REV01_005_C03_a_review_is_sent_back_with_a_reason_and_the_approvals_start_again(api):
    t = api.make_tenant()["id"]
    api.as_tenant(t, "PATCH", CURRENT, {"review_approval_levels": 2})
    d, _, fees = opened(api, t)
    assert decide(api, t, d, "approve", {"base_revision": 1}).status_code == 200
    r = decide(api, t, d, "reject", {"base_revision": 2, "reason": "The late fee is wrong."})
    assert r.status_code == 200, r.text
    a = r.json()["data"]
    assert a["status"] == "returned" and a["approval_level"] == 0 and a["approved"] is False
    assert [(x["level"], x["decision"], x["reason"]) for x in a["approvals"]] == [(1, "approved", None), (2, "returned", "The late fee is wrong.")]
    assert api.as_tenant(t, "GET", QUEUE).json()["data"]["counts"]["waiting"] == 1
    assert api.as_tenant(t, "PATCH", f"{REVIEWS}/{d}/nodes/{fees['id']}", {"base_revision": 3, "title": "Late fee"}).status_code == 200
    rows = [x for x in api.as_tenant(t, "GET", "/api/v1/audit/events?limit=100").json()["data"] if x["action"] == "review.returned"]
    assert len(rows) == 1 and rows[0]["detail"]["reason_length"] == 22 and "late fee is wrong" not in str(rows)


def test_TC_REV01_005_C04_an_edit_after_a_level_was_given_starts_the_approvals_again(api):
    t = api.make_tenant()["id"]
    api.as_tenant(t, "PATCH", CURRENT, {"review_approval_levels": 2})
    d, _, fees = opened(api, t)
    assert decide(api, t, d, "approve", {"base_revision": 1}).status_code == 200
    assert api.as_tenant(t, "GET", f"{REVIEWS}/{d}").json()["data"]["approval_level"] == 1
    assert api.as_tenant(t, "PATCH", f"{REVIEWS}/{d}/nodes/{fees['id']}", {"base_revision": 2, "title": "Charges"}).status_code == 200
    assert api.as_tenant(t, "GET", f"{REVIEWS}/{d}").json()["data"]["approval_level"] == 0


def test_TC_REV01_005_S01_stale_revisions_bad_bodies_other_tenants_and_no_sign_in_change_nothing(api):
    a, b = api.make_tenant()["id"], api.make_tenant()["id"]
    d, _, _ = opened(api, a)
    assert_error(decide(api, a, d, "approve", {"base_revision": 5}), 409, "CONFLICT")
    for what, bad in (("approve", {}), ("approve", {"base_revision": 1, "reason": "x"}), ("approve", {"base_revision": 1, "tenant_id": b}), ("approve", {"base_revision": "1"}), ("approve", {"base_revision": 1, "comment": "x" * 2001}),
                      ("reject", {"base_revision": 1}), ("reject", {"base_revision": 1, "reason": "  "}), ("reject", {"base_revision": 1, "reason": "x" * 2001}), ("reject", {"base_revision": 1, "comment": "x"})):
        assert_error(decide(api, a, d, what, bad), 422, "VALIDATION_FAILED")
    for what in ("approve", "reject"):
        assert_error(decide(api, b, d, what, {"base_revision": 1, "reason": "x"}), 404, "NOT_FOUND")
        assert_error(api.call("POST", f"{REVIEWS}/{d}/{what}", None, {"base_revision": 1, "reason": "x"}), 401, "UNAUTHENTICATED")
        assert_error(api.as_admin("POST", f"{REVIEWS}/{d}/{what}", {"base_revision": 1, "reason": "x"}), 403, "PERMISSION_DENIED")
    assert_error(decide(api, a, "not-an-id", "approve", {"base_revision": 1}), 404, "NOT_FOUND")
    got = api.as_tenant(a, "GET", f"{REVIEWS}/{d}").json()["data"]
    assert got["status"] == "open" and got["revision"] == 1 and got["approval_level"] == 0


def history(api, t, d, q=""):
    return api.as_tenant(t, "GET", f"{REVIEWS}/{d}/history{q}")


def test_TC_REV01_006_C01_every_change_is_listed_newest_first_with_who_what_and_when(api):
    t = api.make_tenant()["id"]
    d, v, fees = opened(api, t)
    assert history(api, t, d).json()["data"]["items"] == []
    assert api.as_tenant(t, "PATCH", f"{REVIEWS}/{d}/nodes/{fees['id']}", {"base_revision": 1, "title": "Charges"}).status_code == 200
    wid = by_title(v)["Warranty"]["id"]
    assert op(api, t, d, {"base_revision": 2, "operation": "remove", "node_id": wid}).status_code == 200
    r = history(api, t, d)
    assert r.status_code == 200, r.text
    items = r.json()["data"]["items"]
    assert r.json()["data"]["review_id"] == d and r.json()["meta"]["next_cursor"] is None
    assert [(i["seq"], i["kind"]) for i in items] == [(3, "node_operation"), (2, "edit_node")]
    assert items[1]["actor_id"] and items[1]["node_id"] == fees["id"] and items[1]["before"] == {"title": "Fees"} and items[1]["after"] == {"title": "Charges"} and items[1]["at"] and items[1]["undone"] is False and items[1]["undo_of"] is None
    assert wid in items[0]["after"]["nodes"] and items[0]["after"]["operation"] == "remove"
    page = history(api, t, d, "?limit=1").json()
    assert [i["seq"] for i in page["data"]["items"]] == [3] and page["meta"]["next_cursor"]
    assert [i["seq"] for i in history(api, t, d, f"?limit=1&cursor={page['meta']['next_cursor']}").json()["data"]["items"]] == [2]


def test_TC_REV01_006_C02_a_change_is_undone_and_the_undo_is_recorded_as_a_change(api):
    t = api.make_tenant()["id"]
    d, v, fees = opened(api, t)
    assert api.as_tenant(t, "PATCH", f"{REVIEWS}/{d}/nodes/{fees['id']}", {"base_revision": 1, "title": "Charges"}).status_code == 200
    r = op(api, t, d, {"base_revision": 2, "operation": "undo", "seq": 2})
    assert r.status_code == 200, r.text
    data = r.json()["data"]
    assert data["operation"] == "undo" and data["changed"] == 1 and data["revision"] == 3
    assert next(n for n in data["nodes"] if n["id"] == fees["id"])["title"] == "Fees" and next(n for n in data["nodes"] if n["id"] == fees["id"])["edited"] is False
    items = history(api, t, d).json()["data"]["items"]
    assert [(i["seq"], i["kind"], i["undo_of"], i["undone"]) for i in items] == [(3, "undo", 2, False), (2, "edit_node", None, True)]
    assert_error(op(api, t, d, {"base_revision": 3, "operation": "undo", "seq": 2}), 409, "CONFLICT")
    assert_error(op(api, t, d, {"base_revision": 3, "operation": "undo", "seq": 3}), 422, "VALIDATION_FAILED")
    assert_error(op(api, t, d, {"base_revision": 3, "operation": "undo", "seq": 99}), 404, "NOT_FOUND")
    rows = [x for x in api.as_tenant(t, "GET", "/api/v1/audit/events?limit=100").json()["data"] if x["action"] == "review.change_undone"]
    assert len(rows) == 1 and rows[0]["detail"]["undo_of"] == 2 and "Charges" not in str(rows)


def test_TC_REV01_006_C03_a_change_that_later_changes_touched_cannot_be_undone_on_its_own(api):
    t = api.make_tenant()["id"]
    d, _, fees = opened(api, t)
    for rev, title in ((1, "Charges"), (2, "Costs")):
        assert api.as_tenant(t, "PATCH", f"{REVIEWS}/{d}/nodes/{fees['id']}", {"base_revision": rev, "title": title}).status_code == 200
    assert_error(op(api, t, d, {"base_revision": 3, "operation": "undo", "seq": 2}), 409, "CONFLICT")
    assert op(api, t, d, {"base_revision": 3, "operation": "undo", "seq": 3}).status_code == 200
    assert op(api, t, d, {"base_revision": 4, "operation": "undo", "seq": 2}).status_code == 200
    assert api.as_tenant(t, "GET", f"{REVIEWS}/{d}").json()["data"]["revision"] == 5


def test_TC_REV01_006_S01_the_history_cannot_be_changed_and_other_tenants_never_see_it(api):
    a, b = api.make_tenant()["id"], api.make_tenant()["id"]
    d, _, fees = opened(api, a)
    assert api.as_tenant(a, "PATCH", f"{REVIEWS}/{d}/nodes/{fees['id']}", {"base_revision": 1, "title": "Charges"}).status_code == 200
    for m in ("POST", "PUT", "PATCH", "DELETE"):
        assert api.as_tenant(a, m, f"{REVIEWS}/{d}/history", {"seq": 2}).status_code in (404, 405)
        assert api.as_tenant(a, m, f"{REVIEWS}/{d}/history/2", {}).status_code in (404, 405)
    assert len(history(api, a, d).json()["data"]["items"]) == 1
    assert_error(history(api, b, d), 404, "NOT_FOUND")
    assert_error(api.call("GET", f"{REVIEWS}/{d}/history", None), 401, "UNAUTHENTICATED")
    assert_error(api.as_admin("GET", f"{REVIEWS}/{d}/history"), 403, "PERMISSION_DENIED")
    assert_error(history(api, a, "not-an-id"), 404, "NOT_FOUND")
    for q in ("limit=0", "limit=101", "limit=x", "cursor=garbage", "sort=x", f"tenant_id={b}"):
        assert_error(history(api, a, d, f"?{q}"), 422, "VALIDATION_FAILED")
    assert_error(op(api, b, d, {"base_revision": 2, "operation": "undo", "seq": 2}), 404, "NOT_FOUND")
    assert_error(op(api, a, d, {"base_revision": 2, "operation": "undo", "seq": 1}), 422, "VALIDATION_FAILED")


def test_TC_REV01_007_C01_each_section_says_where_it_comes_from_and_a_section_without_a_place_says_so(api):
    t = api.make_tenant()["id"]
    d, v, fees = opened(api, t)
    found = [n for n in v["nodes"] if n["has_source"]]
    assert found and all(n["source_status"] == "found" and n["page"] >= 1 and n["source"]["bbox"]["width"] > 0 and n["source"]["bbox"]["height"] > 0 for n in found)
    r = op(api, t, d, {"base_revision": 1, "operation": "add", "title": "Own section", "text": "Written by the reviewer."})
    assert r.status_code == 200, r.text
    added = next(n for n in r.json()["data"]["nodes"] if n["title"] == "Own section")
    assert added["has_source"] is False and added["source"] is None and added["page"] is None and added["source_status"] == "added"
    s = op(api, t, d, {"base_revision": 2, "operation": "split", "node_id": fees["id"], "at": 8, "title": "Second part"})
    assert s.status_code == 200, s.text
    part = next(n for n in s.json()["data"]["nodes"] if n["title"] == "Second part")
    assert part["source_status"] == "found" and part["source"] == next(n for n in s.json()["data"]["nodes"] if n["id"] == fees["id"])["source"]
    m = op(api, t, d, {"base_revision": 3, "operation": "merge", "node_id": part["id"], "into_id": fees["id"]})
    into = next(n for n in m.json()["data"]["nodes"] if n["id"] == fees["id"])
    assert into["source_status"] == "found" and len(into["extra_sources"]) == 1 and into["extra_sources"][0] == part["source"]


def test_TC_REV01_007_C02_the_source_given_by_the_queue_review_and_history_never_points_outside_the_file(api):
    t = api.make_tenant()["id"]
    d, v, _ = opened(api, t)
    pages = {n["page"] for n in v["nodes"] if n["has_source"]}
    assert pages and all(isinstance(p, int) and p >= 1 for p in pages)
    got = api.as_tenant(t, "GET", f"{REVIEWS}/{d}").json()["data"]
    assert [(n["id"], n["source"]) for n in got["nodes"]] == [(n["id"], n["source"]) for n in v["nodes"]]
    assert all(n["source_status"] in ("found", "added", "none") for n in got["nodes"])
    assert all((n["source"] is None) == (n["has_source"] is False) == (n["page"] is None) for n in got["nodes"])


INVOICE_TABLE = SALES + [(72, 600, "Invoice No: INV-2041")]


def fix(api, t, d, ex, body):
    return api.as_tenant(t, "PATCH", f"{REVIEWS}/{d}/extractions/{ex}", body)


def test_TC_REV01_008_C01_cells_and_rows_of_a_table_are_corrected_and_the_machine_table_is_kept(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=text_pdf(INVOICE_TABLE))
    assert api.as_tenant(t, "GET", f"{REVIEWS}/{d}").status_code == 200
    r = fix(api, t, d, "t1", {"base_revision": 1, "cells": [{"row": 2, "column": 2, "text": "13"}]})
    assert r.status_code == 200, r.text
    a = r.json()["data"]
    assert a["id"] == "t1" and a["kind"] == "table" and a["human_verified"] is True and a["verified_by"] and a["verified_at"] and a["revision"] == 2 and a["changed"] is True
    val = {(c["row"], c["column"]): c["text"] for c in a["value"]["cells"]}
    orig = {(c["row"], c["column"]): c["text"] for c in a["original"]["cells"]}
    assert val[(2, 2)] == "13" and orig[(2, 2)] == "12" and (a["value"]["rowCount"], a["value"]["columnCount"]) == (3, 3)
    b = fix(api, t, d, "t1", {"base_revision": 2, "delete_rows": [3], "delete_columns": [3]}).json()["data"]
    assert (b["value"]["rowCount"], b["value"]["columnCount"]) == (2, 2) and (b["original"]["rowCount"], b["original"]["columnCount"]) == (3, 3)
    assert {(c["row"], c["column"]): c["text"] for c in b["value"]["cells"]}[(2, 2)] == "13"
    got = api.as_tenant(t, "GET", f"{REVIEWS}/{d}").json()["data"]
    assert [(c["extraction_id"], c["kind"], c["human_verified"]) for c in got["corrections"]] == [("t1", "table", True)]
    ev = [i for i in api.as_tenant(t, "GET", f"{REVIEWS}/{d}/history").json()["data"]["items"] if i["kind"] == "correct_extraction"]
    assert [i["seq"] for i in ev] == [3, 2] and ev[1]["before"]["value"]["rowCount"] == 3 and ev[1]["after"]["extraction_id"] == "t1"
    rows = [x for x in api.as_tenant(t, "GET", "/api/v1/audit/events?limit=100").json()["data"] if x["action"] == "review.extraction_corrected"]
    assert len(rows) == 2 and "Apples" not in str(rows) and "13" not in str([r["detail"].get("extraction_id") for r in rows]).replace("t1", "")


def test_TC_REV01_008_C02_the_label_and_value_of_a_form_field_and_of_a_pair_are_corrected_and_a_secret_is_not(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=form_pdf(FIELDS))
    assert api.as_tenant(t, "GET", f"{REVIEWS}/{d}").status_code == 200
    a = fix(api, t, d, "f1", {"base_revision": 1, "value": "Asha R. Rao"}).json()["data"]
    assert a["kind"] == "field" and a["value"]["value"] == "Asha R. Rao" and a["original"]["value"] == "Asha Rao" and a["human_verified"] is True
    b = fix(api, t, d, "f1", {"base_revision": 2, "label": "Full name"}).json()["data"]
    assert b["value"] == {"kind": "field", "label": "Full name", "value": "Asha R. Rao", "locked": False} and b["original"]["label"] == "full_name"
    assert_error(fix(api, t, d, "f5", {"base_revision": 3, "value": "1234"}), 422, "VALIDATION_FAILED")
    assert_error(fix(api, t, d, "f6", {"base_revision": 3, "value": "x"}), 422, "VALIDATION_FAILED")
    assert SECRET not in api.as_tenant(t, "GET", f"{REVIEWS}/{d}/history").text
    d2 = make(api, t, content=text_pdf(INVOICE_TABLE))
    api.as_tenant(t, "GET", f"{REVIEWS}/{d2}")
    p = fix(api, t, d2, "k1", {"base_revision": 1, "value": "INV-2042"}).json()["data"]
    assert p["kind"] == "pair" and p["value"]["value"] == "INV-2042" and p["original"] == {"kind": "pair", "label": "Invoice No", "value": "INV-2041", "locked": False}


def test_TC_REV01_008_S01_stale_revisions_unknown_extractions_hostile_bodies_other_tenants_and_no_sign_in_change_nothing(api):
    a, b = api.make_tenant()["id"], api.make_tenant()["id"]
    d = make(api, a, content=text_pdf(INVOICE_TABLE))
    assert api.as_tenant(a, "GET", f"{REVIEWS}/{d}").status_code == 200
    ok = {"base_revision": 1, "cells": [{"row": 1, "column": 1, "text": "SECRETCELL"}]}
    assert_error(fix(api, a, d, "t1", {**ok, "base_revision": 7}), 409, "CONFLICT")
    for ex, body in (("t9", ok), ("f1", {"base_revision": 1, "value": "x"}), ("k9", {"base_revision": 1, "value": "x"}), ("x1", ok), ("t1; DROP", ok), ("../t1", ok)):
        assert_error(fix(api, a, d, ex, body), 404, "NOT_FOUND")
    for bad in ({}, {"base_revision": 1}, {"base_revision": 1, "value": "x"}, {**ok, "tenant_id": b}, {"base_revision": 1, "cells": []}, {"base_revision": 1, "cells": [{"row": 0, "column": 1, "text": "x"}]},
                {"base_revision": 1, "cells": [{"row": 99, "column": 1, "text": "x"}]}, {"base_revision": 1, "delete_rows": [1, 2, 3]}, {"base_revision": 1, "delete_rows": [9]}, {"base_revision": 1, "cells": [{"row": 1, "column": 1, "text": "x\u0000"}]}):
        assert_error(fix(api, a, d, "t1", bad), 422, "VALIDATION_FAILED")
    assert_error(fix(api, b, d, "t1", ok), 404, "NOT_FOUND")
    assert_error(api.call("PATCH", f"{REVIEWS}/{d}/extractions/t1", None, ok), 401, "UNAUTHENTICATED")
    assert_error(api.as_admin("PATCH", f"{REVIEWS}/{d}/extractions/t1", ok), 403, "PERMISSION_DENIED")
    got = api.as_tenant(a, "GET", f"{REVIEWS}/{d}").json()["data"]
    assert got["revision"] == 1 and got["corrections"] == []
    assert fix(api, a, d, "t1", ok).status_code == 200
    rows = [x for x in api.as_tenant(a, "GET", "/api/v1/audit/events?limit=100").json()["data"] if x["action"] == "review.extraction_corrected"]
    assert len(rows) == 1 and "SECRETCELL" not in str(rows)
