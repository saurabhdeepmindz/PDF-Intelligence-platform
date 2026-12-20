"""
@file    test_content_languages_api.py
@module  EPIC-EXT-01 Text and layout extraction from native PDFs
@description Contract tests of multi-language and right-to-left text (US-EXT01-008): a file whose fonts write glyph codes (Indic, CJK, Arabic) is read through the table of its fonts; each block names its
             script, its language when the script alone says it, and its direction; right-to-left text comes in reading order; a mixed line is split block by block.
@story   US-EXT01-008
@ac      AC-EXT-29, AC-EXT-30, AC-EXT-31, AC-EXT-32
@subtask ST-EXT01-008-BE-01
"""
import uuid

from test_content_layout_api import layout_of
from test_content_text_api import text_of
from test_documents_merge_split_api import make


def glyph_pdf(items):
    """One page; items are (x, y, text, glyph_font). The glyph font writes two-byte codes and carries a ToUnicode table."""
    chars = sorted({c for it in items if it[3] for c in it[2]})
    code = {c: i + 1 for i, c in enumerate(chars)}
    body = "\n".join(
        f"BT /{'F2' if g else 'F1'} 12 Tf {x} {y} Td " + ("<" + "".join(f"{code[c]:04x}" for c in t) + ">" if g else f"({t})") + " Tj ET"
        for x, y, t, g in items)
    cmap = "/CIDInit /ProcSet findresource begin 12 dict begin begincmap 1 begincodespacerange <0000> <FFFF> endcodespacerange {} beginbfchar {} endbfchar endcmap end end".format(
        len(chars), " ".join(f"<{code[c]:04x}> <{c.encode('utf-16-be').hex()}>" for c in chars))
    objs = ["<< /Type /Catalog /Pages 2 0 R >>", "<< /Type /Pages /Count 1 /Kids [4 0 R] >>", "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>",
            "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 6 0 R >> >> /Contents 5 0 R >>",
            f"<< /Length {len(body)} >>\nstream\n{body}\nendstream",
            "<< /Type /Font /Subtype /Type0 /BaseFont /Noto /Encoding /Identity-H /DescendantFonts [] /ToUnicode 7 0 R >>",
            f"<< /Length {len(cmap)} >>\nstream\n{cmap}\nendstream"]
    out = "%PDF-1.7\n" + "".join(f"{n + 1} 0 obj\n{o}\nendobj\n" for n, o in enumerate(objs)) + "trailer\n<< /Root 1 0 R >>\n%%EOF\n"
    return out.encode("latin1") + b"%" + uuid.uuid4().hex.encode()


def blocks_of(api, t, items, route=layout_of):
    d = make(api, t, content=glyph_pdf(items))
    r = api.as_tenant(t, "GET", route(d))
    assert r.status_code == 200, r.text
    return r.json()["data"]["pages"][0]


def test_TC_EXT01_008_C01_indic_cjk_and_latin_text_name_their_script_and_language(api):
    t = api.make_tenant()["id"]
    page = blocks_of(api, t, [(72, 700, "नमस्ते", True), (72, 660, "வணக்கம்", True), (72, 620, "你好世界", True), (72, 580, "Plain line", False)])
    assert page["unreadable"] is None
    got = [(b["text"], b["script"], b["language"], b["direction"]) for b in page["blocks"]]
    assert ("नमस्ते", "devanagari", None, "ltr") in got and ("வணக்கம்", "tamil", "ta", "ltr") in got
    assert ("你好世界", "han", None, "ltr") in got and ("Plain line", "latin", None, "ltr") in got


def test_TC_EXT01_008_C02_right_to_left_text_comes_in_reading_order(api):
    t = api.make_tenant()["id"]
    page = blocks_of(api, t, [(300, 700, "مرحبا", True), (255, 700, "بالعالم", True)])
    assert [(b["text"], b["direction"], b["script"]) for b in page["blocks"]] == [("مرحبا بالعالم", "rtl", "arabic")]


def test_TC_EXT01_008_C03_a_mixed_line_is_split_block_by_block(api):
    t = api.make_tenant()["id"]
    page = blocks_of(api, t, [(72, 700, "Name", False), (300, 700, "नाम", True)])
    assert [(b["text"], b["script"]) for b in page["blocks"]] == [("Name", "latin"), ("नाम", "devanagari")]


def test_TC_EXT01_008_C04_the_text_route_gives_the_same_names(api):
    t = api.make_tenant()["id"]
    page = blocks_of(api, t, [(72, 700, "வணக்கம்", True)], route=text_of)
    assert page["blocks"][0]["script"] == "tamil" and page["blocks"][0]["language"] == "ta"
