"""
@file    test_private_models_api.py
@module  EPIC-AIG-01 AI providers, routing, prompts, cost and quality
@description Contract tests of the private models setting (US-AIG01-005). The rule has no route of its own: the tenant setting
             `ai_private_models_only` is changed with API-TEN-10 (own tenant) or API-TEN-04 (a tenant, by the platform administrator)
             and read back with API-TEN-09. The gate itself is proven in the Jest specs.
@story   US-AIG01-005
@ac      AC-AIG-04, AC-AIG-05
"""
from test_tenants_api import assert_error

CURRENT = "/api/v1/tenants/current"


def flag(resp):
    return resp.json()["data"]["settings"]["ai"]["private_models_only"]


def test_TC_AIG01_005_C01_a_tenant_is_open_to_all_providers_until_it_chooses_private_only(api):
    t = api.make_tenant()
    assert flag(api.as_tenant(t["id"], "GET", CURRENT)) is False
    r = api.as_tenant(t["id"], "PATCH", CURRENT, {"ai_private_models_only": True})
    assert r.status_code == 200 and flag(r) is True
    assert r.json()["data"]["settings"]["setting_sources"]["ai_private_models_only"] == "tenant"
    assert flag(api.as_tenant(t["id"], "GET", CURRENT)) is True


def test_TC_AIG01_005_C02_the_platform_administrator_may_set_it_and_a_reset_goes_back_to_open(api):
    t = api.make_tenant()
    assert flag(api.as_admin("PATCH", f"/api/v1/tenants/{t['id']}", {"ai_private_models_only": True})) is True
    r = api.as_tenant(t["id"], "PATCH", CURRENT, {"reset": ["ai_private_models_only"]})
    assert r.status_code == 200 and flag(r) is False


def test_TC_AIG01_005_S01_the_setting_belongs_to_one_tenant(api):
    a, b = api.make_tenant(), api.make_tenant()
    api.as_tenant(a["id"], "PATCH", CURRENT, {"ai_private_models_only": True})
    assert flag(api.as_tenant(b["id"], "GET", CURRENT)) is False


def test_TC_AIG01_005_S02_only_a_yes_or_no_is_accepted(api):
    t = api.make_tenant()
    for bad in ("yes", 1, None, ["true"]):
        err = assert_error(api.as_tenant(t["id"], "PATCH", CURRENT, {"ai_private_models_only": bad}), 422, "VALIDATION_FAILED")
        assert [f["name"] for f in err["fields"]] == ["ai_private_models_only"], bad
    assert flag(api.as_tenant(t["id"], "GET", CURRENT)) is False
