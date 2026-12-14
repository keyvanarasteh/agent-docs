# @keyvanarasteh/qid-astro

> Source: https://id.qrofessor.com/docs/agents/packages/astro.md
> Package: @keyvanarasteh/qid-astro 0.2.0
> Last changed: 2026-12-15

STOP. Your knowledge of `@keyvanarasteh/qid-astro` may be outdated. If the package is installed, read `node_modules/@keyvanarasteh/qid-astro/docs/` first; it matches the installed version.

## Rules that bite

- Uses sealed HttpOnly cookies; requires `cookieSecret` (32+ bytes).
- `checkSession(cookies, opts?)` supports `{ requiredRole, requiredPermissions, permissionMode, minAcr }`.

## Package

- **Version:** `0.2.0` (`https://npm.pkg.github.com`)

## Exports

| Symbol | Purpose |
|---|---|
| `createAstroQid(config)` | Returns `AstroQidHandlers`: `handleLogin`, `handleCallback`, `handleLogout`, `handleBackchannelLogout`, `handleStepUp`, `storeSession`, `loadSession`, `checkSession`, `pingSession`, `getProfile`, `hasRole`, `hasPermission` |
| `renderQidSignInButton(href?, label?)` | Renders a Q-ID sign-in anchor HTML snippet |
