"""
@file    test_content_ocr_languages_api.py
@module  EPIC-OCR-01 OCR processing and the engines and storage settings
@description Contract tests of the languages of text recognition (US-OCR01-005): the tenant chooses the languages of its documents (setting ocr_languages), a request can name its own, a language with no
             active pack is refused with the list of the languages that are available, and each recognised word names its language when the script says it. The stand-in engine has the English pack only.
@story   US-OCR01-005
@ac      AC-OCR-15, AC-OCR-16, AC-OCR-17, AC-OCR-18, AC-SEC-OCR-01, AC-SEC-OCR-02, AC-SEC-OCR-03, AC-SEC-OCR-04
@subtask ST-OCR01-005-BE-01
"""
from test_content_ocr_api import ocr_of, scan_pdf
from test_documents_merge_split_api import make
from test_processing_profiles_api import CURRENT
from test_tenants_api import assert_error


def test_TC_OCR01_005_C01_a_word_names_its_language_and_the_page_lists_the_languages_found(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=scan_pdf("HELLO WORLD"))
    data = api.as_tenant(t, "GET", ocr_of(d)).json()["data"]
    assert data["settings"]["languages"] == "en"
    page = data["pages"][0]
    assert [w["language"] for w in page["words"]] == ["en", "en"] and page["languages"] == ["en"]


def test_TC_OCR01_005_C02_the_tenant_setting_defaults_to_english_and_can_be_changed(api):
    t = api.make_tenant()["id"]
    assert api.as_tenant(t, "GET", CURRENT).json()["data"]["settings"]["ocr"] == {"languages": "en", "engine": "default", "allow_cloud": False, "flag_below": 85}
    r = api.as_tenant(t, "PATCH", CURRENT, {"ocr_languages": "en,hi"})
    assert r.status_code == 200 and r.json()["data"]["settings"]["ocr"] == {"languages": "en,hi", "engine": "default", "allow_cloud": False, "flag_below": 85}
    for bad in ("EN", "english", "en,", "en;hi", "x"):
        assert_error(api.as_tenant(t, "PATCH", CURRENT, {"ocr_languages": bad}), 422, "VALIDATION_FAILED")


def test_TC_OCR01_005_C03_a_language_with_no_active_pack_is_refused_with_the_list_of_available_languages(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=scan_pdf("HELLO"))
    err = assert_error(api.as_tenant(t, "GET", ocr_of(d) + "?languages=hi"), 422, "VALIDATION_FAILED")
    assert err["fields"][0]["name"] == "languages" and "Hindi" in err["fields"][0]["message"] and err["fields"][0]["message"].endswith("available: en")
    err = assert_error(api.as_tenant(t, "GET", ocr_of(d) + "?languages=xx"), 422, "VALIDATION_FAILED")
    assert "not a language the platform knows" in err["fields"][0]["message"]


def test_TC_OCR01_005_C04_a_tenant_setting_with_no_active_pack_is_refused_and_a_request_can_override_it(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=scan_pdf("HELLO"))
    assert api.as_tenant(t, "PATCH", CURRENT, {"ocr_languages": "ta"}).status_code == 200
    err = assert_error(api.as_tenant(t, "GET", ocr_of(d)), 422, "VALIDATION_FAILED")
    assert "tenant setting" in err["fields"][0]["message"] and err["fields"][0]["message"].endswith("available: en")
    ok = api.as_tenant(t, "GET", ocr_of(d) + "?languages=en").json()["data"]
    assert ok["settings"]["languages"] == "en" and ok["pages"][0]["words"][0]["language"] == "en"
    rows = api.as_tenant(t, "GET", "/api/v1/audit/events?limit=100").json()["data"]
    assert sum(1 for x in rows if x["action"] == "document.refused") == 1
