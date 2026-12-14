---
title: "@keyvanarasteh/qid-sveltekit"
description: SvelteKit createQidHandle hooks, /auth/* routes, and RBAC session checks.
use_cases: add Q-ID server-side auth hooks and /auth/qid routes to a SvelteKit app
aliases: [qid-sveltekit]
---

STOP. Your knowledge of `@keyvanarasteh/qid-sveltekit` may be outdated. If the package is installed, read `node_modules/@keyvanarasteh/qid-sveltekit/docs/` first; it matches the installed version.

## Rules that bite

- Use `createQidHandle` in `src/hooks.server.ts` instead of hand-rolling OAuth callback or session cookie routes.
- Always configure a strong 32+ byte cookie encryption secret for sealed HttpOnly cookies.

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
