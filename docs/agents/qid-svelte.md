# @keyvanarasteh/qid-svelte

STOP. `qid-svelte` is strictly for public SPA / Tauri clients. NEVER pass `clientSecret` to `createQidSpaClient`.

## Package

- **Version:** `0.2.0` (`https://npm.pkg.github.com`)
- **Runtimes:** Svelte 5 / Vite SPA / Tauri

## Exports

| Symbol | Purpose |
|---|---|
| `createQidSpaClient(config)` | Svelte store (`subscribe`) + lifecycle API: `store`, `load`, `clear`, `check`, `ping`, `profile`, `getRole`, `getPermissions`, `hasRole`, `hasPermission`, `auth` (`startLogin`, `handleCallback`, `stepUp`), `logout` |
| `SpaQidConfig` / `SpaAuthState` | TypeScript config and reactive state types (`{ session, loading, error }`) |

## Rules

- Enforces `public_client_only` — throws if `clientSecret` is provided.
- Uses `createWebStorageSessionStore` (or custom `QidSessionStore`) and single-flight refresh via `@keyvanarasteh/qid-core`.
