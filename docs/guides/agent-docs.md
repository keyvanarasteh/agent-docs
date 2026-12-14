---
title: Agent Docs Guide
description: How to add, edit, or link AGENTS.md docs in keyvanarasteh/agent-docs without a core-api PR.
use_cases: add a new package doc, link an external repo AGENTS.md, understand public vs private doc rules
aliases: [agent-docs]
---

STOP. Never add `visibility: private`, `permission:`, or any token/secret to `keyvanarasteh/agent-docs`. Public fetches send **no** GitHub token (`AGENT_DOCS_TOKEN` is deprecated and ignored).

## Add or Edit a Doc

1. Add or edit a markdown file under `docs/` (for example `docs/packages/<pkg>.md` or `docs/guides/<topic>.md`) with valid YAML frontmatter (`title`, `description <= 250 chars`, `use_cases`).
2. Package docs under `docs/packages/` must include a `STOP.` line and a `## Rules that bite` section.
3. Run `node tools/build.mjs && node tools/lint.mjs` to regenerate `dist/` (`index.json`, `llms.txt`, `llms-full.txt`) and validate links and schemas.
4. Commit and push to `keyvanarasteh/agent-docs` (`master`). No `core-api` PR is needed.

## Link an External Public Repo

1. Add `AGENTS.md` to a **public** repository in `AGENT_DOCS_PUBLIC_REPOS`.
2. Add an entry to `links.yaml` (`id`, `path`, `title`, `description`, `use_cases`, `repo`, `branch`, `file`).
3. Run `node tools/build.mjs && node tools/lint.mjs` and push `keyvanarasteh/agent-docs`.

## Private Docs

Private docs and runbooks live exclusively in `keyvanarasteh/agent-docs-private` and require a Q-ID Bearer token with `docs.private.read` permission.
