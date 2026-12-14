# Q-ID Rules That Bite

> Source: https://id.qrofessor.com/docs/agents/packages.md
> Package: @keyvanarasteh/qid-* 0.2.0
> Last changed: 2026-12-15

### @keyvanarasteh/qid-astro

- Uses sealed HttpOnly cookies; requires `cookieSecret` (32+ bytes).
- `checkSession(cookies, opts?)` supports `{ requiredRole, requiredPermissions, permissionMode, minAcr }`.

### @keyvanarasteh/qid-core

- Do not hand-roll PKCE, state/nonce validation, refresh single-flighting, or `/userinfo` calls; use `@keyvanarasteh/qid-core`.
- `helper.check({ requiredRole, requiredPermissions, permissionMode, minAcr, refreshIfExpiring })` validates expiry, refreshes if needed, and checks RBAC + ACR.
- `helper.profile({ maxAgeMs })` caches `QidUserProfile` on the stored session (`profileFetchedAt`).

### @keyvanarasteh/qid-mcp

- Always publish RFC 9728 protected resource metadata pointing at `https://id.qrofessor.com` and return `WWW-Authenticate` via `buildMcpAuthChallenge` on `401`.
- Enforce `MFA_ACR` (`'urn:qid:acr:mfa'`) for write scopes in `verifyMcpRequest`.

### @keyvanarasteh/qid-node

- Use `signInWithDeviceCode` (RFC 8628) for CLI agents; never commit tokens to files in a repository.
- `createCookieSessionStore` requires a 32-byte secret for AES-256-GCM sealing.

### @keyvanarasteh/qid-svelte

- `qid-svelte` is strictly for public SPA / Tauri clients; `createQidSpaClient` throws (`public_client_only`) if `clientSecret` is provided.
- Uses `createWebStorageSessionStore` (or custom `QidSessionStore`) and single-flight refresh via `@keyvanarasteh/qid-core`.

### @keyvanarasteh/qid-sveltekit

- Use `createQidHandle` in `src/hooks.server.ts` instead of hand-rolling OAuth callback or session cookie routes.
- Always configure a strong 32+ byte cookie encryption secret for sealed HttpOnly cookies.

### @keyvanarasteh/qid-tgcloud

- **Public client only:** `createTgCloudClient` and `exchangeTgCloudSession` REJECT `clientSecret` if passed.
- **Ephemeral memory only:** NEVER store Q-ID tokens or sessions in `tgcloud` `db`, `kv`, or `cache`.
- **Verified `ctx.initData`:** In `tgcloud/endpoints/<name>.js`, `ctx.initData` is platform-verified. Never trust raw unverified `input.initData` unless forwarding the signed Telegram `initData` string to `exchangeTgCloudSession`.

### @keyvanarasteh/qid-verify

- Never decode JWT payloads without verifying signature, `iss`, `aud`, `exp`, and `typ` via `verifyAccessToken`, `verifyIdToken`, or `verifyLogoutToken`.
- `LogoutReplayStore` requires `{ has(jti): Promise<boolean> | boolean, add(jti, exp?): Promise<void> | void }`.
- `IdTokenClaims` and `AccessTokenClaims` both expose `role?: string` and `permissions?: string[]`.

### @keyvanarasteh/qid-workers

- Always use `verifyWorkerRequest` or `withQidAuth` instead of decoding JWTs manually.
- `401` (`WorkerAuthError`) means missing/invalid Bearer token; `403` means `insufficient_role`, `insufficient_permissions`, or `insufficient_acr`.
- Pass `createEdgeCachedFetch()` when verifying in high-traffic Workers to cache discovery and JWKS at the Cloudflare Edge.
