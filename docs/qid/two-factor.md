---
title: Two-Factor & Step-Up MFA
description: Require multi-factor authentication (urn:qid:acr:mfa) via acr_values and minAcr enforcement.
use_cases: enforce step-up MFA on sensitive routes, request MFA during authorization, check minAcr
optional: true
when: if the app enforces MFA or step-up authentication
---

STOP. Always enforce `minAcr: 'urn:qid:acr:mfa'` on the server/verifier side; requesting `acr_values` alone is only a hint to the authorization endpoint.

## Requesting Step-Up MFA

- Pass `acr_values: 'urn:qid:acr:mfa'` in the `/authorize` request (or use `/auth/qid/step-up` in `qid-sveltekit` / `qid-astro`).
- On resource servers and workers, pass `minAcr: 'urn:qid:acr:mfa'` to `verifyWorkerRequest` or `verifyMcpRequest` (for write scopes).
- Missing or lower `acr` returns `403 insufficient_acr`.
