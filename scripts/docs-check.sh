#!/usr/bin/env bash
# Document gate: runs the checks of the documents with the skills' own check scripts. Slower than `make check`; run it before a document hand-over.
cd "$(dirname "$0")/.." || exit 1
SK="$(head -n1 .claude/skills-path | tr -d '\r')"
case "$SK" in /*|[A-Za-z]:*) ;; *) SK="$(pwd)/$SK";; esac
[ -f "$SK/create-project-wiring/scripts/docs_check.py" ] || { echo "skills folder not found: $SK (see .claude/skills-path)"; exit 1; }
python -I "$SK/create-project-wiring/scripts/docs_check.py" --project . --skills "$SK"
[ -f ToDo/decisions.json ] && python -I "$SK/maintain-decision-register/scripts/check_decisions.py" --project . --hld docs/HLD/PDFIntelligence_HLD-v1.6.md
[ -f docs/change-requests/changes.json ] && python -I "$SK/manage-change-requests/scripts/check_changes.py" --project .
