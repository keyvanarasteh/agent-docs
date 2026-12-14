# @keyvanarasteh/qid-verify

STOP. Always verify Q-ID JWTs using WebCrypto via `@keyvanarasteh/qid-verify` — never decode JWT payloads without signature, `iss`, `aud`, `exp`, and `typ` checks.

## Package

- **Version:** `0.2.0` (`https://npm.pkg.github.com`)
- **Runtimes:** Cloudflare Workers, Bun, Node 22+, Deno, Browser WebCrypto
- **Issuer:** `https://id.qrofessor.com`

## Exports

| Symbol | Purpose |
|---|---|
| `verifyAccessToken(token, opts)` | Verifies `at+jwt` signature, `iss`, `aud`, `exp`, optional `requiredScopes` |
| `verifyIdToken(token, opts)` | Verifies ID token signature, `iss`, `aud`, `nonce`, `maxAge` |
| `verifyLogoutToken(token, opts)` | Verifies `logout+jwt` (`events` + `jti` replay protection via `LogoutReplayStore`) |
| `hasRole(claims, allowed)` | Returns `true` if `claims.role` matches `allowed` (`string \| string[]`) |
| `hasPermission(claims, required, mode?)` | Checks `claims.permissions` (`'all' \| 'any'`, default `'all'`) |
| `JwksCache` / `fetchDiscovery` | JWKS cache with automatic refetch on unknown `kid` |
| `QidVerifyError` | Typed error with `.code` |

## Rules

- `LogoutReplayStore` requires `{ has(jti): Promise<boolean> | boolean, add(jti, exp?): Promise<void> | void }`.
- `IdTokenClaims` and `AccessTokenClaims` both expose `role?: string` and `permissions?: string[]`.
