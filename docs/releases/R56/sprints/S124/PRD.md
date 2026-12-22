# PRD - Sprint S124 (Release R56)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Charts and diagrams understanding (RICH-05).

## 2. Goals (acceptance criteria)
AC-RCH-18 to AC-RCH-22.

## 3. User story
As an application developer, I want the platform to describe charts and diagrams, so that their content can be searched and used.

## 4. Architecture
LLD EPIC-RCH-01 section 6.6. charts/chart-model.ts (model port and stand-in) and chart-finder.ts (no I/O), ChartUnderstandingService used by the pictures service; no table of its own.

## 5. Out of scope
A real model; sending the picture to a model; a stored result.

## 6. Dependencies
EXT layout (captions), US-RCH01-002 route, model gateway (stand-in).

## 7. Tests carried forward
1998 Jest passed; 1628 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
Suggested: caption-based finding; 20 charts; flag below 60%; off by default.
