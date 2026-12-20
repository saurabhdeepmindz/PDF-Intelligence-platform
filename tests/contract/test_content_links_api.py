"""
@file    test_content_links_api.py
@module  EPIC-EXT-01 Text and layout extraction from native PDFs
@description Contract tests of the links and references (US-EXT01-006): the layout route (API-CNT-02) lists the external addresses of a file with their scheme, never opens them, lists the links to a page
             of the same file, and joins footnote anchors to their notes.
@story   US-EXT01-006
@ac      AC-EXT-22, AC-EXT-23, AC-EXT-24, AC-EXT-25
@subtask ST-EXT01-006-BE-01
"""
from test_content_layout_api import layout_of
from test_content_text_api import text_pdf
from test_documents_merge_split_api import make


def links_of(api, t, *pages, links=()):
    d = make(api, t, content=text_pdf(*pages, links=links))
    r = api.as_tenant(t, "GET", layout_of(d))
    assert r.status_code == 200, r.text
    return r.json()["data"]["links"]


def test_TC_EXT01_006_C01_an_external_address_is_listed_with_its_scheme_and_text(api):
    t = api.make_tenant()["id"]
    out = links_of(api, t, [(72, 700, "Visit our site")], links=[(1, (72, 696, 150, 710), "https://example.org/a", None)])
    assert len(out) == 1
    assert out[0]["kind"] == "external" and out[0]["target"] == "https://example.org/a" and out[0]["scheme"] == "https"
    assert out[0]["text"] == "Visit our site" and out[0]["page"] == 1 and out[0]["target_page"] is None


def test_TC_EXT01_006_C02_an_unsafe_scheme_is_named_so_that_it_can_be_refused(api):
    t = api.make_tenant()["id"]
    out = links_of(api, t, [(72, 700, "Click")], links=[(1, (72, 696, 120, 710), "javascript:alert(1)", None)])
    assert out[0]["scheme"] == "javascript"


def test_TC_EXT01_006_C03_a_link_to_another_page_names_the_page(api):
    t = api.make_tenant()["id"]
    out = links_of(api, t, [(72, 700, "See page two")], [(72, 700, "Two")], links=[(1, (72, 696, 150, 710), None, 2)])
    assert out[0]["kind"] == "internal" and out[0]["target_page"] == 2 and out[0]["scheme"] is None


def test_TC_EXT01_006_C04_a_footnote_anchor_is_joined_to_its_note(api):
    t = api.make_tenant()["id"]
    out = links_of(api, t, [(72, 700, "A sentence with a note", 11), (193, 704, "1", 7), (72, 680, "Another ordinary line of words", 11), (72, 120, "1 The note text", 8)])
    notes = [x for x in out if x["kind"] == "footnote"]
    assert len(notes) == 1 and notes[0]["text"] == "1" and notes[0]["target"] == "The note text" and notes[0]["target_page"] == 1


def test_TC_EXT01_006_C05_a_file_without_links_gives_an_empty_list(api):
    t = api.make_tenant()["id"]
    assert links_of(api, t, [(72, 700, "Plain")]) == []
