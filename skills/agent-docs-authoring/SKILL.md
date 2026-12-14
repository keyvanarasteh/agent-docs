---
name: agent-docs-authoring
description: Author, structure, and validate docs and skills in keyvanarasteh/agent-docs. Use when adding or editing docs/*.md, links.yaml, sections, v1 aliases, or skills/ in the Q-ID documentation catalog.
metadata:
  version: "0.2.0"
---

# agent-docs-authoring

## Do not trust your memory

Always read `AGENTS.md` and `docs/guides/agent-docs.md` in this repository before editing docs or skills.

## Routing table

Load at most 2 files; never load the whole folder.

### Always load

| File | What it covers |
|---|---|
| [../../AGENTS.md](../../AGENTS.md) | Repo rules, frontmatter requirements, and build/lint commands |
| [../../docs/guides/agent-docs.md](../../docs/guides/agent-docs.md) | Adding docs, linking external public repos, and public vs private boundaries |

### Load by situation

| Task | Where to look |
|---|---|
| Editing doc generator or YAML parser | `tools/build.mjs` in this repository |
| Checking lint rules or secret patterns | `tools/lint.mjs` in this repository |

## Authoring rules

1. **Frontmatter:** every `docs/*.md` needs `title`, `description` (one sentence, `<= 250` chars), and `use_cases` (optional on `_index.md` categories).
2. **Package docs (`docs/packages/*.md`):** must start with a `STOP.` line and include `## Rules that bite`.
3. **Sections & aliases:** declare `sections:` with exact headings matching the file; keep v1 slugs in `aliases:` so old URLs redirect `301`.
4. **Public vs private:** never put `visibility: private`, tokens, or private repo paths in `keyvanarasteh/agent-docs`; private docs belong only in `keyvanarasteh/agent-docs-private`.
5. **Verify before commit:** run `node tools/build.mjs && node tools/lint.mjs` (and `node tools/build.mjs --check`).
