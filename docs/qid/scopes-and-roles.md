---
title: Scopes, Roles & Permissions
description: Q-ID access token and ID token claims, RBAC roles/permissions, and hasRole/hasPermission usage.
use_cases: check user roles or permissions, inspect at+jwt and ID token claims, configure OAuth scopes
---

STOP. Never parse JWT payloads without verifying signature, `iss`, `aud`, `exp`, and `typ` via `@keyvanarasteh/qid-verify` or a platform wrapper.

## Token Claims

- **Access Token (`at+jwt`):** `sub`, `iss`, `aud`, `exp`, `iat`, `jti`, `scope`, `client_id`, `role`, `permissions`, `acr`.
- **ID Token:** `sub`, `iss`, `aud`, `exp`, `iat`, `nonce`, `email`, `email_verified`, `name`, `role`, `permissions`, `acr`.

## RBAC Helpers

- `hasRole(claims, allowed)` checks `claims.role` against a string or string array.
- `hasPermission(claims, required, mode?)` checks `claims.permissions` with `'all'` (default) or `'any'`.
- Scopes limit what a client may ask for; `role` and `permissions` in the verified token enforce what the user can do.
