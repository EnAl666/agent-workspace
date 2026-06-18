# Claude Code AMA Localization Pack

This folder is a portable backup package for teaching Claude Code how to support urgent multilingual AMA work for Ragnarok: The New World.

It does not replace the Codex skills. It mirrors the current AMA workflow and points Claude Code to the same RO terminology index used by Codex.

## What To Read First

1. `CLAUDE.md`
2. `AMA_WORKFLOW.md`
3. `TERMINOLOGY_LOOKUP.md`

For a new Claude Code thread, paste the starter prompt from `PROMPT_TEMPLATE.md`.

## Main Termbase

This package includes a termbase snapshot in:

`D:\PM文件\Codex\handoff\claude-code-ama-localization\terms`

Use the packaged SQLite search index:

`D:\PM文件\Codex\handoff\claude-code-ama-localization\terms\ro_search_index_current.sqlite`

Use the helper script:

```powershell
python "D:\PM文件\Codex\handoff\claude-code-ama-localization\scripts\query_ro_terms.py" "Mimic Chest" "Gold Heist"
```

## Important Principles

- Query only relevant terms.
- Do not load the full `ro_terms_normalized_current.jsonl` into the model context.
- Convert foreign-language player questions into internal Chinese first.
- Translate Chinese official answers into player-facing target languages only after the answer exists.
- Never invent official commitments.

## Maintained Source

Codex skill source:

`D:\PM文件\Codex\skills\ama-localization\SKILL.md`

Global Codex installed copy:

`C:\Users\micdo\.codex\skills\ama-localization\SKILL.md`
