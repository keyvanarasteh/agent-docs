# @keyvanarasteh/qid-node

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
