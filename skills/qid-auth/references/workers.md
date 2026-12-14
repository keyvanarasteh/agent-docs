# @keyvanarasteh/qid-workers

> Source: https://id.qrofessor.com/docs/agents/packages/workers.md
> Package: @keyvanarasteh/qid-workers 0.2.0
> Last changed: 2026-12-15

STOP. Your knowledge of `@keyvanarasteh/qid-workers` may be outdated. If the package is installed, read `node_modules/@keyvanarasteh/qid-workers/docs/` first; it matches the installed version.

## Rules that bite

- Always use `verifyWorkerRequest` or `withQidAuth` instead of decoding JWTs manually.
- `401` (`WorkerAuthError`) means missing/invalid Bearer token; `403` means `insufficient_role`, `insufficient_permissions`, or `insufficient_acr`.
- Pass `createEdgeCachedFetch()` when verifying in high-traffic Workers to cache discovery and JWKS at the Cloudflare Edge.

## Package

- **Version:** `0.2.0` (`https://npm.pkg.github.com`)
- **Runtime:** Cloudflare Workers (WebCrypto + KV + Cache API)

## Exports

| Symbol | Purpose |
|---|---|
| `verifyWorkerRequest(request, opts)` | Extracts Bearer `at+jwt`, verifies signature/claims, enforces `requiredScopes` / `requiredRoles` / `requiredPermissions` / `minAcr` |
| `withQidAuth(opts, handler)` | Route wrapper injecting `QidIdentity` and returning `401`/`403` JSON errors |
| `handleBackchannelLogout(request, opts)` | Verifies `logout+jwt` using `LogoutReplayStore` |
| `fetchWorkerProfile(issuer, accessToken)` | Fetches `/userinfo` profile |
| `pingWorkerToken(opts)` | Introspects token via `/introspect` |
| `createEdgeCachedFetch()` | Caches discovery & JWKS at Cloudflare Edge |

## KV stores

- `createKvSessionStore(kv, opts?)`: `KVNamespaceLike` session store (`prefix`, `ttlSeconds`).
- `createKvLogoutReplayStore(kv, opts?)`: `KVNamespaceLike` `jti` replay store (`has`, `add`).

## Roles and permissions

- Pass `requiredRoles`, `requiredPermissions`, `permissionMode` (`'all' | 'any'`), or `minAcr` (`'urn:qid:acr:mfa'`) to `verifyWorkerRequest` or `withQidAuth`.
- `hasRole` and `hasPermission` are re-exported from `@keyvanarasteh/qid-verify`.
