---
title: Q-ID Overview
description: Q-ID OpenID Connect / OAuth 2.1 issuer, discovery endpoints, package registry setup, and consumer AGENTS.md snippet.
use_cases: configure Q-ID issuer endpoints, install private @keyvanarasteh/qid-* packages, add Q-ID instructions to a repo AGENTS.md
sections:
  - id: issuer-endpoints
    heading: Issuer & Endpoints
    use_cases: OIDC discovery, JWKS, and docs URLs for Q-ID
  - id: consumer-snippet
    heading: Consumer AGENTS.md Snippet
    use_cases: copy-paste Q-ID instructions into an app repo AGENTS.md
  - id: installing-packages
    heading: Installing Private Packages
    use_cases: configure .npmrc for GitHub Packages @keyvanarasteh/qid-*
---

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
