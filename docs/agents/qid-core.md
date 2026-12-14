# @keyvanarasteh/qid-core

STOP. Do not hand-roll PKCE, state/nonce validation, refresh single-flighting, or `/userinfo` calls. Use `@keyvanarasteh/qid-core`.

## Package

- **Version:** `0.2.0` (`https://npm.pkg.github.com`)
- **Issuer:** `https://id.qrofessor.com` (`DEFAULT_QID_ISSUER`)

## Exports

| Symbol | Purpose |
|---|---|
| `createQidSessionHelper(config)` | Lifecycle helper: `store`/`save`, `load`, `clear`, `subscribe`, `check`, `ping`, `profile`, `getRole`, `getPermissions`, `hasRole`, `hasPermission`, `auth`, `logout` |
| `createMemorySessionStore()` | In-memory `QidSessionStore` |
| `createWebStorageSessionStore(storage, key?)` | `localStorage` / `sessionStorage` `QidSessionStore` |
| `createAuthorizationRequest` / `validateAuthorizationResponse` / `exchangeAuthorizationCode` | PKCE + state + nonce authorization code flow |
| `refreshAccessToken` / `RefreshCoordinator` | Single-flight refresh token rotation |
| `exchangeTelegramInitData` | RFC 8693 `initData` token exchange |
| `startDeviceAuthorization` / `pollDeviceAuthorization` | RFC 8628 device flow |
| `introspectToken` / `revokeToken` / `fetchUserInfo` / `createLogoutUrl` | Token introspection, revocation, profile, RP-initiated logout |

## Rules

- `helper.check({ requiredRole, requiredPermissions, permissionMode, minAcr, refreshIfExpiring })` validates expiry, refreshes if needed, and checks RBAC + ACR.
- `helper.profile({ maxAgeMs })` caches `QidUserProfile` on the stored session (`profileFetchedAt`).
