"""
@file    test_feedback_api.py
@module  EPIC-FBK-01 Feedback and collaboration (APIs)
@description Contract tests of feedback: types of feedback of a tenant, leaving feedback on a place of a document, replies, status, visibility, windows, assignments, exports, highlights and notes. Each test signs in as the tenant administrator and reads the answers of the running API.
@story   US-FBK01-003
@ac      AC-FBK-06, AC-FBK-07, AC-FBK-08, AC-FBK-09
@subtask ST-FBK01-003-BE-05
"""
import json

import requests

from test_tenants_api import UNKNOWN_ID, assert_error

TYPES = "/api/v1/feedback-types"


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
