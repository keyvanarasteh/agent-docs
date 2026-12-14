---
title: Passkeys (WebAuthn)
description: Q-ID WebAuthn passkey configuration, id.qrofessor.com RP ID, user verification, and native handoff.
use_cases: understand Q-ID passkey RP ID, user verification rules, or native AASA/assetlinks setup
optional: true
when: if the app uses passkeys or native iOS/Android credential handoff
---

STOP. Passkeys are bound to RP ID `id.qrofessor.com` and require User Verification (`uv: required`).

## Passkey Invariants

- **RP ID:** `id.qrofessor.com` (served via Q-ID hosted login and `/passkeys/*` endpoints).
- **5-minute gate & last-factor guard:** Passkey enrollment/removal enforces recent authentication and prevents locking out the user's last authentication factor.
- **Native handoff:** `/.well-known/apple-app-site-association` and `/.well-known/assetlinks.json` are served on `id.qrofessor.com`.
