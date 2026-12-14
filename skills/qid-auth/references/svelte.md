# @keyvanarasteh/qid-svelte

> Source: https://id.qrofessor.com/docs/agents/packages/svelte.md
> Package: @keyvanarasteh/qid-svelte 0.2.0
> Last changed: 2026-12-15

STOP. Your knowledge of `@keyvanarasteh/qid-svelte` may be outdated. If the package is installed, read `node_modules/@keyvanarasteh/qid-svelte/docs/` first; it matches the installed version.

## Rules that bite

- `qid-svelte` is strictly for public SPA / Tauri clients; `createQidSpaClient` throws (`public_client_only`) if `clientSecret` is provided.
- Uses `createWebStorageSessionStore` (or custom `QidSessionStore`) and single-flight refresh via `@keyvanarasteh/qid-core`.

## Package

- **Version:** `0.2.0` (`https://npm.pkg.github.com`)
- **Runtimes:** Svelte 5 / Vite SPA / Tauri

## Exports

| Symbol | Purpose |
|---|---|
| `createQidSpaClient(config)` | Svelte store (`subscribe`) + lifecycle API: `store`, `load`, `clear`, `check`, `ping`, `profile`, `getRole`, `getPermissions`, `hasRole`, `hasPermission`, `auth` (`startLogin`, `handleCallback`, `stepUp`), `logout` |
| `SpaQidConfig` / `SpaAuthState` | TypeScript config and reactive state types (`{ session, loading, error }`) |
