#!/usr/bin/env bash
# One gate for the whole project: run before saying a task is done.
# Each step runs only if its tool or script exists, so the gate works from day one and grows with the project.
cd "$(dirname "$0")/.." || exit 1
FAIL=0
step() { echo "== $1"; shift; "$@" || { echo "FAILED: $1"; FAIL=1; }; }
have() { command -v "$1" >/dev/null 2>&1; }

[ -f backend/package.json ] && step "structure and lint (back end)" bash -c "cd backend && npm run lint --if-present"
[ -f backend/package.json ] && step "tests (back end)" bash -c "cd backend && npm test --if-present"
[ -f ai/scripts/check_structure.py ] && step "structure (Python services)" bash -c "cd ai && python scripts/check_structure.py ."
[ -f frontend/package.json ] && step "structure and lint (front end)" bash -c "cd frontend && npm run lint --if-present"
[ -f frontend/package.json ] && step "types (front end)" bash -c "cd frontend && npm run typecheck --if-present"
[ -f frontend/package.json ] && step "tests (front end)" bash -c "cd frontend && npm test --if-present"

[ -f scripts/check_headers.py ] && step "headers and length (coding standard)" python scripts/check_headers.py --root . --src backend/apps backend/libs frontend/src ai/apps ai/libs --phase scaffold

[ -f tests/data/check_test_data.py ] && step "test data (datasets and samples)" python tests/data/check_test_data.py --data tests/data/datasets.json --index docs/test-data/TEST-DATA-INDEX-v0.1.md --samples tests/data/samples --phase planning

[ -f cicd.settings.json ] && step "pipeline and container files" bash -c "SK=\$(head -n1 .claude/skills-path | tr -d '\\r'); python -I \"\$SK/create-ci-cd/scripts/check_cicd.py\" --project . --phase planning"
[ -f .gitleaks.toml ] && have gitleaks && step "secret scan" gitleaks detect --no-banner
if [ "$FAIL" -ne 0 ]; then echo "RESULT: FAIL"; exit 1; fi
echo "RESULT: PASS"
