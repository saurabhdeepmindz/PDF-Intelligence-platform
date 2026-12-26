"""
@file    test_feedback_api.py
@module  EPIC-FBK-01 Feedback and collaboration (APIs)
@description Contract tests of feedback: types of feedback of a tenant, leaving feedback on a place of a document, replies, status, visibility, windows, assignments, exports, highlights and notes. Each test signs in as the tenant administrator and reads the answers of the running API.
@story   US-FBK01-003, US-FBK01-002
@ac      AC-FBK-06, AC-FBK-07, AC-FBK-08, AC-FBK-09, AC-FBK-01, AC-FBK-02, AC-FBK-03, AC-FBK-04
@subtask ST-FBK01-003-BE-01, ST-FBK01-002-BE-01
"""
import json

import requests

from test_content_text_api import text_pdf
from test_documents_merge_split_api import make
from test_documents_upload_api import DOCS
from test_tenants_api import UNKNOWN_ID, assert_error

TYPES = "/api/v1/feedback-types"
FB = "/api/v1/feedback"
POLICY = text_pdf([(72, 740, "1. Fees", 16), (72, 700, "Late fees apply after the due date."), (72, 660, "1.1 Waivers", 14), (72, 620, "A waiver needs the approval of the registrar.")])


def events(api, t):
    return api.as_tenant(t, "GET", "/api/v1/audit/events?limit=100").json()["data"]


# ---- US-FBK01-003: feedback types of a tenant (API-FBK-08, API-FBK-09, API-FBK-10); AC-FBK-06 to AC-FBK-09


def test_TC_FBK01_003_C01_a_tenant_starts_with_four_types(api):
    t = api.make_tenant()["id"]
    r = api.as_tenant(t, "GET", TYPES)
    assert r.status_code == 200, r.text
    rows = r.json()["data"]
    assert [x["key"] for x in rows] == ["suggestion", "question", "concern", "general_comment"]
    assert [x["label"] for x in rows] == ["Suggestion", "Question", "Concern", "General Comment"]
    assert all(x["retired"] is False and x["id"] and x["name"] == x["label"] for x in rows)
    assert [x["id"] for x in api.as_tenant(t, "GET", TYPES).json()["data"]] == [x["id"] for x in rows]


def test_TC_FBK01_003_C02_a_tenant_adds_a_type_with_names_in_other_languages(api):
    t = api.make_tenant()["id"]
    made = api.as_tenant(t, "POST", TYPES, {"key": "praise", "label": "Praise", "labels": {"hi": "प्रशंसा", "en-IN": "Praise!"}})
    assert made.status_code == 201, made.text
    assert made.json()["data"]["key"] == "praise" and made.json()["data"]["labels"]["hi"] == "प्रशंसा"
    rows = api.as_tenant(t, "GET", TYPES + "?language=hi").json()["data"]
    assert [x["name"] for x in rows if x["key"] == "praise"] == ["प्रशंसा"] and len(rows) == 5
    assert [x["name"] for x in api.as_tenant(t, "GET", TYPES + "?language=fr").json()["data"] if x["key"] == "praise"] == ["Praise"]
    assert "feedback_type.created" in [e["action"] for e in events(api, t)]
    assert_error(api.as_tenant(t, "POST", TYPES, {"key": "praise", "label": "Again"}), 422, "VALIDATION_FAILED")


def test_TC_FBK01_003_C03_a_type_is_retired_and_stays_listed_never_deleted(api):
    t = api.make_tenant()["id"]
    q = next(x for x in api.as_tenant(t, "GET", TYPES).json()["data"] if x["key"] == "question")
    done = api.as_tenant(t, "PUT", f"{TYPES}/{q['id']}", {"retired": True})
    assert done.status_code == 200 and done.json()["data"]["retired"] is True, done.text
    assert q["id"] in [x["id"] for x in api.as_tenant(t, "GET", TYPES).json()["data"]]
    renamed = api.as_tenant(t, "PUT", f"{TYPES}/{q['id']}", {"label": "Query", "labels": {"hi": "प्रश्न"}, "retired": False})
    assert renamed.json()["data"]["label"] == "Query" and renamed.json()["data"]["retired"] is False and renamed.json()["data"]["key"] == "question"
    assert api.as_tenant(t, "DELETE", f"{TYPES}/{q['id']}").status_code in (404, 405)
    assert "feedback_type.updated" in [e["action"] for e in events(api, t)]


def test_TC_FBK01_003_S01_walls_bad_bodies_and_the_last_type(api):
    a, b = api.make_tenant()["id"], api.make_tenant()["id"]
    mine = api.as_tenant(a, "GET", TYPES).json()["data"]
    assert_error(api.as_tenant(b, "PUT", f"{TYPES}/{mine[0]['id']}", {"retired": True}), 404, "NOT_FOUND")
    assert [x["id"] for x in api.as_tenant(b, "GET", TYPES).json()["data"]] != [x["id"] for x in mine]
    for bad in (UNKNOWN_ID, "not-an-id", "..%2F..%2Fetc%2Fpasswd", "%00"):
        assert_error(api.as_tenant(a, "PUT", f"{TYPES}/{bad}", {"retired": True}), 404, "NOT_FOUND")
    assert requests.get(api.base + TYPES, timeout=30).status_code == 401
    assert requests.post(api.base + TYPES, json={}, timeout=30).status_code == 401
    assert_error(api.as_admin("GET", TYPES), 403, "PERMISSION_DENIED")
    assert_error(api.as_admin("POST", TYPES, {"key": "x_y", "label": "x"}), 403, "PERMISSION_DENIED")
    for body in ({}, {"key": "Bad Key", "label": "x"}, {"key": "ok_key"}, {"key": "ok_key", "label": ""}, {"key": "ok_key", "label": "x" * 81}, {"key": "ok_key", "label": "x", "labels": "hi"},
                 {"key": "ok_key", "label": "x", "labels": {"HINDI": "x"}}, {"key": "ok_key", "label": "x", "tenant_id": b}, {"key": "ok_key", "label": "a\u0000b"}, {"key": 5, "label": "x"}, [], "x"):
        assert_error(api.as_tenant(a, "POST", TYPES, body), 422, "VALIDATION_FAILED")
    for body in ({}, {"retired": "yes"}, {"label": ""}, {"key": "other"}, {"retired": True, "extra": 1}):
        assert_error(api.as_tenant(a, "PUT", f"{TYPES}/{mine[0]['id']}", body), 422, "VALIDATION_FAILED")
    for t in mine[:3]:
        assert api.as_tenant(a, "PUT", f"{TYPES}/{t['id']}", {"retired": True}).status_code == 200
    assert_error(api.as_tenant(a, "PUT", f"{TYPES}/{mine[3]['id']}", {"retired": True}), 422, "VALIDATION_FAILED")
    assert "feedback_type.refused" in [e["action"] for e in events(api, a)]
    assert json.dumps(events(api, a)).count(b) == 0


# ---- US-FBK01-002: leave feedback on a place in a document (API-FBK-01); AC-FBK-01 to AC-FBK-04


def policy(api, t):
    d = make(api, t, content=POLICY)
    sections = api.as_tenant(t, "GET", f"{DOCS}/{d}/content/structure").json()["data"]["sections"]
    return d, sections


def leave(api, t, body):
    return api.as_tenant(t, "POST", FB, body)


def test_TC_FBK01_002_C01_feedback_on_a_whole_document_keeps_the_version_the_author_and_the_time(api):
    t = api.make_tenant()["id"]
    d, _ = policy(api, t)
    r = leave(api, t, {"document_id": d, "body": "  Please add the due date.  "})
    assert r.status_code == 201, r.text
    f = r.json()["data"]
    assert f["document_id"] == d and f["version"] == 1 and f["body"] == "Please add the due date." and f["type"] == "general_comment"
    assert f["status"] == "pending" and f["author_id"] and f["created_at"] and f["id"]
    assert f["anchor"] == {"kind": "document", "section_id": None, "block_id": None, "start": None, "end": None, "quote": None, "page": None}
    ev = [e for e in events(api, t) if e["action"] == "feedback.created"]
    assert len(ev) == 1 and ev[0]["target_id"] == f["id"] and ev[0]["detail"]["anchor"] == "document" and "due date" not in json.dumps(ev)


def test_TC_FBK01_002_C02_feedback_on_a_selected_text_keeps_the_exact_text_and_its_place(api):
    t = api.make_tenant()["id"]
    d, sections = policy(api, t)
    block = next(b for s in sections for b in s["blocks"] if "Late fees" in b["text"])
    start = block["text"].index("Late fees")
    r = leave(api, t, {"document_id": d, "type": "concern", "body": "Too harsh.", "anchor": {"block_id": block["block_id"], "start": start, "end": start + 9}})
    assert r.status_code == 201, r.text
    a = r.json()["data"]["anchor"]
    assert a["kind"] == "text" and a["quote"] == "Late fees" and a["start"] == start and a["end"] == start + 9 and a["block_id"] == block["block_id"] and a["page"] == 1 and a["section_id"]
    assert r.json()["data"]["type"] == "concern"
    same = leave(api, t, {"document_id": d, "body": "Agreed.", "anchor": {"block_id": block["block_id"], "start": start, "end": start + 9, "quote": "Late fees", "section_id": a["section_id"]}})
    assert same.status_code == 201 and same.json()["data"]["id"] != r.json()["data"]["id"]


def test_TC_FBK01_002_C03_feedback_on_a_section_or_a_subsection_says_which(api):
    t = api.make_tenant()["id"]
    d, sections = policy(api, t)
    top = next(s for s in sections if s["parent_id"] is None)
    sub = next(s for s in sections if s["parent_id"] is not None)
    assert leave(api, t, {"document_id": d, "body": "x", "anchor": {"section_id": top["section_id"]}}).json()["data"]["anchor"]["kind"] == "section"
    assert leave(api, t, {"document_id": d, "body": "x", "anchor": {"section_id": sub["section_id"]}}).json()["data"]["anchor"]["kind"] == "subsection"


def test_TC_FBK01_002_S01_only_a_document_of_the_own_tenant_and_a_place_that_fits_the_text(api):
    a, b = api.make_tenant()["id"], api.make_tenant()["id"]
    d, sections = policy(api, a)
    block = sections[0]["blocks"][0]
    assert_error(leave(api, b, {"document_id": d, "body": "x"}), 404, "NOT_FOUND")
    for bad in (UNKNOWN_ID,):
        assert_error(leave(api, a, {"document_id": bad, "body": "x"}), 404, "NOT_FOUND")
    for place in ({"section_id": "nope"}, {"block_id": "nope", "start": 0, "end": 2}, {"block_id": block["block_id"], "start": 0, "end": 9999},
                  {"block_id": block["block_id"], "start": 0, "end": 3, "quote": "zzz"}, {"block_id": block["block_id"]}, {"start": 1, "end": 3}, {"block_id": block["block_id"], "start": 3, "end": 3}):
        assert_error(leave(api, a, {"document_id": d, "body": "x", "anchor": place}), 422, "VALIDATION_FAILED")
    assert [e for e in events(api, b) if e["action"] == "feedback.created"] == []


def test_TC_FBK01_002_S02_empty_or_long_feedback_bad_types_bodies_and_callers_are_refused(api):
    t = api.make_tenant()["id"]
    d, _ = policy(api, t)
    assert leave(api, t, {"document_id": d, "body": "x" * 4000}).status_code == 201
    for body in ({"document_id": d, "body": ""}, {"document_id": d, "body": "   "}, {"document_id": d, "body": "x" * 4001}, {"document_id": d, "body": "a\u0000b"}, {"document_id": d}, {"body": "x"},
                 {"document_id": d, "body": "x", "type": "nope"}, {"document_id": d, "body": "x", "type": "Bad Type"}, {"document_id": d, "body": "x", "tenant_id": t}, {"document_id": "not-an-id", "body": "x"},
                 {"document_id": d, "body": 5}, {"document_id": d, "body": "x", "anchor": "b1"}, [], "x"):
        assert_error(leave(api, t, body), 422, "VALIDATION_FAILED")
    q = next(x for x in api.as_tenant(t, "GET", TYPES).json()["data"] if x["key"] == "question")
    assert api.as_tenant(t, "PUT", f"{TYPES}/{q['id']}", {"retired": True}).status_code == 200
    assert_error(leave(api, t, {"document_id": d, "body": "x", "type": "question"}), 422, "VALIDATION_FAILED")
    assert requests.post(api.base + FB, json={}, timeout=30).status_code == 401
    assert_error(api.as_admin("POST", FB, {"document_id": d, "body": "x"}), 403, "PERMISSION_DENIED")
    assert len([e for e in events(api, t) if e["action"] == "feedback.created"]) == 1
    assert len([e for e in events(api, t) if e["action"] == "feedback.refused"]) >= 14


# ---- US-FBK01-008: list the feedback and read one (API-FBK-02, API-FBK-03); AC-FBK-27


def listing(api, t, query=""):
    return api.as_tenant(t, "GET", FB + query)


def filled(api, t):
    d, sections = policy(api, t)
    top = next(s for s in sections if s["parent_id"] is None)
    sub = next(s for s in sections if s["parent_id"] is not None)
    ids = [
        leave(api, t, {"document_id": d, "body": "one", "type": "concern", "anchor": {"section_id": top["section_id"]}}).json()["data"]["id"],
        leave(api, t, {"document_id": d, "body": "two", "type": "question", "anchor": {"section_id": top["section_id"]}}).json()["data"]["id"],
        leave(api, t, {"document_id": d, "body": "three", "anchor": {"section_id": sub["section_id"]}}).json()["data"]["id"],
        leave(api, t, {"document_id": d, "body": "four"}).json()["data"]["id"],
    ]
    return d, top, sub, ids


def test_TC_FBK01_008_C01_the_list_is_newest_first_with_a_count_for_each_section(api):
    t = api.make_tenant()["id"]
    d, top, sub, ids = filled(api, t)
    r = listing(api, t)
    assert r.status_code == 200
    body = r.json()
    assert [x["id"] for x in body["data"]] == ids[::-1]
    counts = {(c["document_id"], c["section_id"]): c["count"] for c in body["meta"]["by_section"]}
    assert counts == {(d, top["section_id"]): 2, (d, sub["section_id"]): 1, (d, None): 1}
    assert body["meta"]["next_cursor"] is None
    assert body["data"][0]["anchor"]["kind"] == "document"


def test_TC_FBK01_008_C02_the_list_is_narrowed_by_document_section_status_type_user_and_date(api):
    t = api.make_tenant()["id"]
    d, top, sub, ids = filled(api, t)
    got = lambda q: [x["body"] for x in listing(api, t, q).json()["data"]]
    assert sorted(got(f"?document_id={d}")) == ["four", "one", "three", "two"]
    assert sorted(got(f"?section_id={top['section_id']}")) == ["one", "two"]
    assert got("?type=question") == ["two"]
    assert len(got("?status=pending")) == 4 and got("?status=resolved") == []
    me = listing(api, t).json()["data"][0]["author_id"]
    assert len(got(f"?user={me}")) == 4 and got("?user=nobody") == []
    created = listing(api, t).json()["data"][0]["created_at"][:10]
    assert len(got(f"?from={created}&to={created}")) == 4 and got("?from=2999-01-01") == []
    assert listing(api, t, f"?section_id={top['section_id']}").json()["meta"]["by_section"] == [{"document_id": d, "section_id": top["section_id"], "count": 2}]


def test_TC_FBK01_008_C03_the_list_goes_in_pages_and_one_item_is_read_with_its_replies(api):
    t = api.make_tenant()["id"]
    d, top, sub, ids = filled(api, t)
    first = listing(api, t, "?limit=3").json()
    assert len(first["data"]) == 3 and first["meta"]["next_cursor"]
    assert sum(c["count"] for c in first["meta"]["by_section"]) == 4
    second = listing(api, t, f"?limit=3&cursor={first['meta']['next_cursor']}").json()
    assert [x["id"] for x in first["data"] + second["data"]] == ids[::-1] and second["meta"]["next_cursor"] is None
    one = api.as_tenant(t, "GET", f"{FB}/{ids[0]}")
    assert one.status_code == 200 and one.json()["data"]["id"] == ids[0] and one.json()["data"]["body"] == "one" and one.json()["data"]["replies"] == []


def test_TC_FBK01_008_S01_other_tenants_bad_filters_cursors_and_callers_are_refused(api):
    a, b = api.make_tenant()["id"], api.make_tenant()["id"]
    d, top, sub, ids = filled(api, a)
    assert listing(api, b).json()["data"] == [] and listing(api, b).json()["meta"]["by_section"] == []
    assert_error(api.as_tenant(b, "GET", f"{FB}/{ids[0]}"), 404, "NOT_FOUND")
    for bad in ("x", UNKNOWN_ID + "0", "../x"):
        assert_error(api.as_tenant(a, "GET", f"{FB}/{bad}"), 404, "NOT_FOUND")
    assert_error(api.as_tenant(a, "GET", f"{FB}/{UNKNOWN_ID}"), 404, "NOT_FOUND")
    for q in ("?document_id=x", "?status=Bad", "?type=1", "?from=yesterday", "?from=2026-12-05&to=2026-12-01", "?limit=0", "?limit=101", "?limit=ten", "?tenant_id=" + b, "?sort=body", "?cursor=abc"):
        assert_error(listing(api, a, q), 422, "VALIDATION_FAILED")
    assert requests.get(api.base + FB, timeout=30).status_code == 401
    assert requests.get(f"{api.base}{FB}/{ids[0]}", timeout=30).status_code == 401
    assert_error(api.as_admin("GET", FB), 403, "PERMISSION_DENIED")
    assert_error(api.as_admin("GET", f"{FB}/{ids[0]}"), 403, "PERMISSION_DENIED")
    assert len([e for e in events(api, a) if e["action"] == "feedback.refused"]) >= 11


# ---- US-FBK01-005: replies to feedback (API-FBK-04, API-FBK-11); AC-FBK-14 to AC-FBK-18


def reply(api, t, fid, body):
    return api.as_tenant(t, "POST", f"{FB}/{fid}/replies", body)


def test_TC_FBK01_005_C01_an_administrator_replies_and_the_reply_carries_the_context_of_the_feedback(api):
    t = api.make_tenant()["id"]
    d, sections = policy(api, t)
    sec = sections[0]["section_id"]
    fid = leave(api, t, {"document_id": d, "body": "Unclear fee", "anchor": {"section_id": sec}}).json()["data"]["id"]
    r = reply(api, t, fid, {"body": " We will clarify. "})
    assert r.status_code == 201
    data = r.json()["data"]
    assert data["body"] == "We will clarify." and data["feedback_id"] == fid and data["document_id"] == d and data["version"] == 1
    assert data["anchor"]["section_id"] == sec and data["edited"] is False and data["edited_at"] is None and data["author_id"]
    assert [e for e in events(api, t) if e["action"] == "feedback.reply.created"]
    assert json.dumps(events(api, t)).count("We will clarify") == 0


def test_TC_FBK01_005_C02_the_thread_is_read_in_order_with_the_feedback(api):
    t = api.make_tenant()["id"]
    d, _ = policy(api, t)
    fid = leave(api, t, {"document_id": d, "body": "Question"}).json()["data"]["id"]
    other = leave(api, t, {"document_id": d, "body": "Other"}).json()["data"]["id"]
    for text in ("one", "two", "three"):
        assert reply(api, t, fid, {"body": text}).status_code == 201
    one = api.as_tenant(t, "GET", f"{FB}/{fid}").json()["data"]
    assert [x["body"] for x in one["replies"]] == ["one", "two", "three"] and one["body"] == "Question"
    assert api.as_tenant(t, "GET", f"{FB}/{other}").json()["data"]["replies"] == []


def test_TC_FBK01_005_C03_a_reply_can_be_edited_inside_the_window_and_then_shows_it_was_edited(api):
    t = api.make_tenant()["id"]
    d, _ = policy(api, t)
    fid = leave(api, t, {"document_id": d, "body": "Question"}).json()["data"]["id"]
    rid = reply(api, t, fid, {"body": "first"}).json()["data"]["id"]
    r = api.as_tenant(t, "PUT", f"{FB}/{fid}/replies/{rid}", {"body": "better"})
    assert r.status_code == 200 and r.json()["data"]["body"] == "better" and r.json()["data"]["edited"] is True and r.json()["data"]["edited_at"]
    shown = api.as_tenant(t, "GET", f"{FB}/{fid}").json()["data"]["replies"]
    assert [(x["body"], x["edited"]) for x in shown] == [("better", True)]
    assert [e for e in events(api, t) if e["action"] == "feedback.reply.edited"]


def test_TC_FBK01_005_S01_other_tenants_bad_bodies_unknown_threads_and_callers_are_refused(api):
    a, b = api.make_tenant()["id"], api.make_tenant()["id"]
    d, _ = policy(api, a)
    fid = leave(api, a, {"document_id": d, "body": "Question"}).json()["data"]["id"]
    rid = reply(api, a, fid, {"body": "first"}).json()["data"]["id"]
    assert_error(reply(api, b, fid, {"body": "x"}), 404, "NOT_FOUND")
    assert_error(api.as_tenant(b, "PUT", f"{FB}/{fid}/replies/{rid}", {"body": "x"}), 404, "NOT_FOUND")
    for bad in ("x", UNKNOWN_ID):
        assert_error(reply(api, a, bad, {"body": "x"}), 404, "NOT_FOUND")
        assert_error(api.as_tenant(a, "PUT", f"{FB}/{fid}/replies/{bad}", {"body": "x"}), 404, "NOT_FOUND")
    for body in ({"body": ""}, {"body": "   "}, {"body": "x" * 4001}, {"body": "a\u0000b"}, {}, {"body": 5}, {"body": "x", "author_id": "u"}, [], "x"):
        assert_error(reply(api, a, fid, body), 422, "VALIDATION_FAILED")
        assert_error(api.as_tenant(a, "PUT", f"{FB}/{fid}/replies/{rid}", body), 422, "VALIDATION_FAILED")
    assert reply(api, a, fid, {"body": "x" * 4000}).status_code == 201
    assert requests.post(f"{api.base}{FB}/{fid}/replies", json={"body": "x"}, timeout=30).status_code == 401
    assert requests.put(f"{api.base}{FB}/{fid}/replies/{rid}", json={"body": "x"}, timeout=30).status_code == 401
    assert_error(api.as_admin("POST", f"{FB}/{fid}/replies", {"body": "x"}), 403, "PERMISSION_DENIED")
    assert_error(api.as_admin("PUT", f"{FB}/{fid}/replies/{rid}", {"body": "x"}), 403, "PERMISSION_DENIED")
    assert [e for e in events(api, b) if e["action"] == "feedback.reply.created"] == []


# ---- US-FBK01-006: status of feedback (API-FBK-05, API-FBK-12, API-FBK-13); AC-FBK-19 to AC-FBK-21

STATUSES = "/api/v1/feedback-statuses"


def set_status(api, t, fid, body):
    return api.as_tenant(t, "PUT", f"{FB}/{fid}/status", body)


def one_feedback(api, t):
    d, _ = policy(api, t)
    return leave(api, t, {"document_id": d, "body": "Question"}).json()["data"]["id"]


def test_TC_FBK01_006_C01_a_tenant_starts_with_pending_reviewed_resolved_and_feedback_starts_pending(api):
    t = api.make_tenant()["id"]
    r = api.as_tenant(t, "GET", STATUSES)
    assert r.status_code == 200
    assert [(s["key"], s["closed"], s["position"]) for s in r.json()["data"]] == [("pending", False, 0), ("reviewed", False, 1), ("resolved", True, 2)]
    fid = one_feedback(api, t)
    assert api.as_tenant(t, "GET", f"{FB}/{fid}").json()["data"]["status"] == "pending"


def test_TC_FBK01_006_C02_the_status_changes_with_a_note_and_the_history_says_who_when_and_why(api):
    t = api.make_tenant()["id"]
    fid = one_feedback(api, t)
    r = set_status(api, t, fid, {"status": "reviewed", "note": " Looking into it "})
    assert r.status_code == 200 and r.json()["data"]["status"] == "reviewed"
    assert set_status(api, t, fid, {"status": "resolved"}).status_code == 200
    one = api.as_tenant(t, "GET", f"{FB}/{fid}").json()["data"]
    assert one["status"] == "resolved"
    assert [(h["from"], h["to"], h["note"]) for h in one["status_history"]] == [("pending", "reviewed", "Looking into it"), ("reviewed", "resolved", None)]
    assert all(h["changed_by"] and h["changed_at"] for h in one["status_history"])
    assert [x["status"] for x in api.as_tenant(t, "GET", FB + "?status=resolved").json()["data"]] == ["resolved"]
    assert len([e for e in events(api, t) if e["action"] == "feedback.status_changed"]) == 2
    assert json.dumps(events(api, t)).count("Looking into it") == 0


def test_TC_FBK01_006_C03_a_tenant_sets_its_own_statuses_and_new_feedback_takes_the_first(api):
    t = api.make_tenant()["id"]
    new = {"statuses": [{"key": "open", "label": "Open"}, {"key": "in_progress", "label": "In progress"}, {"key": "done", "label": "Done", "closed": True}]}
    r = api.as_tenant(t, "PUT", STATUSES, new)
    assert r.status_code == 200 and [s["key"] for s in r.json()["data"]] == ["open", "in_progress", "done"]
    fid = one_feedback(api, t)
    assert api.as_tenant(t, "GET", f"{FB}/{fid}").json()["data"]["status"] == "open"
    assert set_status(api, t, fid, {"status": "in_progress"}).status_code == 200
    assert_error(set_status(api, t, fid, {"status": "reviewed"}), 422, "VALIDATION_FAILED")
    assert_error(api.as_tenant(t, "PUT", STATUSES, {"statuses": [{"key": "done", "label": "Done"}]}), 422, "VALIDATION_FAILED")
    assert [s["key"] for s in api.as_tenant(t, "GET", STATUSES).json()["data"]] == ["open", "in_progress", "done"]


def test_TC_FBK01_006_S01_other_tenants_bad_bodies_and_callers_are_refused(api):
    a, b = api.make_tenant()["id"], api.make_tenant()["id"]
    fid = one_feedback(api, a)
    assert_error(set_status(api, b, fid, {"status": "reviewed"}), 404, "NOT_FOUND")
    for bad in ("x", UNKNOWN_ID):
        assert_error(set_status(api, a, bad, {"status": "reviewed"}), 404, "NOT_FOUND")
    for body in ({}, {"status": "Bad Key"}, {"status": "nope"}, {"status": "pending"}, {"status": "reviewed", "note": "x" * 1001}, {"status": "reviewed", "note": 5}, {"status": "reviewed", "by": "u"}, [], "x"):
        assert_error(set_status(api, a, fid, body), 422, "VALIDATION_FAILED")
    for body in ({}, {"statuses": []}, {"statuses": "x"}, {"statuses": [{"key": "A", "label": "x"}]}, {"statuses": [{"key": "ab", "label": "x"}, {"key": "ab", "label": "y"}]}, {"statuses": [{"key": "ab", "label": ""}]}, {"statuses": [{"key": "ab", "label": "x"}], "x": 1}, []):
        assert_error(api.as_tenant(a, "PUT", STATUSES, body), 422, "VALIDATION_FAILED")
    assert requests.get(api.base + STATUSES, timeout=30).status_code == 401
    assert requests.put(api.base + STATUSES, json={}, timeout=30).status_code == 401
    assert requests.put(f"{api.base}{FB}/{fid}/status", json={"status": "reviewed"}, timeout=30).status_code == 401
    assert_error(api.as_admin("GET", STATUSES), 403, "PERMISSION_DENIED")
    assert_error(api.as_admin("PUT", STATUSES, {"statuses": [{"key": "ab", "label": "x"}]}), 403, "PERMISSION_DENIED")
    assert_error(api.as_admin("PUT", f"{FB}/{fid}/status", {"status": "reviewed"}), 403, "PERMISSION_DENIED")
    assert api.as_tenant(a, "GET", f"{FB}/{fid}").json()["data"]["status"] == "pending"
    assert [e for e in events(api, b) if e["action"] == "feedback.status_changed"] == []
