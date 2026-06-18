# Codex Workspace Assets

This folder stores the reusable Codex-era assets for localization PM work.

It is intentionally separated from the legacy Claude Code folders at the repository root, so older `memory/` and `skills/` content remains unchanged.

## Structure

```text
codex/
  memory/      Codex memory, collaboration notes, project workbench, and RO terminology layers
  skills/      Codex skills such as lang-localization, excel-localization, AMA, weekly report, and newsletter
  handoff/     Claude Code backup packages and prompts derived from Codex workflows
```

## Included

- Codex skill sources and supporting scripts/references.
- RO terminology current baseline and versioned snapshots.
- AMA localization handoff pack for Claude Code, including a packaged termbase snapshot and query script.
- Lightweight workflow memory used by Codex.

## Excluded

- `outputs/` translation deliverables.
- Source demand files from project folders.
- Temporary test folders and one-off task artifacts.

## Current RO Termbase

Daily work should use:

```text
codex/memory/terms/ro_search_index_current.sqlite
codex/memory/terms/ro_terms_normalized_current.jsonl
codex/memory/terms/ro_term_layer_rules_current.json
codex/memory/terms/ro_term_stats_current.md
```

The current baseline is noted in `codex/memory/terms/README.md`.

## Notes For Future Agents

- Do not load the full terminology JSONL into prompt context.
- Query the SQLite index for relevant terms only.
- Keep `[TERM NOT FOUND]`, `[TERM POSSIBLE MATCH]`, and `[TERMBASE USED]` flags visible in localization summaries.
- Do not mix this folder with root-level Claude Legacy assets unless the user explicitly asks for migration.
