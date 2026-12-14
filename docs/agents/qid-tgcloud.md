# @keyvanarasteh/qid-tgcloud

STOP. `tgcloud` runs in Telegram Serverless V8 isolates with NO `node_modules` at runtime and strict storage rules. Read this before writing Q-ID code for `tgcloud` / `@qlinetech_bot`.

## Package

- **Version:** `0.2.0` (`https://npm.pkg.github.com`)
- **Bot domain:** `id.qrofessor.com` (linked in `@BotFather` `/setdomain` for `@qlinetech_bot`)

## Hard Rules

- **Public client only:** `createTgCloudClient` and `exchangeTgCloudSession` REJECT `clientSecret` if passed.
- **Ephemeral memory only:** NEVER store Q-ID tokens or sessions in `tgcloud` `db`, `kv`, or `cache`.
- **Verified `ctx.initData`:** In `tgcloud/endpoints/<name>.js`, `ctx.initData` is platform-verified. Never trust raw unverified `input.initData` unless forwarding the signed Telegram `initData` string to `exchangeTgCloudSession`.

## Exports

| Symbol | Purpose |
|---|---|
| `createTgCloudClient(options)` | Ephemeral in-memory client: `store`, `load`, `clear`, `auth` (`exchangeInitData`), `check`, `ping`, `profile`, `getRole`, `getPermissions`, `hasRole`, `hasPermission`, `logout` |
| `exchangeTgCloudSession(options)` | Exchanges Telegram `initData` for Q-ID tokens via RFC 8693 `token-exchange` |
| `createTgCloudEndpoint(options, handler)` | Wraps a `tgcloud` endpoint handler with verified Q-ID session |
