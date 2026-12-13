# STANDBY FINAL: whole-system regression before go-live

## Trigger

Every module is Complete.

## Scope

All WF- and IT- journeys of all modules; the whole security (S) and OWASP web suites; the full performance run in staging; the go-live defect gate; the CR-baseline list of the RTM attached to the release notes.

## Work

1. Run every journey.
2. Run the security and OWASP suites.
3. Run the full performance run in staging.
4. Check the defect gate.
5. Release gate.

## Exit

0 open S1 and S2; every open S3 listed and accepted by the owner; performance thresholds met in staging (indicative while staging is smaller than production).

## Status

Standby (written 11 Dec 2026). No release or sprint number yet; `/prd` gives them when it turns this file into a sprint.
