# @keyvanarasteh/qid-node

> Source: https://id.qrofessor.com/docs/agents/packages/node.md
> Package: @keyvanarasteh/qid-node 0.2.0
> Last changed: 2026-12-15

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
