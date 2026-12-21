"""
@file    test_content_ocr_api.py
@module  EPIC-OCR-01 OCR processing and the engines and storage settings
@description Contract tests of the text-recognition route (US-OCR01-002): API-CNT-08 gives the words of the scanned pages of a document with their place on the page and a confidence, says for every
             page how it was handled and by which engine, reports a page that cannot be read with a reason without stopping the others, and keeps the result per version. The scanned pages are drawn
             in the project's own test typeface (a small part of it is repeated here), which is all the stand-in engine reads.
@story   US-OCR01-002
@ac      AC-OCR-01, AC-OCR-02, AC-OCR-03, AC-OCR-04, AC-OCR-05, AC-SEC-OCR-01, AC-SEC-OCR-02, AC-SEC-OCR-03, AC-SEC-OCR-04
@subtask ST-OCR01-002-BE-01
"""
import math
import zlib

from test_documents_merge_split_api import make
from test_documents_upload_api import DOCS
from test_documents_versions_api import add
from test_tenants_api import UNKNOWN_ID, assert_error

GLYPHS = {
    "H": ['10001', '10001', '10001', '11111', '10001', '10001', '10001'],
    "E": ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
    "L": ['10000', '10000', '10000', '10000', '10000', '10000', '11111'],
    "O": ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
    "W": ['10001', '10001', '10001', '10101', '10101', '10101', '01010'],
    "R": ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
    "D": ['11110', '10001', '10001', '10001', '10001', '10001', '11110'],
    "I": ['01110', '00100', '00100', '00100', '00100', '00100', '01110'],
    "N": ['10001', '10001', '11001', '10101', '10011', '10001', '10001'],
    "V": ['10001', '10001', '10001', '10001', '10001', '01010', '00100'],
    "C": ['01110', '10001', '10000', '10000', '10000', '10001', '01110'],
    "0": ['01110', '10001', '10011', '10101', '11001', '10001', '01110'],
    "4": ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
    "2": ['01110', '10001', '00001', '00010', '00100', '01000', '11111'],
}


def picture(text, x=30, y=40, scale=3, w=600, h=800, specks=0, dim=False, upside_down=False, leaned=(), scribbles=()):
    """Grey levels of one line of text in the test typeface (0 black, 255 white); optionally speckled, dim or turned half way.
    `leaned` is a list of (text, x, y, lean) lines written slanted like handwriting; `scribbles` a list of (x, y, width, height) zigzags like a signature."""
    px = bytearray(b"\xff" * (w * h))
    shift = lambda lean, row: math.floor(lean * (row - h / 2) + 0.5)
    for word, wx, wy, lean in leaned:
        for k, ch in enumerate(word):
            for r, grow in enumerate(GLYPHS[ch]):
                for c, cell in enumerate(grow):
                    if cell == "1":
                        for j in range(scale):
                            row = wy + r * scale + j
                            dx = shift(lean, row) - shift(lean, wy + 7 * scale - 1)
                            for i in range(scale):
                                px[row * w + wx + (k * 6 + c) * scale + i - dx] = 0
    for bx, by, bw, bh in scribbles:
        for i in range(41):
            x0, y0 = bx + round(bw * i / 40), by + (bh - 3 if i % 2 else 0)
            x1, y1 = bx + round(bw * (i + 1) / 40), by + (bh - 3 if (i + 1) % 2 else 0)
            for t in range(21):
                sx, sy = round(x0 + (x1 - x0) * t / 20), round(y0 + (y1 - y0) * t / 20)
                for j in range(3):
                    for k in range(3):
                        px[(sy + j) * w + sx + k] = 0
    for k, ch in enumerate(text):
        if ch == " ":
            continue
        for r, row in enumerate(GLYPHS[ch]):
            for c, cell in enumerate(row):
                if cell == "1":
                    for j in range(scale):
                        for i in range(scale):
                            px[(y + r * scale + j) * w + x + (k * 6 + c) * scale + i] = 0
    seed = 12345
    for _ in range(specks):
        seed = (seed * 1103515245 + 12345) & 0x7FFFFFFF
        px[seed % len(px)] = 0
    if dim:
        px = bytearray(70 if v < 128 else 190 for v in px)
    return bytes(px[::-1]) if upside_down else bytes(px)


def scan_pdf(*pages):
    """A PDF of picture pages; a page is a line of text, None for an empty page, b"jpeg" for a picture the stand-in cannot open, ("typed", words) for a page of real text, or ("poor", text, {specks, dim, upside_down}) for a damaged scan."""
    objs = ["<< /Type /Catalog /Pages 2 0 R >>", f"<< /Type /Pages /Count {len(pages)} /Kids [{' '.join(f'{3 + 3 * i} 0 R' for i in range(len(pages)))}] >>"]
    streams = {}
    for i, p in enumerate(pages):
        n = 3 + 3 * i
        typed = isinstance(p, tuple) and p[0] == "typed"
        pic = p is not None and not typed
        font = "/Font << /F1 << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> >>" if typed else ""
        objs.append(f"<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << {f'/XObject << /Im0 {n + 2} 0 R >>' if pic else ''} {font} >> /Contents {n + 1} 0 R >>")
        body = b"q 595 0 0 842 0 0 cm /Im0 Do Q" if pic else f"BT /F1 12 Tf 72 700 Td ({p[1]}) Tj ET".encode("latin1") if typed else b""
        objs.append(f"<< /Length {len(body)} >>")
        streams[n + 1] = body
        if pic:
            jpeg = p == b"jpeg"
            data = b"\xff\xd8\xff\xd9" if jpeg else zlib.compress(picture(p[1], **p[2]) if isinstance(p, tuple) else picture(p))
            objs.append(f"<< /Type /XObject /Subtype /Image /Width 600 /Height 800 /ColorSpace /DeviceGray /BitsPerComponent 8 /Filter /{'DCTDecode' if jpeg else 'FlateDecode'} /Length {len(data)} >>")
            streams[n + 2] = data
        else:
            objs.append("<< /Type /Placeholder >>")
    out = b"%PDF-1.7\n"
    for i, d in enumerate(objs, 1):
        out += f"{i} 0 obj\n{d}\n".encode("latin1")
        if i in streams:
            out += b"stream\n" + streams[i] + b"\nendstream\n"
        out += b"endobj\n"
    return out + f"trailer\n<< /Root 1 0 R /Size {len(objs) + 1} >>\n%%EOF\n".encode("latin1")


def ocr_of(doc):
    return f"{DOCS}/{doc}/content/ocr"


def test_TC_OCR01_002_C01_a_scanned_page_gives_words_with_their_place_and_a_confidence(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=scan_pdf("HELLO WORLD 2022"))
    r = api.as_tenant(t, "GET", ocr_of(d))
    assert r.status_code == 200, r.text
    data = r.json()["data"]
    assert data["document_id"] == d and data["version"] == 1 and data["position_unit"] == "pt" and data["position_origin"] == "top-left" and data["page_count"] == 1
    page = data["pages"][0]
    assert page["page"] == 1 and page["status"] == "recognised" and page["reason"] is None and page["mean_confidence"] == 1
    assert [w["text"] for w in page["words"]] == ["HELLO", "WORLD", "2022"]
    first = page["words"][0]
    assert first["confidence"] == 1 and 25 < first["bbox"]["x"] < 40 and 35 < first["bbox"]["y"] < 50 and first["bbox"]["width"] > 50 and first["bbox"]["height"] > 15


def test_TC_OCR01_002_C02_every_page_says_how_it_was_handled_and_by_which_engine_and_settings(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=scan_pdf("ONE", None, "DOWN"))
    data = api.as_tenant(t, "GET", ocr_of(d)).json()["data"]
    assert [p["page"] for p in data["pages"]] == [1, 2, 3]
    assert [p["status"] for p in data["pages"]] == ["recognised", "blank", "recognised"]
    assert data["pages"][1]["reason"] and data["pages"][1]["words"] == []
    for p in data["pages"]:
        assert p["engine"] == data["engine"] == "stand-in-bitmap-1" and p["settings"] == data["settings"] and p["settings"]["typeface"]


def test_TC_OCR01_002_C03_a_page_that_cannot_be_read_is_reported_and_the_other_pages_are_still_read(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=scan_pdf(b"jpeg", "HELLO"))
    data = api.as_tenant(t, "GET", ocr_of(d)).json()["data"]
    bad, good = data["pages"]
    assert bad["status"] == "unreadable" and "does not open" in bad["reason"] and bad["words"] == [] and bad["mean_confidence"] is None
    assert good["status"] == "recognised" and good["words"][0]["text"] == "HELLO"


def test_TC_OCR01_002_C04_the_result_is_kept_with_one_audit_entry_and_holds_no_text(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=scan_pdf("HELLO"))
    a = api.as_tenant(t, "GET", ocr_of(d)).json()["data"]
    b = api.as_tenant(t, "GET", ocr_of(d)).json()["data"]
    assert a == b
    rows = api.as_tenant(t, "GET", "/api/v1/audit/events?limit=100").json()["data"]
    mine = [x for x in rows if x["action"] == "document.ocr_recognised"]
    assert len(mine) == 1 and mine[0]["target_id"] == d and mine[0]["result"] == "success" and mine[0]["detail"]["recognised"] == 1
    assert "HELLO" not in str(rows)


def test_TC_OCR01_002_C05_a_new_version_is_recognised_on_its_own(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=scan_pdf("HELLO"))
    assert api.as_tenant(t, "GET", ocr_of(d)).json()["data"]["pages"][0]["words"][0]["text"] == "HELLO"
    assert add(api, t, d, scan_pdf("WORLD")).status_code == 202
    data = api.as_tenant(t, "GET", ocr_of(d)).json()["data"]
    assert data["version"] == 2 and data["pages"][0]["words"][0]["text"] == "WORLD"


def test_TC_OCR01_002_C06_another_tenant_an_unknown_document_and_a_wrong_identifier_get_no_text(api):
    a, b = api.make_tenant()["id"], api.make_tenant()["id"]
    d = make(api, a, content=scan_pdf("HELLO"))
    r = api.as_tenant(b, "GET", ocr_of(d))
    assert_error(r, 404, "NOT_FOUND")
    assert "HELLO" not in r.text
    assert_error(api.as_tenant(a, "GET", ocr_of(UNKNOWN_ID)), 404, "NOT_FOUND")
    assert_error(api.as_tenant(a, "GET", ocr_of("not-an-id")), 422, "VALIDATION_FAILED")


def test_TC_OCR01_002_C07_no_sign_in_gives_401_the_platform_administrator_403_and_an_unknown_query_field_422(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=scan_pdf("HELLO"))
    assert_error(api.call("GET", ocr_of(d), None), 401, "UNAUTHENTICATED")
    assert_error(api.call("GET", ocr_of(d), api.admin), 403, "PERMISSION_DENIED")
    assert_error(api.as_tenant(t, "GET", ocr_of(d) + "?extra=1"), 422, "VALIDATION_FAILED")
