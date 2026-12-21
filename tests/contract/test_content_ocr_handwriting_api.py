"""
@file    test_content_ocr_handwriting_api.py
@module  EPIC-OCR-01 OCR processing and the engines and storage settings
@description Contract tests of handwriting and signatures on the recognition route (US-OCR01-007): with handwriting=on, handwritten words come back marked as handwritten with their place and confidence, printed words stay marked as printed, and a signature is reported by place only (never by owner). The stand-in reads the project test typeface written with a lean; a real handwriting engine replaces it.
@story   US-OCR01-007
@ac      AC-OCR-24, AC-OCR-25, AC-OCR-26, AC-OCR-27, AC-SEC-OCR-01, AC-SEC-OCR-02, AC-SEC-OCR-03, AC-SEC-OCR-04
@subtask ST-OCR01-007-BE-01
"""
from test_content_ocr_api import ocr_of, scan_pdf
from test_documents_merge_split_api import make
from test_tenants_api import assert_error

NOTE = ("poor", "COLD DOWN", {"leaned": [("LOW", 200, 300, 0.25)], "scribbles": [(300, 600, 180, 50)]})
ON = "?handwriting=on&cleanup=none"


def read(api, t, d, query=ON):
    r = api.as_tenant(t, "GET", ocr_of(d) + query)
    assert r.status_code == 200, r.text
    return r.json()["data"]


def test_TC_OCR01_007_C01_handwritten_words_come_back_marked_with_place_and_confidence_and_print_stays_print(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=scan_pdf(NOTE))
    words = read(api, t, d)["pages"][0]["words"]
    assert [(w["text"], w["kind"]) for w in words] == [("COLD", "printed"), ("DOWN", "printed"), ("LOW", "handwritten")]
    hand = words[2]
    assert hand["confidence"] >= 0.85 and 190 < hand["bbox"]["x"] < 260 and 290 < hand["bbox"]["y"] < 330


def test_TC_OCR01_007_C02_a_signature_is_reported_by_place_only_and_never_by_owner(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=scan_pdf(NOTE))
    page = read(api, t, d)["pages"][0]
    assert page["signature_present"] is True and len(page["signatures"]) == 1
    sig = page["signatures"][0]
    assert list(sig.keys()) == ["bbox"] and 290 < sig["bbox"]["x"] < 320 and 590 < sig["bbox"]["y"] < 640 and sig["bbox"]["width"] > 150


def test_TC_OCR01_007_C03_without_handwriting_nothing_is_said_about_signatures_and_words_are_printed(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=scan_pdf(NOTE))
    page = read(api, t, d, "?cleanup=none")["pages"][0]
    assert page["signatures"] is None and page["signature_present"] is None
    assert all(w["kind"] == "printed" for w in page["words"])
    assert read(api, t, d, "?cleanup=none")["settings"]["handwriting"] == "off"


def test_TC_OCR01_007_C04_a_clean_printed_page_has_no_signature_and_no_handwriting(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=scan_pdf("COLD DOWN 042"))
    page = read(api, t, d)["pages"][0]
    assert page["signature_present"] is False and page["signatures"] == []
    assert [w["kind"] for w in page["words"]] == ["printed"] * 3


def test_TC_OCR01_007_C05_the_two_kinds_of_request_keep_their_own_result_and_a_wrong_value_is_refused(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=scan_pdf(NOTE))
    first = read(api, t, d)
    assert read(api, t, d)["recognised_at"] == first["recognised_at"]
    assert read(api, t, d, "?cleanup=none")["recognised_at"] != first["recognised_at"]
    err = assert_error(api.as_tenant(t, "GET", ocr_of(d) + "?handwriting=maybe"), 422, "VALIDATION_FAILED")
    assert err["fields"][0]["name"] == "handwriting"
    rows = api.as_tenant(t, "GET", "/api/v1/audit/events?limit=100").json()["data"]
    assert "COLD" not in str(rows) and "signature" not in str([r for r in rows if r["action"] == "document.ocr_recognised"]).lower()
