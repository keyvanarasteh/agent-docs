---
name: qid-auth
description: Add Q-ID OpenID Connect / OAuth 2.1 sign-in, token verification, RBAC role/permission checks, and step-up MFA to Cloudflare Workers, tgcloud, SvelteKit, Astro, Node/Bun, Svelte SPA/Tauri, or MCP servers. Use when implementing auth, login, JWT verification, or protected-resource metadata for Qrofessor / id.qrofessor.com.
metadata:
  version: "0.2.0"
---

# qid-auth

## Do not trust your memory

Your knowledge of Q-ID endpoints, scopes, and `@keyvanarasteh/qid-*` exports may be outdated. Before writing auth code, always read:

1. Version-matched docs in `node_modules/@keyvanarasteh/qid-<pkg>/docs/` (when the package is installed).
2. Otherwise `https://id.qrofessor.com/llms.txt`.
3. Or the Docs MCP server at `https://id.qrofessor.com/mcp/docs` (`list-sections` → `get-documentation`).

## Routing table

Load at most 3 reference files per task; never load the whole folder.

### Always load

| File | What it covers |
|---|---|
| [references/concepts.md](references/concepts.md) | Issuer (`https://id.qrofessor.com`), scopes, `at+jwt` & ID token claims, RBAC, step-up MFA (`urn:qid:acr:mfa`) |
| [references/rules-that-bite.md](references/rules-that-bite.md) | Critical invariants across all Q-ID platforms (public clients, `tgcloud` ephemeral rule, JWT verification) |

### Load by situation

| Platform / Task | Reference file |
|---|---|
| Cloudflare Workers | [references/workers.md](references/workers.md) |
| Telegram Serverless (`tgcloud`) | [references/tgcloud.md](references/tgcloud.md) |
| SvelteKit SSR | [references/sveltekit.md](references/sveltekit.md) |
| Astro SSR | [references/astro.md](references/astro.md) |
| Node.js / Bun / CLI | [references/node.md](references/node.md) |
| Svelte 5 SPA / Tauri | [references/svelte.md](references/svelte.md) |
| Core OAuth/OIDC client | [references/core.md](references/core.md) |
| WebCrypto JWT verifier | [references/verify.md](references/verify.md) |
| MCP server (RFC 9728 + Bearer) | [references/mcp.md](references/mcp.md) |

See [references/lookup.md](references/lookup.md) for a one-line index of all references.

## Integration checklist

1. Confirm issuer is `https://id.qrofessor.com`.
2. Ensure public clients (`qid-svelte`, `qid-tgcloud`) never receive `clientSecret`.
3. Verify tokens via `@keyvanarasteh/qid-verify` or the platform wrapper (`at+jwt` for APIs, ID token for login).
4. Enforce `minAcr: 'urn:qid:acr:mfa'` on sensitive or MCP write operations.
5. Run `qid-config-check` until it reports no problems.
