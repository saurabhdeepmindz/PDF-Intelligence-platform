"""
@file    test_ai_cost_api.py
@module  EPIC-AIG-01 AI providers, routing, prompts, cost and quality
@description Contract tests of token and cost reading (API-AIG-11) against the running API in test mode.
             The platform administrator reads the figures; a tenant administrator may not. No route writes a call record
             (the AI gateway does), so figures are proved at the service and database level; here the shape, the checks and the access are proved.
@story   US-AIG01-009
@ac      AC-AIG-12, AC-SEC-PADM-12-01 to AC-SEC-PADM-12-04
"""
from test_tenants_api import assert_error

COST = "/api/v1/ai/cost"


def test_TC_AIG01_009_C01_the_platform_administrator_reads_totals_in_every_grouping(api):
    for by in ("tenant", "feature", "document"):
        r = api.as_admin("GET", f"{COST}?group_by={by}")
        assert r.status_code == 200, r.text
        d = r.json()["data"]
        assert d["group_by"] == by and d["currency"] == "INR" and isinstance(d["groups"], list) and "truncated" in d
        assert set(d["totals"]) == {"calls", "input_tokens", "output_tokens", "cost", "cached_calls", "unpriced_calls"}
        assert len(d["totals"]["cost"].split(".")[1]) == 6
    r = api.as_admin("GET", f"{COST}?group_by=call&limit=5&from=2026-01-01&to=2026-12-01")
    assert r.status_code == 200 and r.json()["data"]["calls"] == [] and r.json()["meta"]["next_cursor"] is None


def test_TC_AIG01_009_C02_the_default_grouping_is_by_tenant(api):
    assert api.as_admin("GET", COST).json()["data"]["group_by"] == "tenant"


def test_TC_AIG01_009_S01_sign_in_is_needed_and_a_tenant_administrator_is_refused(api):
    assert_error(api.call("GET", COST, None), 401, "UNAUTHENTICATED")
    t = api.make_tenant()["id"]
    assert_error(api.as_tenant(t, "GET", COST), 403, "PERMISSION_DENIED")


def test_TC_AIG01_009_S02_wrong_queries_are_refused_with_the_field_name(api):
    for q, field in (("group_by=week", "group_by"), ("from=2026-02-30", "from"), ("from=2026-12-10&to=2026-12-01", "to"), ("from=2024-01-01&to=2026-12-01", "to"),
                     ("limit=0", "limit"), ("tenant_id=nope", "tenant_id"), ("sort=cost", "sort"), ("feature=Bad Name", "feature")):
        r = api.as_admin("GET", f"{COST}?{q}")
        assert_error(r, 422, "VALIDATION_FAILED")
        assert field in [f["name"] for f in r.json()["error"]["fields"]], (q, r.text)


def test_TC_AIG01_009_S03_text_that_looks_like_a_query_is_refused_as_text(api):
    r = api.as_admin("GET", f"{COST}?feature=x'%20OR%201=1;--")
    assert_error(r, 422, "VALIDATION_FAILED")
