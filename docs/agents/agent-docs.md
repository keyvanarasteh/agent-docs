# Agent Docs (`id.qrofessor.com/docs/agents`)

How to add, edit, or link new `AGENTS.md` docs served at `https://id.qrofessor.com/llms.txt` and `https://id.qrofessor.com/docs/agents/<slug>.md` **without opening a PR to `core-api`**.

## Endpoints

| URL | Source in `AGENT_DOCS_REPO` (`keyvanarasteh/agent-docs`) | Content-Type |
|---|---|---|
| `GET /llms.txt` | `docs/agents/llms.txt` | `text/plain; charset=utf-8` |
| `GET /docs/agents` | `docs/agents/index.json` | `application/json; charset=utf-8` |
| `GET /docs/agents/<slug>.md` | `index.json` entry (`repo`/`branch`/`path`) or `docs/agents/<slug>.md` | `text/markdown; charset=utf-8` |

## Add a New Package Doc

1. Create `docs/agents/<slug>.md` in `keyvanarasteh/agent-docs` (keep it short, `AGENTS.md`-style: `STOP.` rule, exports/commands table, hard invariants).
2. Add an entry to `docs/agents/index.json` and a line to `docs/agents/llms.txt`.
3. Commit and push to `keyvanarasteh/agent-docs` (`master`). No `core-api` PR needed.

## Link an External Repo's `AGENTS.md` (e.g. `FW-Invisibles`, `tgcloud`, `cf-*`)

1. Put `AGENTS.md` in that repo (e.g. `keyvanarasteh/my-repo`, branch `main`, path `AGENTS.md`).
2. Add an entry to `docs/agents/index.json`:

```json
{
  "slug": "my-repo",
  "title": "My Repo",
  "description": "Short summary for /llms.txt",
  "repo": "keyvanarasteh/my-repo",
  "branch": "main",
  "path": "AGENTS.md"
}
```

3. Add `- [My Repo](https://id.qrofessor.com/docs/agents/my-repo.md): ...` to `docs/agents/llms.txt` and push `keyvanarasteh/agent-docs`.

## Edit & Cache Behavior

- `AgentDocsController` caches responses in `sys_get_temp_dir()/qid_agent_docs_cache` and sets `Cache-Control: public, max-age=300` (5 minutes).
- `keyvanarasteh/agent-docs` is **public**, so no GitHub token is needed in `core-api`. (If you link a private repo in `index.json`, set a read-only `AGENT_DOCS_TOKEN` in `core-api` `.env`.)
- Env overrides in `core-api`: `AGENT_DOCS_REPO`, `AGENT_DOCS_BRANCH`, `AGENT_DOCS_TOKEN`, `AGENT_DOCS_CACHE_TTL`.
