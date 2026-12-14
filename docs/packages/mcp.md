---
title: "@keyvanarasteh/qid-mcp"
description: MCP server RFC 9728 protected resource metadata and Bearer at+jwt verification.
use_cases: protect a Model Context Protocol (MCP) server with Q-ID Bearer auth and RFC 9728 metadata
aliases: [qid-mcp]
---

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
