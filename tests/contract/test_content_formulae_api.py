"""
@file    test_content_formulae_api.py
@module  EPIC-EXT-01 Text and layout extraction from native PDFs
@description Contract tests of mathematical and special content (US-EXT01-009): the layout route (API-CNT-02) lists the formulae of a file with their page and place, keeps powers, indices and fractions
             in a structured form, and marks a formula it cannot read with confidence for review instead of guessing.
@story   US-EXT01-009
@ac      AC-EXT-33, AC-EXT-34, AC-EXT-35, AC-EXT-36
@subtask ST-EXT01-009-BE-01
"""
import uuid

from test_content_layout_api import layout_of
from test_documents_merge_split_api import make


def math_pdf(items, rules=()):
    """One page; items are (x, y, size, text); rules are (x0, x1, y) bars."""
    body = "\n".join(f"{a} {y} m {b} {y} l S" for a, b, y in rules) + "\n" + "\n".join(f"BT /F1 {s} Tf {x} {y} Td ({t}) Tj ET" for x, y, s, t in items)
    objs = ["<< /Type /Catalog /Pages 2 0 R >>", "<< /Type /Pages /Count 1 /Kids [4 0 R] >>", "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>",
            "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R >> >> /Contents 5 0 R >>", f"<< /Length {len(body)} >>\nstream\n{body}\nendstream"]
    out = "%PDF-1.7\n" + "".join(f"{n + 1} 0 obj\n{o}\nendobj\n" for n, o in enumerate(objs)) + "trailer\n<< /Root 1 0 R >>\n%%EOF\n"
    return out.encode("latin1") + b"%" + uuid.uuid4().hex.encode()


def formulae_of(api, t, items, rules=()):
    d = make(api, t, content=math_pdf(items, rules))
    r = api.as_tenant(t, "GET", layout_of(d))
    assert r.status_code == 200, r.text
    return r.json()["data"]["formulae"]


def test_TC_EXT01_009_C01_a_power_keeps_its_structure_and_its_place(api):
    t = api.make_tenant()["id"]
    f = formulae_of(api, t, [(72, 700, 12, "x"), (79, 706, 8, "2"), (86, 700, 12, "+ y = 1")])
    assert len(f) == 1 and f[0]["page"] == 1 and f[0]["latex"].startswith("x^{2}") and "y = 1" in f[0]["latex"] and f[0]["structure"] == ["power"]
    assert f[0]["needs_review"] is False and f[0]["bbox"]["x"] == 72


def test_TC_EXT01_009_C02_a_fraction_with_a_bar_keeps_its_structure(api):
    t = api.make_tenant()["id"]
    f = formulae_of(api, t, [(100, 710, 12, "a + 1"), (100, 690, 12, "b"), (70, 700, 12, "y ="), (150, 700, 12, "+ 3")], rules=[(98, 135, 702)])
    assert len(f) == 1 and f[0]["structure"] == ["fraction"] and "\\frac{a + 1}{b}" in f[0]["latex"]


def test_TC_EXT01_009_C03_plain_text_has_no_formulae(api):
    t = api.make_tenant()["id"]
    assert formulae_of(api, t, [(72, 700, 12, "A sentence of ordinary words")]) == []
