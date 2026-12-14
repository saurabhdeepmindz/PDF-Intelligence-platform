"""
@file    test_prompt_library_api.py
@module  EPIC-AIG-01 AI providers, routing, prompts, cost and quality
@description Contract tests of the prompt library (API-AIG-08, API-AIG-09, API-AIG-10) against the running API in test mode.
             Every change is a new version; approving a version makes it the active one; approving an earlier one switches back.
             Platform prompts cannot be removed, so each run uses its own document type and makes few platform versions.
@story   US-AIG01-007
@ac      AC-AIG-08, AC-SEC-AIG-01 to AC-SEC-AIG-04
"""
import secrets

from test_tenants_api import assert_error

PROMPTS = "/api/v1/ai/prompts"
TEXT = "Extract the invoice number and the total amount from the document."


def new_type():
    return "t" + secrets.token_hex(5)


def create(api, who, doc, text=TEXT, task="extract"):
    r = who("POST", PROMPTS, {"task": task, "document_type": doc, "text": text})
    assert r.status_code == 201, r.text
    return r.json()["data"]


def test_TC_AIG01_007_C01_a_change_is_a_new_draft_version_and_the_earlier_ones_stay(api):
    doc = new_type()
    a = create(api, api.as_admin, doc)
    b = create(api, api.as_admin, doc, TEXT + " Second version.")
    assert (a["version"], a["state"], b["version"], b["state"]) == (1, "draft", 2, "draft")
    assert a["scope"] == "platform" and a["document_type"] == doc
    rows = api.as_admin("GET", f"{PROMPTS}?document_type={doc}").json()["data"]
    assert sorted(r["version"] for r in rows) == [1, 2]


def test_TC_AIG01_007_C02_approving_activates_and_approving_an_earlier_version_switches_back(api):
    doc = new_type()
    a, b = create(api, api.as_admin, doc), create(api, api.as_admin, doc, TEXT + " Second.")
    assert api.as_admin("POST", f"{PROMPTS}/{a['id']}/approve", {}).json()["data"]["state"] == "active"
    assert api.as_admin("POST", f"{PROMPTS}/{b['id']}/approve").json()["data"]["state"] == "active"
    state = lambda: {r["version"]: r["state"] for r in api.as_admin("GET", f"{PROMPTS}?document_type={doc}").json()["data"]}
    assert state() == {1: "retired", 2: "active"}
    api.as_admin("POST", f"{PROMPTS}/{a['id']}/approve", {})
    assert state() == {1: "active", 2: "retired"}
    assert_error(api.as_admin("POST", f"{PROMPTS}/{a['id']}/approve", {}), 422, "PROMPT_STATE_NOT_ALLOWED")


def test_TC_AIG01_007_C03_a_tenant_overrides_for_itself_and_sees_the_active_platform_prompt(api):
    doc = new_type()
    p = create(api, api.as_admin, doc)
    create(api, api.as_admin, doc, TEXT + " Draft only.")
    api.as_admin("POST", f"{PROMPTS}/{p['id']}/approve", {})
    t = api.make_tenant()["id"]
    seen = api.as_tenant(t, "GET", f"{PROMPTS}?document_type={doc}").json()["data"]
    assert [(r["scope"], r["state"], r["overridden"]) for r in seen] == [("platform", "active", False)]
    o = api.as_tenant(t, "POST", PROMPTS, {"task": "extract", "document_type": doc, "text": TEXT + " Mine."})
    assert o.status_code == 201 and o.json()["data"]["scope"] == "tenant"
    api.as_tenant(t, "POST", f"{PROMPTS}/{o.json()['data']['id']}/approve", {})
    seen = api.as_tenant(t, "GET", f"{PROMPTS}?document_type={doc}").json()["data"]
    assert sorted((r["scope"], r["overridden"] if "overridden" in r else None) for r in seen) == [("platform", True), ("tenant", None)]
    other = api.make_tenant()["id"]
    assert [r["scope"] for r in api.as_tenant(other, "GET", f"{PROMPTS}?document_type={doc}").json()["data"]] == ["platform"]


def test_TC_AIG01_007_C04_a_prompt_of_another_tenant_or_of_the_platform_is_not_found(api):
    doc = new_type()
    t, other = api.make_tenant()["id"], api.make_tenant()["id"]
    mine = api.as_tenant(t, "POST", PROMPTS, {"task": "extract", "document_type": doc, "text": TEXT}).json()["data"]
    assert_error(api.as_tenant(other, "POST", f"{PROMPTS}/{mine['id']}/approve", {}), 404, "NOT_FOUND")
    plat = create(api, api.as_admin, doc)
    assert_error(api.as_tenant(t, "POST", f"{PROMPTS}/{plat['id']}/approve", {}), 404, "NOT_FOUND")
    assert_error(api.as_admin("POST", f"{PROMPTS}/{mine['id']}/approve", {}), 404, "NOT_FOUND")


def test_TC_AIG01_007_C05_bad_requests_and_missing_rights_are_refused(api):
    assert_error(api.as_admin("POST", PROMPTS, {"task": "dance", "text": TEXT}), 422, "VALIDATION_FAILED")
    assert_error(api.as_admin("POST", PROMPTS, {"task": "extract", "text": "tiny"}), 422, "VALIDATION_FAILED")
    assert_error(api.as_admin("POST", PROMPTS, {"task": "extract", "text": TEXT, "state": "active"}), 422, "VALIDATION_FAILED")
    assert_error(api.as_admin("GET", PROMPTS + "?state=live"), 422, "VALIDATION_FAILED")
    assert_error(api.as_admin("POST", f"{PROMPTS}/not-an-id/approve", {}), 422, "VALIDATION_FAILED")
    assert_error(api.call("GET", PROMPTS, None), 401, "UNAUTHENTICATED")
    assert_error(api.call("POST", PROMPTS, None, {"task": "extract", "text": TEXT}), 401, "UNAUTHENTICATED")
