# STANDBY REG-26: regression release after OPX

## Trigger

Module OPX becomes Completion-tested (the 27th module in the order list).

## Scope

Modules: PLT, TEN, IDN, AIG, PIP, ADM, USG, AUD, DEV, ING, VAL, OPS, DOC, EXT, OCR, STR, RCH, INS, SRC, CMP, REV, PUB, GEN, RDX, FBK, NOT, OPX.

All suites of the earlier modules, no new feature: unit, API, access, security (S) and the OWASP web probes, journeys, WF- and IT- journeys, UX suite; open-defect gate; the first run fixes the baseline.

## Work

1. Run every suite of the earlier modules.
2. Compare with the baseline.
3. Log each failure as a defect with its severity; a control that regresses is S1 or S2.
4. Release gate.

## Exit

No failure, or every failure is a defect planned in a defect sprint the owner accepted; the client acceptance of OPX starts only after this.

## Status

Standby (written 11 Dec 2026). No release or sprint number yet; `/prd` gives them when it turns this file into a sprint.
