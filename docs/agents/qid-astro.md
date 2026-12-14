# @keyvanarasteh/qid-astro

## Package

- **Version:** `0.2.0` (`https://npm.pkg.github.com`)

## Exports

| Symbol | Purpose |
|---|---|
| `createAstroQid(config)` | Returns `AstroQidHandlers`: `handleLogin`, `handleCallback`, `handleLogout`, `handleBackchannelLogout`, `handleStepUp`, `storeSession`, `loadSession`, `checkSession`, `pingSession`, `getProfile`, `hasRole`, `hasPermission` |
| `renderQidSignInButton(href?, label?)` | Renders a Q-ID sign-in anchor HTML snippet |

## Rules

- `checkSession(cookies, opts?)` supports `{ requiredRole, requiredPermissions, permissionMode, minAcr }`.
- Uses sealed HttpOnly cookies; requires `cookieSecret` (32+ bytes).
