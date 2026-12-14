# Q-ID Concepts

> Source: https://id.qrofessor.com/docs/agents/qid.md
> Package: Q-ID Issuer
> Last changed: 2026-12-15

## Q-ID Overview

STOP. Your knowledge of Q-ID endpoints, scopes, or SDK exports may be outdated. Always fetch the current docs from `https://id.qrofessor.com/llms.txt` before writing Q-ID auth code.

## Issuer & Endpoints

- **Issuer:** `https://id.qrofessor.com`
- **OIDC Discovery:** `https://id.qrofessor.com/.well-known/openid-configuration`
- **OAuth Metadata (RFC 8414):** `https://id.qrofessor.com/.well-known/oauth-authorization-server`
- **JWKS:** `https://id.qrofessor.com/jwks.json`
- **Docs Index:** `https://id.qrofessor.com/llms.txt`

## Consumer AGENTS.md Snippet

Add this to any Cloudflare Worker, SvelteKit, Astro, Node, or `tgcloud` repo's `AGENTS.md`:

````markdown
## Q-ID auth

STOP. Your knowledge of Q-ID and the @keyvanarasteh/qid-* packages may be outdated.
Before writing auth code:

1. If a qid package is installed, read `node_modules/@keyvanarasteh/qid-<pkg>/docs/` first:
   it matches the installed version.
2. Otherwise fetch https://id.qrofessor.com/llms.txt, or use the MCP server
   `https://id.qrofessor.com/mcp/docs`: call `list-sections` first, then `get-documentation`
   for every relevant path in one call, then `qid-config-check` until it reports no problems.
3. Skill: `npx skills add keyvanarasteh/agent-docs --skill qid-auth`.

- If the app checks roles or permissions, read https://id.qrofessor.com/docs/agents/qid/scopes-and-roles.md
- If the app is an MCP server, read https://id.qrofessor.com/docs/agents/packages/mcp.md
- Issuer: https://id.qrofessor.com
````

## Installing Private Packages

Packages live in private GitHub Packages (`https://npm.pkg.github.com`) under `@keyvanarasteh/qid-*`:

```ini
@keyvanarasteh:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${NODE_AUTH_TOKEN}
```

## Scopes, Roles & Permissions

STOP. Never parse JWT payloads without verifying signature, `iss`, `aud`, `exp`, and `typ` via `@keyvanarasteh/qid-verify` or a platform wrapper.

## Token Claims

- **Access Token (`at+jwt`):** `sub`, `iss`, `aud`, `exp`, `iat`, `jti`, `scope`, `client_id`, `role`, `permissions`, `acr`.
- **ID Token:** `sub`, `iss`, `aud`, `exp`, `iat`, `nonce`, `email`, `email_verified`, `name`, `role`, `permissions`, `acr`.

## RBAC Helpers

- `hasRole(claims, allowed)` checks `claims.role` against a string or string array.
- `hasPermission(claims, required, mode?)` checks `claims.permissions` with `'all'` (default) or `'any'`.
- Scopes limit what a client may ask for; `role` and `permissions` in the verified token enforce what the user can do.

## Two-Factor & Step-Up MFA

STOP. Always enforce `minAcr: 'urn:qid:acr:mfa'` on the server/verifier side; requesting `acr_values` alone is only a hint to the authorization endpoint.

## Requesting Step-Up MFA

- Pass `acr_values: 'urn:qid:acr:mfa'` in the `/authorize` request (or use `/auth/qid/step-up` in `qid-sveltekit` / `qid-astro`).
- On resource servers and workers, pass `minAcr: 'urn:qid:acr:mfa'` to `verifyWorkerRequest` or `verifyMcpRequest` (for write scopes).
- Missing or lower `acr` returns `403 insufficient_acr`.
