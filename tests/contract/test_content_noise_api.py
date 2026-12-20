"""
@file    test_content_noise_api.py
@module  EPIC-EXT-01 Text and layout extraction from native PDFs
@description Contract tests of the removal of noise (US-EXT01-004): the text route (API-CNT-01) takes running headers, footers and page numbers out of the body and lists them apart with their
             page and place; the caller can switch the removal off with remove_noise=false; the layout route keeps every block and tells headers and footers apart by type.
@story   US-EXT01-004
@ac      AC-EXT-14, AC-EXT-15, AC-EXT-16, AC-EXT-17
@subtask ST-EXT01-004-BE-01
"""
from test_content_layout_api import layout_of
from test_content_text_api import blocks, text_of, text_pdf
from test_documents_merge_split_api import make
from test_tenants_api import assert_error


def three_pages():
    return text_pdf(*[[(72, 800, "Annual Report", 9), (72, 600, "Body words of the text one."), (72, 580, "Body words of the text two."), (300, 20, f"Page {n}", 9)] for n in (1, 2, 3)])


def test_TC_EXT01_004_C01_headers_footers_and_page_numbers_leave_the_body_and_are_listed_apart(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=three_pages())
    r = api.as_tenant(t, "GET", text_of(d))
    assert r.status_code == 200, r.text
    data = r.json()["data"]
    assert data["noise_removal"] is True
    assert [blocks(r, i) for i in range(3)] == [["Body words of the text one.", "Body words of the text two."]] * 3
    assert len(data["removed"]) == 6
    two = [x for x in data["removed"] if x["page"] == 2]
    assert [(x["kind"], x["text"]) for x in two] == [("header", "Annual Report"), ("page_number", "Page 2")]
    assert set(two[0]["bbox"]) == {"x", "y", "width", "height"}


def test_TC_EXT01_004_C02_the_removal_can_be_switched_off_for_a_request(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=three_pages())
    r = api.as_tenant(t, "GET", text_of(d) + "?remove_noise=false")
    assert r.json()["data"]["noise_removal"] is False and r.json()["data"]["removed"] == []
    assert blocks(r) == ["Annual Report", "Body words of the text one.", "Body words of the text two.", "Page 1"]
    assert_error(api.as_tenant(t, "GET", text_of(d) + "?remove_noise=maybe"), 422, "VALIDATION_FAILED")


def test_TC_EXT01_004_C03_the_layout_keeps_every_block_and_names_the_header_and_the_footer(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=three_pages())
    page = api.as_tenant(t, "GET", layout_of(d)).json()["data"]["pages"][1]
    assert [b["type"] for b in page["blocks"]] == ["header", "paragraph", "paragraph", "footer"]
    assert_error(api.as_tenant(t, "GET", layout_of(d) + "?remove_noise=false"), 422, "VALIDATION_FAILED")
