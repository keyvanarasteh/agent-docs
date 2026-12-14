# Q-ID (Qrofessor Identity)

STOP. Your knowledge of Q-ID endpoints, scopes, or SDK exports may be outdated. Always fetch the current package doc from `https://id.qrofessor.com/llms.txt` before writing Q-ID auth code.

## Issuer & Endpoints

- **Issuer:** `https://id.qrofessor.com`
- **Discovery:** `https://id.qrofessor.com/.well-known/openid-configuration`
- **JWKS:** `https://id.qrofessor.com/jwks.json`
- **Docs Index:** `https://id.qrofessor.com/llms.txt`

## Consumer `AGENTS.md` Snippet

Add this to any Cloudflare Worker, SvelteKit, Astro, Node, or `tgcloud` repo's `AGENTS.md`:

```markdown
## Q-ID Auth

STOP. Fetch current Q-ID docs before editing auth code:
- Index: https://id.qrofessor.com/llms.txt
- Workers: https://id.qrofessor.com/docs/agents/qid-workers.md
- Telegram Serverless: https://id.qrofessor.com/docs/agents/qid-tgcloud.md
- Issuer: https://id.qrofessor.com
```

## Installing Private Packages

Packages live in private GitHub Packages (`https://npm.pkg.github.com`) under `@keyvanarasteh/qid-*`:

```ini
@keyvanarasteh:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${NODE_AUTH_TOKEN}
```

## Token Claims & RBAC

- **Access Token (`at+jwt`):** `sub`, `iss`, `aud`, `exp`, `iat`, `jti`, `scope`, `client_id`, `role`, `permissions`, `acr`.
- **ID Token:** `sub`, `iss`, `aud`, `exp`, `iat`, `nonce`, `email`, `email_verified`, `name`, `role`, `permissions`, `acr`.
- **Step-up MFA:** pass `acr_values: 'urn:qid:acr:mfa'` or check `minAcr: 'urn:qid:acr:mfa'`.
