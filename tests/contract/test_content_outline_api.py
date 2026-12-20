"""
@file    test_content_outline_api.py
@module  EPIC-EXT-01 Text and layout extraction from native PDFs
@description Contract tests of the native outline (US-EXT01-005): the layout route (API-CNT-02) gives the bookmarks of a file with their title, level and page; a file with no bookmarks and no tags
             says so plainly, so that the next step knows to detect the structure instead.
@story   US-EXT01-005
@ac      AC-EXT-18, AC-EXT-19, AC-EXT-20, AC-EXT-21
@subtask ST-EXT01-005-BE-01
"""
from test_content_layout_api import layout_of
from test_content_text_api import text_pdf
from test_documents_merge_split_api import make


def test_TC_EXT01_005_C01_the_bookmarks_come_with_their_title_level_and_page(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=text_pdf([(72, 700, "One")], [(72, 700, "Two")], [(72, 700, "Three")], outline=[("Chapter 1", 1, 1), ("Section 1.1", 2, 2), ("Chapter 2", 1, 3)]))
    out = api.as_tenant(t, "GET", layout_of(d)).json()["data"]["outline"]
    assert out["source"] == "bookmarks" and out["tagged"] is False and out["message"] is None
    assert out["bookmarks"] == [{"title": "Chapter 1", "level": 1, "page": 1}, {"title": "Section 1.1", "level": 2, "page": 2}, {"title": "Chapter 2", "level": 1, "page": 3}]
    assert out["tagged_headings"] == []


def test_TC_EXT01_005_C02_a_file_without_bookmarks_or_tags_says_so(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=text_pdf([(72, 700, "Plain")]))
    out = api.as_tenant(t, "GET", layout_of(d)).json()["data"]["outline"]
    assert out["source"] == "none" and out["bookmarks"] == [] and out["tagged_headings"] == []
    assert "detect the structure" in out["message"]
