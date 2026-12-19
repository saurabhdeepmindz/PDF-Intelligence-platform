"""
@file    test_documents_storage_api.py
@module  EPIC-DOC-01 Documents, versions and retention
@description Contract tests of secure document storage (US-DOC01-003): what the API keeps on disk is locked, never the readable PDF; each tenant has its own folder and its own key; every write is
             recorded in the audit trail with the key of the file and its size, never the content. The tests look inside the storage folder that the API of the test run uses.
@story   US-DOC01-003
@ac      AC-DOC-01, AC-DOC-02, AC-DOC-03, AC-DOC-04, AC-DOC-05
"""
from pathlib import Path

from test_documents_merge_split_api import make
from test_documents_resumable_api import complete, piece, put_part, start
from test_documents_validation_api import pages

MAGIC = b"PDFE1"


def stored(api, tenant, doc):
    return Path(api.storage_dir) / tenant / f"{doc}.pdf"


def test_TC_DOC01_003_C01_a_document_is_kept_on_disk_in_locked_form_only(api):
    t = api.make_tenant()["id"]
    body = pages(3) + b"unique-visible-marker-0042"
    d = make(api, t, content=body)
    raw = stored(api, t, d).read_bytes()
    assert raw.startswith(MAGIC)
    assert b"%PDF" not in raw and b"unique-visible-marker-0042" not in raw
    assert len(raw) > len(body)


def test_TC_DOC01_003_C02_each_tenant_has_its_own_folder_and_the_same_file_gives_different_locked_bytes(api):
    a, b = api.make_tenant()["id"], api.make_tenant()["id"]
    body = pages(2) + b"same-content"
    da, db = make(api, a, content=body), make(api, b, content=body)
    fa, fb = stored(api, a, da), stored(api, b, db)
    assert fa.parent != fb.parent and fa.parent.name == a and fb.parent.name == b
    assert fa.read_bytes() != fb.read_bytes()
    assert not (fa.parent / f"{db}.pdf").exists() and not (fb.parent / f"{da}.pdf").exists()


def test_TC_DOC01_003_C03_every_write_is_recorded_without_the_content(api):
    t = api.make_tenant()["id"]
    d = make(api, t, content=pages(2) + b"audit-marker-77")
    rows = api.as_tenant(t, "GET", "/api/v1/audit/events?action=storage&limit=50").json()["data"]
    mine = [r for r in rows if r["action"] == "storage.written" and r["detail"]["key"] == f"{t}/{d}.pdf"]
    assert len(mine) == 1 and mine[0]["tenant_id"] == t and mine[0]["result"] == "success" and mine[0]["detail"]["size_bytes"] > 0
    assert "audit-marker-77" not in str(rows) and "%PDF" not in str(rows)


def test_TC_DOC01_003_C04_a_large_upload_in_parts_is_kept_locked_too_and_joined_into_one_locked_document(api):
    t = api.make_tenant()["id"]
    u = start(api, t).json()["data"]
    for n in (1, 2, 3):
        assert put_part(api, t, u["upload_id"], n, piece(n)).status_code == 200
    parts = list((Path(api.storage_dir) / t / "uploads").rglob("*.part"))
    assert len(parts) == 3 and all(p.read_bytes().startswith(MAGIC) and b"%PDF" not in p.read_bytes() for p in parts)
    d = complete(api, t, u["upload_id"]).json()["data"]["document_id"]
    raw = stored(api, t, d).read_bytes()
    assert raw.startswith(MAGIC) and b"%PDF" not in raw
    rows = api.as_tenant(t, "GET", "/api/v1/audit/events?action=storage&limit=50").json()["data"]
    assert [r["detail"]["key"] for r in rows if r["action"] == "storage.written"].count(f"{t}/{d}.pdf") == 1
