# @keyvanarasteh/qid-mcp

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
