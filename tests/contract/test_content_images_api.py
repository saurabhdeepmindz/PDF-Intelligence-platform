"""
@file    test_content_images_api.py
@module  EPIC-RCH-01 Tables, images and forms
@description Contract tests of API-CNT-04 (US-RCH01-002): the pictures of a document with page, place, size, caption and a small preview; one picture in its original quality (a JPEG as the very file, a plain picture as a lossless PNG); pages and image_id narrow the answer; wrong input, other tenants and callers without the right.
@story   US-RCH01-002
@ac      AC-RCH-06, AC-RCH-07, AC-RCH-08, AC-RCH-09
@subtask ST-RCH01-002-BE-05
"""
import base64
import zlib

from test_documents_merge_split_api import make
from test_documents_upload_api import DOCS
from test_tenants_api import UNKNOWN_ID, assert_error

JPEG = bytes([0xFF, 0xD8, 0xFF, 0xE0, 0, 16, 0x4A, 0x46, 0x49, 0x46, 0, 1, 1, 0, 0, 1, 0, 1, 0, 0, 0xFF, 0xD9])


def image_pdf(pages):
    """pages: list of {"texts": [(x, y, text)], "pics": [(x, y, w, h, kind, (px, py))]} with kind rgb | jpeg | fax; positions from the bottom left corner."""
    objs, streams = ["<< /Type /Catalog /Pages 2 0 R >>", "", "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>"], {}
    kids = []
    for page in pages:
        page_no = len(objs) + 1
        content_no = page_no + 1
        objs += ["<< >>", "<< >>"]
        names, ops = [], [f"BT /F1 12 Tf {x} {y} Td ({t}) Tj ET" for x, y, t in page.get("texts", [])]
        for i, (x, y, w, h, kind, (px, py)) in enumerate(page.get("pics", [])):
            raw = JPEG if kind == "jpeg" else b"\x00\x00\x00\x00" if kind == "fax" else bytes((j * 7) % 256 for j in range(px * py * 3))
            data = zlib.compress(raw) if kind == "rgb" else raw
            filt = " /Filter /DCTDecode" if kind == "jpeg" else " /Filter /CCITTFaxDecode" if kind == "fax" else " /Filter /FlateDecode"
            objs.append(f"<< /Type /XObject /Subtype /Image /Width {px} /Height {py} /ColorSpace {'/DeviceGray' if kind == 'fax' else '/DeviceRGB' if kind == 'rgb' else '/DeviceGray'} /BitsPerComponent 8{filt} /Length {len(data)} >>")
            streams[len(objs)] = data
            names.append((f"Im{i + 1}", len(objs)))
            ops.append(f"q {w} 0 0 {h} {x} {y} cm /Im{i + 1} Do Q")
        body = "\n".join(ops).encode("latin1")
        objs[page_no - 1] = f"<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 3 0 R >>{' /XObject << ' + ' '.join(f'/{n} {o} 0 R' for n, o in names) + ' >>' if names else ''} >> /Contents {content_no} 0 R >>"
        objs[content_no - 1] = f"<< /Length {len(body)} >>"
        streams[content_no] = body
        kids.append(page_no)
    objs[1] = f"<< /Type /Pages /Count {len(pages)} /Kids [{' '.join(f'{k} 0 R' for k in kids)}] >>"
    out = b"%PDF-1.7\n"
    for i, d in enumerate(objs, 1):
        out += f"{i} 0 obj\n{d}\n".encode("latin1")
        if i in streams:
            out += b"stream\n" + streams[i] + b"\nendstream\n"
        out += b"endobj\n"
    return out + f"trailer\n<< /Root 1 0 R /Size {len(objs) + 1} >>\n%%EOF\n".encode("latin1")


PAGES = [
    {"texts": [(72, 740, "A report with pictures"), (72, 470, "Figure 1. Sales by region")], "pics": [(72, 500, 200, 100, "rgb", (200, 100)), (300, 500, 100, 100, "jpeg", (40, 40))]},
    {"pics": [(50, 50, 60, 60, "fax", (8, 8))]},
]


def images_of(doc):
    return f"{DOCS}/{doc}/content/images"


def test_TC_RCH01_002_C01_the_pictures_are_listed_with_page_place_size_caption_and_preview(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=image_pdf(PAGES))
    r = api.as_tenant(t, "GET", images_of(d))
    assert r.status_code == 200, r.text
    data = r.json()["data"]
    assert data["document_id"] == d and data["image_count"] == 3 and data["note"] is None and data["file"] is None
    first, second, third = data["images"]
    assert (first["image_id"], first["page"], first["width"], first["height"], first["format"], first["kind"]) == ("i1", 1, 200, 100, "png", "figure")
    assert first["bbox"] == {"x": 72.0, "y": 192.0, "width": 200.0, "height": 100.0}
    assert first["caption"]["text"] == "Figure 1. Sales by region" and first["caption"]["block_id"]
    assert first["preview"]["media_type"] == "image/png" and first["preview"]["width"] == 96 and base64.b64decode(first["preview"]["content"])[:4] == b"\x89PNG"
    assert second["format"] == "jpeg" and second["kind"] == "image" and second["preview"]["media_type"] == "image/jpeg"
    assert third["needs_review"] is True and "CCITTFaxDecode" in third["reason"] and third["preview"] is None and third["size_bytes"] is None


def test_TC_RCH01_002_C02_one_picture_is_given_in_its_original_quality(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=image_pdf(PAGES))
    jpg = api.as_tenant(t, "GET", images_of(d) + "?image_id=i2&variant=original").json()["data"]
    assert jpg["image_count"] == 1 and jpg["file"]["file_name"] == "image-i2.jpg" and jpg["file"]["media_type"] == "image/jpeg"
    assert base64.b64decode(jpg["file"]["content"]) == JPEG and jpg["file"]["size_bytes"] == len(JPEG)
    png = api.as_tenant(t, "GET", images_of(d) + "?image_id=i1&variant=original").json()["data"]["file"]
    assert png["file_name"] == "image-i1.png" and png["width"] == 200 and png["height"] == 100 and png["shrunk"] is False
    assert base64.b64decode(png["content"])[:8] == b"\x89PNG\r\n\x1a\n"
    prev = api.as_tenant(t, "GET", images_of(d) + "?image_id=i1&variant=preview").json()["data"]["file"]
    assert prev["file_name"] == "preview-i1.png" and prev["width"] == 96 and prev["shrunk"] is True


def test_TC_RCH01_002_C03_pages_and_previews_narrow_the_answer_and_a_document_without_pictures_says_so(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=image_pdf(PAGES))
    assert [i["image_id"] for i in api.as_tenant(t, "GET", images_of(d) + "?pages=2").json()["data"]["images"]] == ["i3"]
    assert all(i["preview"] is None for i in api.as_tenant(t, "GET", images_of(d) + "?previews=false").json()["data"]["images"])
    plain = make(api, t, content=image_pdf([{"texts": [(72, 700, "Only text")]}]))
    data = api.as_tenant(t, "GET", images_of(plain)).json()["data"]
    assert data["images"] == [] and data["image_count"] == 0 and data["note"] == "no picture was found in the document"


def test_TC_RCH01_002_C04_wrong_input_gets_a_422_a_picture_that_cannot_be_given_a_422_and_an_unknown_one_a_404(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=image_pdf(PAGES))
    for q in ("?variant=original", "?image_id=x1", "?image_id=i1&variant=huge", "?pages=9", "?pages=a", "?previews=maybe", "?extra=1", "?image_id=i3&variant=original"):
        assert_error(api.as_tenant(t, "GET", images_of(d) + q), 422, "VALIDATION_FAILED")
    assert_error(api.as_tenant(t, "GET", images_of(d) + "?image_id=i9"), 404, "NOT_FOUND")
    assert_error(api.as_tenant(t, "GET", images_of(UNKNOWN_ID)), 404, "NOT_FOUND")
    assert_error(api.as_tenant(t, "GET", images_of("not-an-id")), 422, "VALIDATION_FAILED")


def test_TC_RCH01_002_C05_another_tenant_no_sign_in_and_the_administrator_get_nothing(api):
    a, b = api.make_tenant()["id"], api.make_tenant()["id"]
    d = make(api, a, content=image_pdf(PAGES))
    r = api.as_tenant(b, "GET", images_of(d) + "?image_id=i2&variant=original")
    assert_error(r, 404, "NOT_FOUND")
    assert base64.b64encode(JPEG).decode() not in r.text
    assert_error(api.call("GET", images_of(d), None), 401, "UNAUTHENTICATED")
    assert_error(api.call("GET", images_of(d), api.admin), 403, "PERMISSION_DENIED")
