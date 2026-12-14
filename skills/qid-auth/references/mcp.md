# @keyvanarasteh/qid-mcp

> Source: https://id.qrofessor.com/docs/agents/packages/mcp.md
> Package: @keyvanarasteh/qid-mcp 0.2.0
> Last changed: 2026-12-15

STOP. Your knowledge of `@keyvanarasteh/qid-mcp` may be outdated. If the package is installed, read `node_modules/@keyvanarasteh/qid-mcp/docs/` first; it matches the installed version.

## Rules that bite

- Always publish RFC 9728 protected resource metadata pointing at `https://id.qrofessor.com` and return `WWW-Authenticate` via `buildMcpAuthChallenge` on `401`.
- Enforce `MFA_ACR` (`'urn:qid:acr:mfa'`) for write scopes in `verifyMcpRequest`.

## Package

- **Version:** `0.2.0` (`https://npm.pkg.github.com`)

## Exports

| Symbol | Purpose |
|---|---|
| `createProtectedResourceMetadata(config)` | Builds RFC 9728 `/.well-known/oauth-protected-resource` JSON |
| `protectedResourceMetadataResponse(config)` | Returns `Response` with `application/json` |
| `verifyMcpRequest(request, config)` | Verifies Bearer `at+jwt` (`aud`, `requiredScopes`, optional `MFA_ACR` for write scopes) |
| `buildMcpAuthChallenge(opts)` | Builds `WWW-Authenticate: Bearer resource_metadata=...` header |
| `defaultMetadataUrlForResource(resource)` | Computes `/.well-known/oauth-protected-resource` URL |
| `MFA_ACR` | `'urn:qid:acr:mfa'` |
