"""
@file    test_ai_cache_setting_api.py
@module  EPIC-AIG-01 AI providers, routing, prompts, cost and quality
@description Contract tests of the reuse period of AI results (US-AIG01-010). The rules have no route of their own: the tenant setting
             `ai_cache_hours` is changed with API-TEN-10 (own tenant) or API-TEN-04 (a tenant, by the platform administrator) and read back
             with API-TEN-09. The reuse itself (same tenant only, ends at the period, not after a prompt or model change) is proven in the Jest specs.
@story   US-AIG01-010
@ac      AC-AIG-14, AC-AIG-15, AC-AIG-16
"""
from test_tenants_api import assert_error

CURRENT = "/api/v1/tenants/current"


def hours(resp):
    return resp.json()["data"]["settings"]["ai"]["cache_hours"]


def test_TC_AIG01_010_C01_a_tenant_reuses_results_for_24_hours_until_it_chooses_a_period(api):
    t = api.make_tenant()["id"]
    assert hours(api.as_tenant(t, "GET", CURRENT)) == 24
    r = api.as_tenant(t, "PATCH", CURRENT, {"ai_cache_hours": 6})
    assert r.status_code == 200 and hours(r) == 6
    assert r.json()["data"]["settings"]["setting_sources"]["ai_cache_hours"] == "tenant"
    assert hours(api.as_tenant(t, "PATCH", CURRENT, {"ai_cache_hours": 0})) == 0


def test_TC_AIG01_010_C02_the_platform_administrator_may_set_it_and_a_reset_goes_back_to_the_default(api):
    t = api.make_tenant()["id"]
    assert hours(api.as_admin("PATCH", f"/api/v1/tenants/{t}", {"ai_cache_hours": 48})) == 48
    assert hours(api.as_tenant(t, "PATCH", CURRENT, {"reset": ["ai_cache_hours"]})) == 24


def test_TC_AIG01_010_S01_the_period_belongs_to_one_tenant(api):
    a, b = api.make_tenant()["id"], api.make_tenant()["id"]
    api.as_tenant(a, "PATCH", CURRENT, {"ai_cache_hours": 1})
    assert hours(api.as_tenant(b, "GET", CURRENT)) == 24


def test_TC_AIG01_010_S02_only_a_whole_number_of_hours_from_0_to_720_is_accepted(api):
    t = api.make_tenant()["id"]
    for bad in (-1, 721, 1.5, "5", None):
        err = assert_error(api.as_tenant(t, "PATCH", CURRENT, {"ai_cache_hours": bad}), 422, "VALIDATION_FAILED")
        assert [f["name"] for f in err["fields"]] == ["ai_cache_hours"], bad
