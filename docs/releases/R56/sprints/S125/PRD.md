# PRD - Sprint S125 (Release R56)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Barcode and QR code reading (RICH-06).

## 2. Goals (acceptance criteria)
AC-RCH-23 to AC-RCH-25.

## 3. User story
As an application developer, I want the platform to read barcodes and QR codes, so that their content is available with the page and place.

## 4. Architecture
LLD EPIC-RCH-01 section 6.7. barcodes/ (gf-rs, qr-layout, qr-decoder, linear-decoder, binarize, vector-shapes, barcode-finder; no I/O) used by BarcodeReadingService inside the pictures service; no table of its own.

## 5. Out of scope
QR version 11 and above; other symbologies; photographs with perspective.

## 6. Dependencies
US-RCH01-002 pictures reader and route.

## 7. Tests carried forward
2009 Jest passed; 1632 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
Suggested: own reader; 200 codes at most; off by default.
