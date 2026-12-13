# Threat notes: sign-in, signing, money and reassignment

**Version 0.1 · 14 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Text in blue is suggested and needs confirmation. Written for the product owner and the developers. Answers criterion AC-SEC-PLT-23: one short note per sensitive flow, with the abuse cases and the controls that answer them.

## 1. Sign-in
**Abuse cases:** guessing passwords; reusing a stolen refresh value; stealing a session cookie; learning which accounts exist; skipping the second proof of a platform administrator.
**Controls:** failed-attempt lock and unlock (AC-SEC-PLT-37); idle and absolute time-out (AC-SEC-PLT-38); limits on repeated sign-in, answer does not show whether the account exists (AC-SEC-PLT-39); cookie flags (AC-SEC-PLT-41); second proof for the platform administrator (AC-SEC-PLT-42); one-time refresh value, reuse ends the family (AC-SEC-PLT-59).

## 2. Signing
**Abuse cases:** signing a document that was changed after it was shown; signing as another person; replaying a signed request.
**Controls:** checksum of the stored file checked on every read (AC-SEC-PLT-44); the same action sent twice has one effect (AC-SEC-PLT-21); only the named holder may act (AC-SEC-PLT-04); audit entry for each signing (AC-SEC-PLT-48). {blue}The signing module starts in release R3; this note is reviewed again when it does.{/blue}

## 3. Money (plans, usage and billing figures)
**Abuse cases:** changing a plan or a usage figure by editing an ID; counting usage twice; one tenant reading another tenant's figures.
**Controls:** the right is checked on the server for every call (AC-SEC-PLT-01, 03); records of another tenant are never returned (AC-SEC-PLT-02, 56); repeat sends have no second effect (AC-SEC-PLT-21); all writes of one action are done or all undone (AC-SEC-PLT-25).

## 4. Reassignment (a review item moves to another person)
**Abuse cases:** taking an item that waits for someone else; moving an item to a person of another tenant; moving an item out of a final status.
**Controls:** only the named holder or a holder of the "any" right may act (AC-SEC-PLT-04); the tenant is part of every query (AC-SEC-PLT-56); a change of status must be an allowed step (AC-SEC-PLT-20); each move is in the audit log (AC-SEC-PLT-48).

## 5. Review
{blue}Suggested: the product owner reviews these notes before release R1 closes and names who updates them when a flow changes.{/blue}
