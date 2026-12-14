# @keyvanarasteh/qid-sveltekit

STOP. Use `createQidHandle` in `src/hooks.server.ts` instead of hand-rolling OAuth callback or session cookie routes.

## Package

- **Version:** `0.2.0` (`https://npm.pkg.github.com`)

## Exports & Routes

`createQidHandle(options)` populates `event.locals.qid` and `event.locals.qidHandlers`, and handles:

| Route (under `basePath`, default `/auth/qid`) | Purpose |
|---|---|
| `GET ${base}` | Redirects to Q-ID `/authorize` (PKCE + state + nonce) |
| `GET ${base}/callback` | Exchanges code, verifies ID token, seals HttpOnly cookie |
| `POST ${base}/logout` | Clears cookie and redirects to RP-initiated logout |
| `POST ${base}/backchannel-logout` | Verifies `logout+jwt` |
| `GET ${base}/session` | Returns current session / RBAC check JSON |
| `GET ${base}/ping` | Introspects active token |
| `GET ${base}/profile` | Returns cached `/userinfo` profile |
| `GET ${base}/step-up` | Initiates MFA step-up (`urn:qid:acr:mfa`) |
