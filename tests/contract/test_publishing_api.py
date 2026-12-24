"""
@file    test_publishing_api.py
@module  EPIC-PUB-01 Publishing and document viewer (APIs)
@description Contract tests of publish and unpublish (US-PUB01-001): only a review that has completed all its approvals can be published; one version is published at a time; who published and who took it off, and when, are kept; a repeat changes nothing; only the tenant that owns the document reaches it.
@story   US-PUB01-001
@ac      AC-PUB-01, AC-PUB-02, AC-PUB-03, AC-PUB-04, AC-PUB-05, AC-SEC-PUB-01, AC-SEC-PUB-02, AC-SEC-PUB-04
@subtask ST-PUB01-001-BE-05
"""
from test_review_api import REVIEWS, decide, opened
from test_tenants_api import UNKNOWN_ID, assert_error
from test_content_structure_api import CURRENT


def approved(api, t):
    d, _, fees = opened(api, t)
    assert decide(api, t, d, "approve", {"base_revision": 1}).status_code == 200
    return d, fees


def publish(api, t, d, body=None):
    return api.as_tenant(t, "POST", f"{REVIEWS}/{d}/publish", body)


def unpublish(api, t, d, body=None):
    return api.as_tenant(t, "POST", f"{REVIEWS}/{d}/unpublish", body)


def events(api, t, action):
    return [x for x in api.as_tenant(t, "GET", "/api/v1/audit/events?limit=100").json()["data"] if x["action"] == action]


def test_TC_PUB01_001_C01_an_approved_review_is_published_with_who_and_when(api):
    t = api.make_tenant()["id"]
    d, _ = approved(api, t)
    r = publish(api, t, d, {"note": "Spring release"})
    assert r.status_code == 200, r.text
    p = r.json()["data"]
    assert p["id"] == d and p["document_id"] == d and p["status"] == "published" and p["published"] is True and p["changed"] is True
    assert p["version"] == 1 and p["revision"] == 2 and p["note"] == "Spring release" and p["published_by"] and p["published_at"]
    assert p["unpublished_by"] is None and p["unpublished_at"] is None
    rows = events(api, t, "publication.published")
    assert len(rows) == 1 and rows[0]["result"] == "success" and rows[0]["detail"]["version"] == 1 and rows[0]["detail"]["replaced"] is False
    assert "Spring" not in str(rows)


def test_TC_PUB01_001_C02_a_review_that_has_not_completed_its_approvals_is_refused(api):
    t = api.make_tenant()["id"]
    d, _, _ = opened(api, t)
    assert_error(publish(api, t, d), 409, "CONFLICT")
    assert api.as_tenant(t, "PATCH", CURRENT, {"review_approval_levels": 2}).status_code == 200
    d2, _, _ = opened(api, t)
    assert decide(api, t, d2, "approve", {"base_revision": 1}).status_code == 200
    assert_error(publish(api, t, d2), 409, "CONFLICT")
    d3, _, _ = opened(api, t)
    assert decide(api, t, d3, "reject", {"base_revision": 1, "reason": "No."}).status_code == 200
    assert_error(publish(api, t, d3), 409, "CONFLICT")
    assert events(api, t, "publication.published") == []
    assert len(events(api, t, "publication.refused")) == 3


def test_TC_PUB01_001_C03_a_repeat_changes_nothing_and_is_recorded_once(api):
    t = api.make_tenant()["id"]
    d, _ = approved(api, t)
    a = publish(api, t, d).json()["data"]
    b = publish(api, t, d, {"note": "again"}).json()["data"]
    assert b["changed"] is False and b["published_at"] == a["published_at"] and b["note"] is None and b["status"] == "published"
    assert len(events(api, t, "publication.published")) == 1


def test_TC_PUB01_001_C04_a_document_is_taken_off_publication_and_can_be_published_again(api):
    t = api.make_tenant()["id"]
    d, _ = approved(api, t)
    publish(api, t, d)
    r = unpublish(api, t, d, {"note": "Wrong file"})
    assert r.status_code == 200, r.text
    u = r.json()["data"]
    assert u["status"] == "unpublished" and u["published"] is False and u["changed"] is True and u["unpublished_by"] and u["unpublished_at"] and u["published_by"] and u["version"] == 1
    again = unpublish(api, t, d).json()["data"]
    assert again["changed"] is False and again["status"] == "unpublished"
    rows = events(api, t, "publication.unpublished")
    assert len(rows) == 1 and "Wrong" not in str(rows)
    back = publish(api, t, d).json()["data"]
    assert back["status"] == "published" and back["changed"] is True and back["unpublished_by"] == u["unpublished_by"]


def test_TC_PUB01_001_C05_a_document_that_was_never_published_is_answered_as_unpublished(api):
    t = api.make_tenant()["id"]
    d, _ = approved(api, t)
    u = unpublish(api, t, d).json()["data"]
    assert u["status"] == "unpublished" and u["changed"] is False and u["version"] is None and u["published_at"] is None
    assert events(api, t, "publication.unpublished") == []


def test_TC_PUB01_001_S01_other_tenants_unknown_ids_roles_bad_bodies_and_no_sign_in_change_nothing(api):
    a, b = api.make_tenant()["id"], api.make_tenant()["id"]
    d, _ = approved(api, a)
    for what in ("publish", "unpublish"):
        assert_error(api.as_tenant(b, "POST", f"{REVIEWS}/{d}/{what}", {}), 404, "NOT_FOUND")
        assert_error(api.as_tenant(a, "POST", f"{REVIEWS}/{UNKNOWN_ID}/{what}", {}), 404, "NOT_FOUND")
        assert_error(api.as_tenant(a, "POST", f"{REVIEWS}/not-an-id/{what}", {}), 404, "NOT_FOUND")
        assert_error(api.call("POST", f"{REVIEWS}/{d}/{what}", None, {}), 401, "UNAUTHENTICATED")
        assert_error(api.as_admin("POST", f"{REVIEWS}/{d}/{what}", {}), 403, "PERMISSION_DENIED")
        for bad in ({"status": "published"}, {"tenant_id": b}, {"note": 5}, {"note": "x" * 501}, {"version": 3}, [1]):
            assert_error(api.as_tenant(a, "POST", f"{REVIEWS}/{d}/{what}", bad), 422, "VALIDATION_FAILED")
    assert api.as_tenant(b, "GET", f"{REVIEWS}/{d}").status_code == 404
    assert unpublish(api, a, d).json()["data"]["status"] == "unpublished"
    assert events(api, a, "publication.published") == []
