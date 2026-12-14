---
title: "@keyvanarasteh/qid-node"
description: Node/Bun file and AES-256-GCM cookie session stores, device flow, and Bearer auth.
use_cases: authenticate CLI tools via device flow or protect Node/Bun HTTP servers with Q-ID
aliases: [qid-node]
---

STOP. Your knowledge of `@keyvanarasteh/qid-node` may be outdated. If the package is installed, read `node_modules/@keyvanarasteh/qid-node/docs/` first; it matches the installed version.

## Rules that bite

- Use `signInWithDeviceCode` (RFC 8628) for CLI agents; never commit tokens to files in a repository.
- `createCookieSessionStore` requires a 32-byte secret for AES-256-GCM sealing.

## Package

- **Version:** `0.2.0` (`https://npm.pkg.github.com`)
- **Runtimes:** Node 22+, Bun

## Exports

| Symbol | Purpose |
|---|---|
| `createNodeQidHelper(config)` | Server/CLI lifecycle helper wrapping `createQidSessionHelper` |
| `createFileSessionStore(filePath)` | File-backed `QidSessionStore` (CLI / desktop tools) |
| `createCookieSessionStore(opts)` | AES-256-GCM sealed HttpOnly cookie `QidSessionStore` (`role`, `permissions`, `acr`) |
| `sealSessionCookie` / `unsealSessionCookie` | Low-level AES-256-GCM cookie sealing |
| `authenticateBearerRequest` | Verifies `Authorization: Bearer` `at+jwt` |
| `signInWithDeviceCode` | RFC 8628 CLI device authorization flow |
| `hasRole` / `hasPermission` | RBAC helpers |
