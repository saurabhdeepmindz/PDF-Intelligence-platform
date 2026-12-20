"""
@file    test_content_properties_api.py
@module  EPIC-EXT-01 Text and layout extraction from native PDFs
@description Contract tests of the metadata extraction (US-EXT01-007): the layout route (API-CNT-02) gives the properties the file says about itself, shows 'not available' for what it does not carry,
             and keeps them apart from the custom metadata given at upload.
@story   US-EXT01-007
@ac      AC-EXT-26, AC-EXT-27, AC-EXT-28
@subtask ST-EXT01-007-BE-01
"""
from test_content_layout_api import layout_of
from test_content_text_api import text_pdf
from test_documents_merge_split_api import make


def props_of(api, t, **kw):
    d = make(api, t, content=text_pdf([(72, 700, "Hello")], **kw))
    r = api.as_tenant(t, "GET", layout_of(d))
    assert r.status_code == 200, r.text
    return r.json()["data"]


def test_TC_EXT01_007_C01_the_properties_of_the_file_are_given(api):
    t = api.make_tenant()["id"]
    p = props_of(api, t, lang="en-IN", info={"Title": "Annual report", "Author": "A. Writer", "Producer": "Maker", "CreationDate": "D:20261201093000Z"})["properties"]
    assert p["author"] == "A. Writer" and p["title"] == "Annual report" and p["producer"] == "Maker"
    assert p["created"] == "2026-12-01T09:30:00Z" and p["language"] == "en-IN" and p["pdf_version"] == "1.7"
    assert p["page_size"] == {"width": 595, "height": 842, "unit": "pt"}


def test_TC_EXT01_007_C02_what_the_file_does_not_carry_reads_not_available(api):
    t = api.make_tenant()["id"]
    p = props_of(api, t)["properties"]
    assert p["author"] == "not available" and p["created"] == "not available" and p["language"] == "not available"


def test_TC_EXT01_007_C03_the_properties_are_apart_from_the_custom_metadata(api):
    t = api.make_tenant()["id"]
    data = props_of(api, t, info={"Author": "A. Writer"})
    assert "properties" in data and "metadata" not in data
