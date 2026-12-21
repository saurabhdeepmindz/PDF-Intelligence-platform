"""
@file    test_content_ocr_review_api.py
@module  EPIC-OCR-01 OCR processing and the engines and storage settings
@description Contract tests of low-confidence flagging on the recognition route (US-OCR01-009): pages and words read with less confidence than the threshold are flagged with page, place, score and reason and offered for review; the threshold is a tenant setting (ocr_flag_below) that a request can override (flag_below); changing the threshold does not read the document again. Correcting a flagged word has no route yet; it is tested with the service.
@story   US-OCR01-009
@ac      AC-OCR-30, AC-OCR-31, AC-OCR-32, AC-OCR-33, AC-SEC-OCR-01, AC-SEC-OCR-02, AC-SEC-OCR-03, AC-SEC-OCR-04
@subtask ST-OCR01-009-BE-01
"""
from test_content_ocr_api import ocr_of, scan_pdf
from test_documents_merge_split_api import make
from test_processing_profiles_api import CURRENT
from test_tenants_api import assert_error

POOR = ("poor", "COLD DOWN", {"specks": 60})


def read(api, t, d, query):
    r = api.as_tenant(t, "GET", ocr_of(d) + query)
    assert r.status_code == 200, r.text
    return r.json()["data"]


def test_TC_OCR01_009_C01_words_below_the_threshold_are_flagged_with_page_place_score_and_reason(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=scan_pdf(POOR, "LOW"))
    data = read(api, t, d, "?cleanup=none&flag_below=100")
    review = data["review"]
    assert review["threshold"] == 100 and review["flag_count"] == len(review["flags"]) > 0 and review["open_count"] == review["flag_count"] and review["truncated"] is False
    for f in review["flags"]:
        assert f["page"] == 1 and f["status"] == "open" and 0 <= f["score"] < 1 and "below the threshold" in f["reason"]
        assert f["region"]["width"] > 0 and f["region"]["height"] > 0
    assert any(f["word"] is not None for f in review["flags"]) and review["corrections"] == []
    assert all(w["corrected"] is False and w["original_text"] is None for p in data["pages"] for w in p["words"])


def test_TC_OCR01_009_C02_a_clean_reading_has_no_flags_at_the_default_threshold(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=scan_pdf("COLD DOWN"))
    review = read(api, t, d, "")["review"]
    assert review["threshold"] == 85 and review["flags"] == [] and review["flag_count"] == 0


def test_TC_OCR01_009_C03_the_tenant_setting_decides_and_a_request_can_override_it(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=scan_pdf(POOR))
    assert api.as_tenant(t, "PATCH", CURRENT, {"ocr_flag_below": 100}).status_code == 200
    assert api.as_tenant(t, "GET", CURRENT).json()["data"]["settings"]["ocr"]["flag_below"] == 100
    assert read(api, t, d, "?cleanup=none")["review"]["threshold"] == 100
    assert read(api, t, d, "?cleanup=none")["review"]["flag_count"] > 0
    over = read(api, t, d, "?cleanup=none&flag_below=5")["review"]
    assert over["threshold"] == 5 and over["flag_count"] == 0


def test_TC_OCR01_009_C04_changing_the_threshold_does_not_read_the_document_again_and_wrong_values_are_refused(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=scan_pdf(POOR))
    first = read(api, t, d, "?cleanup=none&flag_below=100")
    second = read(api, t, d, "?cleanup=none&flag_below=40")
    assert first["recognised_at"] == second["recognised_at"]
    for q in ("?flag_below=101", "?flag_below=abc", "?flag_below=-1"):
        assert assert_error(api.as_tenant(t, "GET", ocr_of(d) + q), 422, "VALIDATION_FAILED")["fields"][0]["name"] == "flag_below"
    for bad in (101, -1, "x", 1.5):
        assert_error(api.as_tenant(t, "PATCH", CURRENT, {"ocr_flag_below": bad}), 422, "VALIDATION_FAILED")
