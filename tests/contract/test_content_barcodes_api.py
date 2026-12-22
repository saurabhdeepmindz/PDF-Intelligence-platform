"""
@file    test_content_barcodes_api.py
@module  EPIC-RCH-01 Tables, images and forms
@description Contract tests of the bar codes and QR codes on API-CNT-04 (US-RCH01-006): codes drawn on the page and codes placed as pictures are read with type, text, page and place; a code that is found but cannot be read is listed with a reason; codes come only when asked; wrong input, other tenants and callers without the right.
@story   US-RCH01-006
@ac      AC-RCH-23, AC-RCH-24, AC-RCH-25
@subtask ST-RCH01-006-BE-05
"""
from test_documents_merge_split_api import make
from test_documents_upload_api import DOCS
from test_tenants_api import UNKNOWN_ID, assert_error

QR = ['1111111011011010101111111', '1000001011110110101000001', '1011101001011101001011101', '1011101011110110001011101', '1011101001110011101011101', '1000001000111010101000001', '1111111010101010101111111', '0000000010000001100000000', '1011011100100001101001011', '0011100000110100010100010', '0100011100000100111110000', '0000000011100110000001100', '0101011101100111011010111', '0101100001110001111110001', '0111001101101100100010110', '1011000101101011111110001', '0000101011010111111111111', '0000000010001000100010101', '1111111010111110101010111', '1000001011001001100010010', '1011101001010000111111001', '1011101011001011011011111', '1011101010011100011010110', '1000001000011111011010100', '1111111011000100011111111']   # a version 2 QR code (level M) of https://example.org/q/77
CODE128 = '110100100001100010001010111000110111010110001001101110011001110010100111011001100100111010011100110110110111101100011101011'   # Code 128 of INV-2041
EAN13 = '10100010110100111011001100100110111101001110101010110011011011001000010101110010011101000100101'   # EAN-13 of 5901234123457


def rects(modules, x, y, unit, height):
    return [f"{x + i * unit:.2f} {y} {unit} {height} re f" for i, ch in enumerate(modules) if ch == "1"]


def qr_rects(x, y, size):
    return [f"{x + c * size} {y - (r + 1) * size} {size} {size} re f" for r, row in enumerate(QR) for c, ch in enumerate(row) if ch == "1"]


def gray(modules, scale, quiet, bars=False, height=40):
    """Rows of grey pixels: a QR matrix (list of rows) or one line of bars repeated `height` times."""
    lines = modules if not bars else [modules] * height
    width = len(lines[0]) + 2 * quiet
    rows = [[255] * (width * scale)] * (quiet * scale)
    for line in lines:
        px = [255] * (quiet * scale) + [v for ch in line for v in ([0 if ch == "1" else 255] * scale)] + [255] * (quiet * scale)
        rows += [px] * scale
    rows += [[255] * (width * scale)] * (quiet * scale)
    return len(rows[0]), len(rows), bytes(v for r in rows for v in r)


def pdf_of(pages):
    """pages: list of (ops, pictures); a picture is (width, height, pixels, x, y, w, h)."""
    objs = ["<< /Type /Catalog /Pages 2 0 R >>", "", "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>"]
    streams, kids = {}, []
    for ops, pics in pages:
        page_no = len(objs) + 1
        objs += ["<< >>", "<< >>"]
        names, body = [], list(ops)
        for k, (w, h, px, x, y, dw, dh) in enumerate(pics):
            objs.append(f"<< /Type /XObject /Subtype /Image /Width {w} /Height {h} /ColorSpace /DeviceGray /BitsPerComponent 8 /Length {len(px)} >>")
            streams[len(objs)] = px
            names.append((f"Im{k + 1}", len(objs)))
            body.append(f"q {dw} 0 0 {dh} {x} {y} cm /Im{k + 1} Do Q")
        data = "\n".join(body).encode("latin1")
        objs[page_no - 1] = f"<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 3 0 R >> /XObject << {' '.join(f'/{n} {o} 0 R' for n, o in names)} >> >> /Contents {page_no + 1} 0 R >>"
        objs[page_no] = f"<< /Length {len(data)} >>"
        streams[page_no + 1] = data
        kids.append(page_no)
    objs[1] = f"<< /Type /Pages /Count {len(kids)} /Kids [{' '.join(f'{k} 0 R' for k in kids)}] >>"
    out = b"%PDF-1.7\n"
    for i, d in enumerate(objs, 1):
        out += f"{i} 0 obj\n{d}\n".encode("latin1")
        if i in streams:
            out += b"stream\n" + streams[i] + b"\nendstream\n"
        out += b"endobj\n"
    return out + f"trailer\n<< /Root 1 0 R /Size {len(objs) + 1} >>\n%%EOF\n".encode("latin1")


def codes_pdf():
    drawn = ["0 g"] + qr_rects(72, 700, 2) + rects(EAN13, 72, 500, 1, 40)
    qw, qh, qpx = gray(QR, 4, 4)
    bad = CODE128.replace("1101", "1111", 1)
    bw, bh, bpx = gray(bad, 3, 10, bars=True)
    return pdf_of([(drawn, []), ([], [(qw, qh, qpx, 72, 500, 150, 150), (bw, bh, bpx, 300, 600, 200, 50)])])


def images_of(doc):
    return f"{DOCS}/{doc}/content/images"


def test_TC_RCH01_006_C01_codes_drawn_on_the_page_are_read_with_type_text_page_and_place(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=codes_pdf())
    data = api.as_tenant(t, "GET", images_of(d) + "?barcodes=true&pages=1").json()["data"]
    assert [(b["barcode_id"], b["type"], b["text"], b["decoded"], b["page"], b["source"], b["image_id"]) for b in data["barcodes"]] == [
        ("b1", "qr", "https://example.org/q/77", True, 1, "vector", None), ("b2", "ean13", "5901234123457", True, 1, "vector", None)]
    assert data["barcodes"][0]["bbox"]["width"] == 50 and data["barcodes"][0]["version"] == 2
    assert data["barcodes"][1]["bbox"]["x"] == 72 and data["barcode_note"] is None


def test_TC_RCH01_006_C02_codes_placed_as_pictures_are_read_and_an_unreadable_one_is_listed_with_its_reason(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=codes_pdf())
    data = api.as_tenant(t, "GET", images_of(d) + "?barcodes=true&pages=2").json()["data"]
    qr, bars = data["barcodes"]
    assert (qr["type"], qr["text"], qr["source"], qr["image_id"], qr["decoded"]) == ("qr", "https://example.org/q/77", "image", "i1", True)
    assert (bars["type"], bars["text"], bars["decoded"], bars["image_id"]) == ("linear", None, False, "i2")
    assert "could not be read" in bars["reason"]
    assert api.as_tenant(t, "GET", images_of(d)).json()["data"]["barcodes"] == []


def test_TC_RCH01_006_C03_a_document_without_codes_says_so_and_wrong_input_gets_a_422(api):
    t = api.make_tenant()["id"]
    plain = make(api, t, content=pdf_of([(["0 g 10 10 5 5 re f"], [])]))
    assert api.as_tenant(t, "GET", images_of(plain) + "?barcodes=true").json()["data"]["barcode_note"] == "no bar code or QR code was found"
    d = make(api, t, content=codes_pdf())
    assert_error(api.as_tenant(t, "GET", images_of(d) + "?barcodes=yes"), 422, "VALIDATION_FAILED")
    assert api.as_tenant(t, "GET", images_of(d) + "?barcodes=true&pages=9").status_code == 422


def test_TC_RCH01_006_C04_another_tenant_no_sign_in_and_the_administrator_get_nothing(api):
    a, b = api.make_tenant()["id"], api.make_tenant()["id"]
    d = make(api, a, content=codes_pdf())
    r = api.as_tenant(b, "GET", images_of(d) + "?barcodes=true")
    assert_error(r, 404, "NOT_FOUND")
    assert "example.org" not in r.text
    assert_error(api.as_tenant(a, "GET", images_of(UNKNOWN_ID) + "?barcodes=true"), 404, "NOT_FOUND")
    assert_error(api.call("GET", images_of(d), None), 401, "UNAUTHENTICATED")
    assert_error(api.call("GET", images_of(d), api.admin), 403, "PERMISSION_DENIED")
