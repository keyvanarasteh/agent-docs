---
title: "@keyvanarasteh/qid-tgcloud"
description: Telegram Serverless (tgcloud) ephemeral Q-ID client and initData token exchange.
use_cases: authenticate Telegram Mini App or bot endpoints in tgcloud, exchange verified initData for Q-ID tokens
aliases: [qid-tgcloud]
---

STOP. Your knowledge of `@keyvanarasteh/qid-tgcloud` may be outdated. If the package is installed, read `node_modules/@keyvanarasteh/qid-tgcloud/docs/` first; it matches the installed version.

## Rules that bite

- **Public client only:** `createTgCloudClient` and `exchangeTgCloudSession` REJECT `clientSecret` if passed.
- **Ephemeral memory only:** NEVER store Q-ID tokens or sessions in `tgcloud` `db`, `kv`, or `cache`.
- **Verified `ctx.initData`:** In `tgcloud/endpoints/<name>.js`, `ctx.initData` is platform-verified. Never trust raw unverified `input.initData` unless forwarding the signed Telegram `initData` string to `exchangeTgCloudSession`.

## Package

- **Version:** `0.2.0` (`https://npm.pkg.github.com`)
- **Bot domain:** `id.qrofessor.com` (linked in `@BotFather` `/setdomain` for `@qlinetech_bot`)

## Exports

| Symbol | Purpose |
|---|---|
| `createTgCloudClient(options)` | Ephemeral in-memory client: `store`, `load`, `clear`, `auth` (`exchangeInitData`), `check`, `ping`, `profile`, `getRole`, `getPermissions`, `hasRole`, `hasPermission`, `logout` |
| `exchangeTgCloudSession(options)` | Exchanges Telegram `initData` for Q-ID tokens via RFC 8693 `token-exchange` |
| `createTgCloudEndpoint(options, handler)` | Wraps a `tgcloud` endpoint handler with verified Q-ID session |
