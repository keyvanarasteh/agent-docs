# @keyvanarasteh/qid-workers

STOP. Your knowledge of Cloudflare Workers Q-ID middleware may be outdated. Fetch `https://developers.cloudflare.com/workers/` for Workers APIs and use `@keyvanarasteh/qid-workers` for auth.

## Package

- **Version:** `0.2.0` (`https://npm.pkg.github.com`)
- **Runtime:** Cloudflare Workers (WebCrypto + KV + Cache API)

## Exports

| Symbol | Purpose |
|---|---|
| `verifyWorkerRequest(request, opts)` | Extracts Bearer `at+jwt`, verifies signature/claims, enforces `requiredScopes` / `requiredRoles` / `requiredPermissions` / `minAcr` |
| `withQidAuth(opts, handler)` | Route wrapper injecting `QidIdentity` and returning `401`/`403` JSON errors |
| `handleBackchannelLogout(request, opts)` | Verifies `logout+jwt` using `LogoutReplayStore` |
| `createKvSessionStore(kv, opts?)` | `KVNamespaceLike` session store (`prefix`, `ttlSeconds`) |
| `createKvLogoutReplayStore(kv, opts?)` | `KVNamespaceLike` `jti` replay store (`has`, `add`) |
| `fetchWorkerProfile(issuer, accessToken)` | Fetches `/userinfo` profile |
| `pingWorkerToken(opts)` | Introspects token via `/introspect` |
| `createEdgeCachedFetch()` | Caches discovery & JWKS at Cloudflare Edge |
| `hasRole` / `hasPermission` | Re-exported RBAC helpers from `qid-verify` |

## Error Codes

- `401` (`WorkerAuthError`): missing/invalid Bearer token or invalid signature/claims.
- `403 insufficient_role`: `requiredRoles` not satisfied.
- `403 insufficient_permissions`: `requiredPermissions` not satisfied.
- `403 insufficient_acr`: `minAcr` (e.g. `urn:qid:acr:mfa`) not satisfied.
