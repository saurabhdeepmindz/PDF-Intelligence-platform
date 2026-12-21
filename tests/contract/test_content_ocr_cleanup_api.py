"""
@file    test_content_ocr_cleanup_api.py
@module  EPIC-OCR-01 OCR processing and the engines and storage settings
@description Contract tests of the clean-up before reading on the text-recognition route (US-OCR01-004): a speckled, dim or upside-down scan is cleaned on a copy, each page says which steps changed it,
             the profile of the request switches steps on or off, and the file itself is never changed.
@story   US-OCR01-004
@ac      AC-OCR-10, AC-OCR-11, AC-OCR-12, AC-OCR-13, AC-OCR-14, AC-SEC-OCR-01, AC-SEC-OCR-02, AC-SEC-OCR-03, AC-SEC-OCR-04
@subtask ST-OCR01-004-BE-01
"""
from test_content_ocr_api import ocr_of, scan_pdf
from test_documents_merge_split_api import make
from test_tenants_api import assert_error

POOR = lambda: scan_pdf(("poor", "HELLO WORLD", {"specks": 60, "dim": True, "upside_down": True}), "COLD")  # noqa: E731


def test_TC_OCR01_004_C01_a_poor_scan_is_cleaned_and_each_page_says_which_steps_changed_it(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=POOR())
    data = api.as_tenant(t, "GET", ocr_of(d)).json()["data"]
    poor, clean = data["pages"]
    assert [w["text"] for w in poor["words"]] == ["HELLO", "WORLD"] and poor["cleanup"] == ["contrast", "despeckle", "orientation"]
    assert poor["words"][0]["bbox"]["y"] > 600   # upside down: the first word is at the bottom of the original picture
    assert clean["cleanup"] == [] and clean["words"][0]["text"] == "COLD"
    assert data["settings"]["cleanup"] == "contrast,binarise,despeckle,orientation,deskew"


def test_TC_OCR01_004_C02_the_profile_of_the_request_switches_steps_on_or_off(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=scan_pdf(("poor", "HELLO", {"specks": 60, "dim": True})))
    none = api.as_tenant(t, "GET", ocr_of(d) + "?cleanup=none").json()["data"]
    assert none["pages"][0]["cleanup"] == [] and none["settings"]["cleanup"] == "none"
    some = api.as_tenant(t, "GET", ocr_of(d) + "?cleanup=despeckle,contrast").json()["data"]
    assert some["pages"][0]["cleanup"] == ["contrast", "despeckle"] and some["pages"][0]["words"][0]["text"] == "HELLO"


def test_TC_OCR01_004_C03_the_file_itself_is_not_changed_by_cleaning(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=POOR())
    api.as_tenant(t, "GET", ocr_of(d))
    again = api.as_tenant(t, "GET", ocr_of(d) + "?cleanup=none").json()["data"]
    assert again["pages"][0]["cleanup"] == []   # the second reading starts from the original picture, not from the cleaned one
    assert api.as_tenant(t, "GET", f"/api/v1/documents/{d}").json()["data"]["version"] == 1


def test_TC_OCR01_004_C04_an_unknown_step_is_refused(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=POOR())
    for q in ("?cleanup=sharpen", "?cleanup=deskew,", "?cleanup=none,deskew", "?cleanup=" + "deskew," * 10):
        assert_error(api.as_tenant(t, "GET", ocr_of(d) + q), 422, "VALIDATION_FAILED")
