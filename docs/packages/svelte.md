---
title: "@keyvanarasteh/qid-svelte"
description: Svelte SPA / Tauri public Q-ID client and reactive session store.
use_cases: add Q-ID sign-in to a Svelte 5 SPA or Tauri desktop/mobile app
aliases: [qid-svelte]
---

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
