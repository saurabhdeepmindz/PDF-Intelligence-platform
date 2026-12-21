"""
@file    test_content_ocr_routing_api.py
@module  EPIC-OCR-01 OCR processing and the engines and storage settings
@description Contract tests of automatic routing on the text-recognition route (US-OCR01-003): pages that already have text keep it, pages that are only pictures are recognised, every page says where its
             text came from, and a caller can force recognition on named pages or switch routing off for one request.
@story   US-OCR01-003
@ac      AC-OCR-06, AC-OCR-07, AC-OCR-08, AC-OCR-09, AC-SEC-OCR-01, AC-SEC-OCR-02, AC-SEC-OCR-03, AC-SEC-OCR-04
@subtask ST-OCR01-003-BE-01
"""
from test_content_ocr_api import ocr_of, scan_pdf
from test_documents_merge_split_api import make
from test_tenants_api import assert_error

MIXED = lambda: scan_pdf("HELLO", ("typed", "Plain typed words"), "WORLD")  # noqa: E731


def test_TC_OCR01_003_C01_a_page_with_text_keeps_it_and_only_the_picture_pages_are_recognised(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=MIXED())
    data = api.as_tenant(t, "GET", ocr_of(d)).json()["data"]
    assert [p["status"] for p in data["pages"]] == ["recognised", "text_layer", "recognised"]
    assert [p["source"] for p in data["pages"]] == ["recognition", "file", "recognition"]
    assert data["pages"][1]["words"] == [] and data["routing"] == {"mode": "auto", "forced_pages": "none"}


def test_TC_OCR01_003_C02_a_caller_can_name_pages_for_recognition(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=MIXED())
    data = api.as_tenant(t, "GET", ocr_of(d) + "?pages=1-2").json()["data"]
    assert data["routing"]["forced_pages"] == "1,2"
    assert data["pages"][0]["status"] == "recognised" and data["pages"][1]["source"] == "file" and "no picture" in data["pages"][1]["reason"]
    assert all(p["settings"]["forced_pages"] == "1,2" for p in data["pages"])


def test_TC_OCR01_003_C03_routing_can_be_switched_off_for_one_request(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=MIXED())
    data = api.as_tenant(t, "GET", ocr_of(d) + "?routing=off&pages=3").json()["data"]
    assert [p["status"] for p in data["pages"]] == ["skipped", "skipped", "recognised"]
    assert data["routing"] == {"mode": "off", "forced_pages": "3"} and data["pages"][0]["reason"]
    assert [p["status"] for p in api.as_tenant(t, "GET", ocr_of(d)).json()["data"]["pages"]] == ["recognised", "text_layer", "recognised"]


def test_TC_OCR01_003_C04_a_page_outside_the_document_or_a_wrong_value_is_refused(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=MIXED())
    for q in ("?pages=9", "?pages=0", "?pages=3-1", "?pages=1;2", "?pages=a", "?routing=sometimes", "?routing=off&routing=nope"):
        assert_error(api.as_tenant(t, "GET", ocr_of(d) + q), 422, "VALIDATION_FAILED")
    rows = api.as_tenant(t, "GET", "/api/v1/audit/events?limit=100").json()["data"]
    assert not any(x["action"] == "document.ocr_recognised" for x in rows)
