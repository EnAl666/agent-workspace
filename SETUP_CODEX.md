# Codex Setup Guide

This repo contains reusable Codex workflow assets for localization PM work. A fresh Windows PC or a fresh Codex install can inherit the same daily workflow for `/lang`, Excel localization, AMA support, weekly reports, and RO terminology lookup.

## Use The Codex Folder

Use `codex/` for current Codex assets. Do not mix it with root-level `memory/` or `skills/`, which are Claude Legacy assets unless explicitly migrated.

Important assets:

- `codex/skills/`: Codex skill sources.
- `codex/memory/`: workflow memory and terminology notes.
- `codex/memory/terms/ro_search_index_current.sqlite`: current RO terminology lookup database.
- `codex/scripts/`: helper scripts used by Excel and terminology workflows.

## One-Step Install

Open PowerShell in the repo root and run:

```powershell
.\scripts\install_codex_assets.ps1
```

Default install targets:

```text
<default workspace>\memory
<default workspace>\skills
<default workspace>\scripts
%USERPROFILE%\.codex\skills
```

The default workspace is the same local Codex workspace used on the main PC. The script constructs the Chinese folder name with Unicode character codes so the script itself stays encoding-safe.

If a new PC uses another workspace path, pass it explicitly:

```powershell
.\scripts\install_codex_assets.ps1 -WorkspaceRoot "E:\AgentWorkspace\Codex"
```

The installer copies reusable assets and patches installed skill files so local memory and termbase paths point to the selected `WorkspaceRoot`.

## Verify

After install, check these files exist:

```text
%USERPROFILE%\.codex\skills\lang-localization\SKILL.md
%USERPROFILE%\.codex\skills\excel-localization\SKILL.md
<WorkspaceRoot>\memory\terms\ro_search_index_current.sqlite
```

Then start a new Codex thread and invoke the installed `lang-localization` skill with a short RO reward-list translation. Expected behavior:

- Defaults Chinese game operation text to EN/TH/ID.
- Preserves quantity markers such as `*1`.
- Queries the RO SQLite termbase for item names.
- Keeps visible `[TERM NOT FOUND]`, `[TERM POSSIBLE MATCH]`, and `[TERMBASE USED]` flags when relevant.

## Important `/lang` Rules

The `lang-localization` skill must not only translate visible text. For RO work it should:

- Query only relevant terms from `ro_search_index_current.sqlite`; do not load the whole JSONL termbase into prompt context.
- Split reward and cosmetic text before searching:
  - Full source phrase.
  - Inner display name inside brackets.
  - Embedded item, meme, or RO legacy term.
- Preserve quantity syntax such as `Pet Food*10`.
- Keep bracket symbols and translate display names inside them with termbase values when available.
- Do not infer bracketed custom names from plain meaning if a termbase match exists.
- Do not use Markdown italics in deliverables.

## Updating This Repo

When local Codex skills or memory change:

1. Update files under the local Codex workspace.
2. Sync reusable assets back into `codex/` in this repo.
3. Do not commit project demand files or translated deliverables from `outputs/`.
4. Commit and push.

Keep root-level Claude Legacy assets unchanged unless the user explicitly asks for migration.
