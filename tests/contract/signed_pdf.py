"""
@file    signed_pdf.py
@module  EPIC-RDX-01 Redaction, signatures and compliance
@description Builds signed PDFs and test certificate authorities for the tests of the digital signature check (US-RDX01-003). The keys are made in memory for each test and never written to disk.
@story   US-RDX01-003
@ac      AC-RDX-11, AC-RDX-12, AC-RDX-13, AC-RDX-14
@subtask ST-RDX01-003-BE-05
"""
import datetime as dt

from cryptography import x509
from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import ec, rsa
from cryptography.hazmat.primitives.serialization import pkcs7
from cryptography.x509.oid import NameOID

SLOT = 8192
NOW = dt.datetime.now(dt.timezone.utc).replace(microsecond=0)


def _name(cn, org="Test Org"):
    return x509.Name([x509.NameAttribute(NameOID.ORGANIZATION_NAME, org), x509.NameAttribute(NameOID.COMMON_NAME, cn)])


def make_ca(cn="Test Root CA", days=3650):
    key = rsa.generate_private_key(public_exponent=65537, key_size=3072)
    cert = (x509.CertificateBuilder().subject_name(_name(cn)).issuer_name(_name(cn)).public_key(key.public_key()).serial_number(x509.random_serial_number())
            .not_valid_before(NOW - dt.timedelta(days=1)).not_valid_after(NOW + dt.timedelta(days=days))
            .add_extension(x509.BasicConstraints(ca=True, path_length=None), critical=True)
            .add_extension(x509.KeyUsage(digital_signature=True, key_cert_sign=True, crl_sign=True, content_commitment=False, key_encipherment=False, data_encipherment=False, key_agreement=False, encipher_only=False, decipher_only=False), critical=True)
            .sign(key, hashes.SHA256()))
    return cert, key


def make_signer(ca, cn="Asha Kumar", starts=-1, ends=365, kind="rsa", org="KCHSL", authority=False):
    cert_ca, key_ca = ca
    key = rsa.generate_private_key(public_exponent=65537, key_size=3072) if kind == "rsa" else ec.generate_private_key(ec.SECP384R1())
    cert = (x509.CertificateBuilder().subject_name(_name(cn, org)).issuer_name(cert_ca.subject).public_key(key.public_key()).serial_number(x509.random_serial_number())
            .not_valid_before(NOW + dt.timedelta(days=starts)).not_valid_after(NOW + dt.timedelta(days=ends))
            .add_extension(x509.BasicConstraints(ca=authority, path_length=None), critical=True)
            .sign(key_ca, hashes.SHA256()))
    return cert, key


def pem(cert):
    return cert.public_bytes(serialization.Encoding.PEM).decode()


def sign_pdf(base, signer, extra=(), digest="sha256"):
    """The PDF `base` with one signature added by an incremental update; `extra` are further certificates carried in the signature."""
    cert, key = signer
    fixed = "[0 0000000000 0000000000 0000000000]"
    obj_no = 90
    stamp = NOW.strftime("%Y%m%d%H%M%S")
    head = bytes(base) + (f"\n{obj_no} 0 obj\n<< /Type /Sig /Filter /Adobe.PPKLite /SubFilter /adbe.pkcs7.detached /ByteRange {fixed} /M (D:{stamp}Z) /Contents <").encode("latin1")
    tail_obj = b"> >>\nendobj\n"
    start = len(head)
    body = head + b"0" * (SLOT * 2) + tail_obj
    xref_at = len(body)
    body += f"xref\n{obj_no} 1\n{len(base) + 1:010d} 00000 n \ntrailer\n<< /Size {obj_no + 1} /Root 1 0 R >>\nstartxref\n{xref_at}\n%%EOF\n".encode("latin1")
    b, c = start - 1, start + SLOT * 2 + 1
    d = len(body) - c
    rng = f"[0 {b:010d} {c:010d} {d:010d}]".encode("latin1")
    body = body.replace(fixed.encode("latin1"), rng, 1)
    signed = body[:b] + body[c:]
    algo = {"sha256": hashes.SHA256(), "sha384": hashes.SHA384(), "sha512": hashes.SHA512()}[digest]
    builder = pkcs7.PKCS7SignatureBuilder().set_data(signed).add_signer(cert, key, algo)
    for e in extra:
        builder = builder.add_certificate(e)
    der = builder.sign(serialization.Encoding.DER, [pkcs7.PKCS7Options.DetachedSignature, pkcs7.PKCS7Options.Binary])
    assert len(der) <= SLOT, len(der)
    hexed = der.hex().upper().ljust(SLOT * 2, "0").encode("latin1")
    return body[:b + 1] + hexed + body[c - 1:]


def tamper(signed):
    """One letter of the signed text changed after signing (the signature no longer fits)."""
    at = signed.index(b"Hello")
    return signed[:at] + b"Jello" + signed[at + 5:]


def append_after(signed):
    """A change added after the signature (the signature still holds for what it covered, but not the whole file)."""
    return signed + b"% an addition made after signing\n"


def key_pem(key):
    """The private key in PKCS#8 form, as a tenant sends it; it is only ever held in memory."""
    return key.private_bytes(serialization.Encoding.PEM, serialization.PrivateFormat.PKCS8, serialization.NoEncryption()).decode()
