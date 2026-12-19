"""
@file    conftest.py
@module  Contract tests of the platform API
@description Starts the platform API in test mode for the contract tests (or uses one that is already running) and gives each test
             a small client. Needs the throwaway test database (docker compose -f backend/docker-compose.test.yml up -d).
             Settings: API_BASE_URL (use a running API; then also TEST_MODE_TOKEN_ADMIN and TEST_MODE_TOKEN_TENANT),
             TEST_DATABASE_URL (default: the test database of backend/docker-compose.test.yml). The test tokens are made fresh for each run;
             nothing is stored.
"""
import base64
import json
import os
import secrets
import shutil
import socket
import subprocess
import tempfile
import time
from pathlib import Path

import pytest
import requests
from cryptography.hazmat.primitives import serialization
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey

ROOT = Path(__file__).resolve().parents[2]
BACKEND = ROOT / "backend"
DEFAULT_TEST_DB = "postgresql://test:test-only@127.0.0.1:55432/pdf_test"
PLAN_ID = "11111111-1111-4111-8111-111111111111"   # the plan the test environment offers (test data set T4)


class Api:
    """One client for the running API. `as_admin` and `as_tenant(id)` send the matching test token."""

    def __init__(self, base: str, admin: str, tenant: str, client_secret: str = "", licence_signer: Ed25519PrivateKey | None = None):
        self.base, self.admin, self.tenant, self.client_secret, self.licence_signer = base, admin, tenant, client_secret, licence_signer

    def licence_key(self, **over) -> str:
        """A licence key signed the way the solution provider signs it (needs the API this fixture started, which holds the matching public key)."""
        if self.licence_signer is None:
            pytest.skip("licence keys can only be made for the API this test run started")
        body = {"v": 1, "customer": "Contract customer", "features": ["pipelines"], "limits": {"documents_per_month": 100}, "issued_at": "2026-01-01T00:00:00Z", "expires_at": "2099-12-31T00:00:00Z", **over}
        part = base64.urlsafe_b64encode(json.dumps(body).encode()).rstrip(b"=")
        sig = base64.urlsafe_b64encode(self.licence_signer.sign(part)).rstrip(b"=")
        return f"PDFI1.{part.decode()}.{sig.decode()}"

    def call(self, method: str, path: str, token: str | None = None, body=None, headers=None, raw: str | None = None):
        h = dict(headers or {})
        if token:
            h["Authorization"] = f"Bearer {token}"
        kwargs = {"data": raw, "headers": {**h, "Content-Type": "application/json"}} if raw is not None else ({"json": body, "headers": h} if body is not None else {"headers": h})
        return requests.request(method, self.base + path, timeout=15, **kwargs)

    def as_admin(self, method, path, body=None, headers=None):
        return self.call(method, path, self.admin, body, headers)

    def as_tenant(self, tenant_id: str, method, path, body=None, headers=None):
        return self.call(method, path, f"{self.tenant}.{tenant_id}", body, headers)

    def new_tenant_body(self, **over):
        n = secrets.token_hex(4).upper()
        return {"name": f"Contract Tenant {n}", "shortCode": f"C{n}", "isolationTier": "shared", "region": "in-mumbai", "planId": PLAN_ID, **over}

    def make_tenant(self, **over) -> dict:
        r = self.as_admin("POST", "/api/v1/tenants", self.new_tenant_body(**over))
        assert r.status_code == 201, r.text
        return r.json()["data"]


def _free_port() -> int:
    with socket.socket() as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]


def _stop(proc: subprocess.Popen) -> None:
    """Stop the API this fixture started, with its child processes (npm starts node)."""
    if proc.poll() is not None:
        return
    if os.name == "nt":
        subprocess.run(["taskkill", "/PID", str(proc.pid), "/T", "/F"], capture_output=True)
    else:
        proc.terminate()


@pytest.fixture(scope="session")
def api():
    base = os.environ.get("API_BASE_URL")
    if base:
        yield Api(base, os.environ["TEST_MODE_TOKEN_ADMIN"], os.environ["TEST_MODE_TOKEN_TENANT"], os.environ.get("TEST_MODE_CLIENT_SECRET", ""))
        return
    npm = shutil.which("npm")
    if not npm:
        pytest.skip("npm is not on the PATH; cannot start the API")
    db_url = os.environ.get("TEST_DATABASE_URL", DEFAULT_TEST_DB)
    port = _free_port()
    admin, tenant, client_secret = secrets.token_urlsafe(24), secrets.token_urlsafe(24), secrets.token_urlsafe(24)
    signer = Ed25519PrivateKey.generate()
    public_pem = signer.public_key().public_bytes(serialization.Encoding.PEM, serialization.PublicFormat.SubjectPublicKeyInfo).decode().strip().replace("\n", "\\n")
    store = tempfile.mkdtemp(prefix="pdfi-docs-")  # where the API keeps documents; the storage tests look inside it
    env = {**os.environ, "LICENCE_PUBLIC_KEY": public_pem, "APP_ENV": "test", "PORT": str(port), "DATABASE_URL": db_url, "TEST_MODE_TOKEN_ADMIN": admin, "TEST_MODE_TOKEN_TENANT": tenant, "TEST_MODE_CLIENT_SECRET": client_secret, "DOCUMENT_STORAGE_DIR": store}
    migrate = subprocess.run([npm, "exec", "--", "prisma", "migrate", "deploy"], cwd=BACKEND, env=env, capture_output=True, text=True)
    if migrate.returncode != 0:
        pytest.fail("could not reach the test database; start it with: docker compose -f backend/docker-compose.test.yml up -d\n" + migrate.stderr[-400:])
    # Platform-wide golden sets cannot be deleted through the API and the platform keeps at most 100, so a long-lived test database fills up and later runs fail with 422.
    # The throwaway test database (its name contains "test") is cleaned of them before each session.
    if "test" in db_url.rsplit("/", 1)[-1]:
        subprocess.run([npm, "exec", "--", "prisma", "db", "execute", "--stdin"], cwd=BACKEND, env=env, input="DELETE FROM golden_sets WHERE scope_key = 'platform';", capture_output=True, text=True)
    # The API writes one log line per security event. A pipe nobody reads fills up and stops the API, so the output goes to a file.
    log = tempfile.NamedTemporaryFile(prefix="pdfi-api-", suffix=".log", delete=False)
    proc = subprocess.Popen([npm, "run", "start:test"], cwd=BACKEND, env=env, stdout=log, stderr=subprocess.STDOUT, text=True)
    url = f"http://127.0.0.1:{port}"
    try:
        for _ in range(120):
            if proc.poll() is not None:
                log.flush()
                pytest.fail("the API stopped while starting:\n" + open(log.name, encoding="utf-8", errors="replace").read()[-800:])
            try:
                if requests.get(url + "/api/v1/tenants", timeout=1).status_code == 401:
                    break
            except requests.ConnectionError:
                pass
            time.sleep(0.5)
        else:
            pytest.fail("the API did not answer within 60 seconds")
        api = Api(url, admin, tenant, client_secret, signer)
        api.storage_dir = store
        yield api
    finally:
        _stop(proc)
