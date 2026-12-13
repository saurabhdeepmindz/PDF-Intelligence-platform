# Thin shortcuts; the work is in scripts/
.PHONY: check
check:
	bash scripts/check.sh
.PHONY: docs-check
docs-check:
	bash scripts/docs-check.sh
