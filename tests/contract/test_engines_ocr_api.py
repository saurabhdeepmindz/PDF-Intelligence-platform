"""
@file    test_engines_ocr_api.py
@module  EPIC-OCR-01 OCR processing and the engines and storage settings
@description Contract tests of the pluggable text-recognition engines (US-OCR01-008): API-ENG-01 lists the engines, API-ENG-02 switches one on or configures it, API-ENG-03 tests it. Only the platform administrator may use them; a key is never shown. A tenant (or a request) chooses the engine; a cloud engine is used only when the tenant allowed it; each page records the engine that read it.
@story   US-OCR01-008
@ac      AC-OCR-28, AC-OCR-29, AC-SEC-PADM-22-01, AC-SEC-PADM-22-02, AC-SEC-PADM-22-03, AC-SEC-PADM-22-04, AC-SEC-PADM-22-06
@subtask ST-OCR01-008-BE-01
"""
import pytest

from test_content_ocr_api import ocr_of, scan_pdf
from test_documents_merge_split_api import make
from test_processing_profiles_api import CURRENT
from test_tenants_api import assert_error

BASE = "/api/v1/engines"


def engines(api):
    return {r["code"]: r for r in api.as_admin("GET", BASE + "?limit=100").json()["data"]}


@pytest.fixture
def cloud_restored(api):
    yield
    cloud = engines(api)["cloud-engine"]["engine_id"]
    api.as_admin("PATCH", f"{BASE}/{cloud}", {"enabled": False, "name": "Cloud engine (not connected)"})


def test_TC_OCR01_008_C01_the_engines_are_listed_with_the_stand_in_as_default_and_no_key(api):
    r = api.as_admin("GET", BASE)
    assert r.status_code == 200, r.text
    rows = {x["code"]: x for x in r.json()["data"]}
    assert set(rows) >= {"stand-in-bitmap-1", "open-source-engine", "cloud-engine"}
    assert rows["stand-in-bitmap-1"]["default"] is True and rows["stand-in-bitmap-1"]["kind"] == "offline" and rows["stand-in-bitmap-1"]["enabled"] is True
    assert [c for c, x in rows.items() if x["default"]] == ["stand-in-bitmap-1"]
    assert rows["cloud-engine"]["kind"] == "cloud" and rows["cloud-engine"]["connector_built"] is False and rows["stand-in-bitmap-1"]["connector_built"] is True
    assert all({"engine_id", "name", "settings", "has_secret", "enabled", "last_test"} <= set(x) for x in rows.values())
    assert "secret_sealed" not in r.text and "secretSealed" not in r.text


def test_TC_OCR01_008_C02_the_list_is_read_in_pages_with_a_checked_cursor(api):
    first = api.as_admin("GET", BASE + "?limit=2").json()
    second = api.as_admin("GET", BASE + f"?limit=2&cursor={first['meta']['next_cursor']}").json()
    assert len(first["data"]) == 2 and second["data"] and not {x["engine_id"] for x in first["data"]} & {x["engine_id"] for x in second["data"]}
    for q, name in (("?limit=101", "limit"), ("?cursor=garbage", "cursor"), ("?extra=1", "extra")):
        assert assert_error(api.as_admin("GET", BASE + q), 422, "VALIDATION_FAILED")["fields"][0]["name"] == name


def test_TC_OCR01_008_C03_an_engine_is_tested_by_reading_a_sample_and_an_unbuilt_connector_is_said_plainly(api):
    stand = engines(api)["stand-in-bitmap-1"]["engine_id"]
    t = api.as_admin("POST", f"{BASE}/{stand}/test")
    assert t.status_code == 200, t.text
    assert t.json()["data"]["ok"] is True and t.json()["data"]["took_ms"] >= 0 and "sample page" in t.json()["data"]["message"]
    assert engines(api)["stand-in-bitmap-1"]["last_test"]["ok"] is True
    cloud = engines(api)["cloud-engine"]["engine_id"]
    u = api.as_admin("POST", f"{BASE}/{cloud}/test").json()["data"]
    assert u["ok"] is False and "not built" in u["message"]


def test_TC_OCR01_008_C04_a_cloud_engine_takes_a_sealed_key_and_the_default_engine_is_protected(api, cloud_restored):
    cloud = engines(api)["cloud-engine"]["engine_id"]
    r = api.as_admin("PATCH", f"{BASE}/{cloud}", {"name": "Cloud engine A", "enabled": True, "secret": "a-long-enough-key", "settings": {"endpoint": "https://ocr.example.com/v1"}})
    assert r.status_code == 200, r.text
    got = r.json()["data"]
    assert got["has_secret"] is True and got["enabled"] is True and got["name"] == "Cloud engine A" and got["settings"] == {"endpoint": "https://ocr.example.com/v1"} and "a-long-enough-key" not in r.text
    stand = engines(api)["stand-in-bitmap-1"]["engine_id"]
    assert_error(api.as_admin("PATCH", f"{BASE}/{stand}", {"enabled": False}), 422, "ENGINE_DEFAULT")
    assert_error(api.as_admin("PATCH", f"{BASE}/{stand}", {"default": False}), 422, "VALIDATION_FAILED")
    assert_error(api.as_admin("PATCH", f"{BASE}/{cloud}", {"default": True}), 422, "ENGINE_NOT_READY")
    assert_error(api.as_admin("PATCH", f"{BASE}/{stand}", {"secret": "a-long-enough-key"}), 422, "VALIDATION_FAILED")
    assert_error(api.as_admin("PATCH", f"{BASE}/{cloud}", {"settings": {"endpoint": "http://plain.example.com"}}), 422, "VALIDATION_FAILED")
    assert_error(api.as_admin("PATCH", f"{BASE}/{cloud}", {"name": "Built-in stand-in engine"}), 422, "ENGINE_NAME_TAKEN")
    assert_error(api.as_admin("PATCH", f"{BASE}/{cloud}", {}), 422, "VALIDATION_FAILED")


def test_TC_OCR01_008_C05_only_the_platform_administrator_may_use_the_routes_and_an_unknown_engine_is_not_found(api):
    t = api.make_tenant()["id"]
    stand = engines(api)["stand-in-bitmap-1"]["engine_id"]
    assert_error(api.as_tenant(t, "GET", BASE), 403, "PERMISSION_DENIED")
    assert_error(api.as_tenant(t, "PATCH", f"{BASE}/{stand}", {"enabled": True}), 403, "PERMISSION_DENIED")
    assert_error(api.as_tenant(t, "POST", f"{BASE}/{stand}/test"), 403, "PERMISSION_DENIED")
    unknown = "00000000-0000-4000-8000-0000000000ff"
    assert_error(api.as_admin("PATCH", f"{BASE}/{unknown}", {"enabled": True}), 404, "NOT_FOUND")
    assert_error(api.as_admin("POST", f"{BASE}/{unknown}/test"), 404, "NOT_FOUND")
    assert_error(api.as_admin("PATCH", f"{BASE}/not-an-id", {"enabled": True}), 422, "VALIDATION_FAILED")
    rows = api.as_admin("GET", "/api/v1/audit/events?limit=100").json()["data"]
    assert any(x["action"] == "ocr_engine.refused" for x in rows)


def test_TC_OCR01_008_C06_a_tenant_chooses_its_engine_and_a_cloud_engine_needs_the_tenants_permission(api, cloud_restored):
    t = api.make_tenant()["id"]
    d = make(api, t, content=scan_pdf("HELLO"))
    assert api.as_tenant(t, "GET", CURRENT).json()["data"]["settings"]["ocr"] == {"languages": "en", "engine": "default", "allow_cloud": False, "flag_below": 85}
    cloud = engines(api)["cloud-engine"]["engine_id"]
    api.as_admin("PATCH", f"{BASE}/{cloud}", {"enabled": True})
    assert api.as_tenant(t, "PATCH", CURRENT, {"ocr_engine": "cloud-engine"}).status_code == 200
    err = assert_error(api.as_tenant(t, "GET", ocr_of(d)), 422, "VALIDATION_FAILED")["fields"][0]
    assert err["name"] == "engine" and "has not allowed that" in err["message"] and err["message"].endswith("available: stand-in-bitmap-1")
    ok = api.as_tenant(t, "GET", ocr_of(d) + "?engine=stand-in-bitmap-1")
    assert ok.status_code == 200 and ok.json()["data"]["engine"] == "stand-in-bitmap-1"
    assert api.as_tenant(t, "PATCH", CURRENT, {"ocr_allow_cloud": True}).status_code == 200
    assert "not connected yet" in assert_error(api.as_tenant(t, "GET", ocr_of(d)), 422, "VALIDATION_FAILED")["fields"][0]["message"]
    for bad in ({"ocr_engine": "X Y"}, {"ocr_allow_cloud": "yes"}):
        assert_error(api.as_tenant(t, "PATCH", CURRENT, bad), 422, "VALIDATION_FAILED")


def test_TC_OCR01_008_C07_the_result_and_every_page_record_the_engine_that_read_them(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=scan_pdf("HELLO", None, "DOWN"))
    data = api.as_tenant(t, "GET", ocr_of(d) + "?engine=default").json()["data"]
    assert data["engine"] == "stand-in-bitmap-1"
    assert [p["engine"] for p in data["pages"]] == ["stand-in-bitmap-1"] * 3
    err = assert_error(api.as_tenant(t, "GET", ocr_of(d) + "?engine=nothing-here"), 422, "VALIDATION_FAILED")["fields"][0]
    assert err["name"] == "engine" and "is not an engine of the platform" in err["message"]
    assert assert_error(api.as_tenant(t, "GET", ocr_of(d) + "?engine=BAD%20CODE"), 422, "VALIDATION_FAILED")["fields"][0]["name"] == "engine"
