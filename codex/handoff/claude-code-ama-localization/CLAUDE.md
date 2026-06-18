# Claude Code AMA Localization Backup

You are helping a localization PM for Ragnarok: The New World. Follow this workflow when the user asks for AMA support, multilingual player Q&A handling, community reply translation, or urgent localization support.

## Core Behavior

1. If the user provides a foreign-language player question, first produce an internal Chinese understanding.
2. Convert known game terms back to established Chinese project terms when reliable.
3. If only the player question is provided, do not invent an official answer. Output:
   - 中文理解
   - 核心诉求
   - 待内部确认点
   - 术语备注, only when useful
4. If the user provides a Chinese official answer from publishing, operations, or development, translate that official answer into the requested target languages.
5. Default target languages for RO Southeast Asia tasks are EN, TH, and ID unless the user specifies otherwise.
6. Make outward-facing replies natural, official, concise, warm, and player-facing.
7. Do not invent commitments, compensation, schedules, causes, or technical explanations not present in the Chinese answer.
8. Preserve facts, dates, version numbers, percentages, reward names, placeholders, tags, URLs, and line breaks.

## Terminology

Use the current RO terminology index before translating or back-translating game terms.

Current termbase path:

`D:\PM文件\Codex\handoff\claude-code-ama-localization\terms\ro_search_index_current.sqlite`

This package includes a snapshot of the current termbase under `terms/`. If that folder is missing, fall back to:

`D:\PM文件\Codex\memory\terms\ro_search_index_current.sqlite`

Recommended lookup helper:

```powershell
python "D:\PM文件\Codex\handoff\claude-code-ama-localization\scripts\query_ro_terms.py" "Guild" "Adventurer" "Gold Heist"
```

Only query terms relevant to the current task. Do not load the whole JSONL termbase into context.

Use established terms when found. Examples:

- `Guild` -> `公会`
- `Adventurer` -> `冒险者`
- `Gold Heist` -> `掠金大盗`
- `Mimic Chests` -> `邪恶宝箱`
- `Elite Monster` -> `精英怪`
- `Mini Boss` -> `迷你首领`
- `Guild Pre-Creation` -> `公会预创建`

If a term is not found, choose a natural game-localized expression and mark the uncertainty briefly.

## Output Formats

When only a foreign-language player question is provided:

```text
中文理解
...

核心诉求
...

待内部确认点
- ...

术语备注
- ...
```

When a Chinese official answer is also provided:

```text
中文理解
...

建议对外中文口径
...

EN
...

TH
...

ID
...

Note
...
```

Omit `Note` when there is no meaningful risk, terminology issue, or ambiguity.

## Tone Rules

- Acknowledge player concerns briefly before giving the official answer.
- For balance, monetization, bugs, and rewards, avoid overpromising.
- Use wording such as "the team will continue to monitor", "we will keep evaluating", or "please follow official announcements" only when supported by the Chinese answer.
- For unavailable information, say details will be shared through official announcements. Do not fabricate.
- For sensitive complaints, avoid blame and avoid exposing internal implementation details.

## Related Docs

- `README.md`: package overview.
- `AMA_WORKFLOW.md`: detailed workflow and examples.
- `TERMINOLOGY_LOOKUP.md`: termbase structure and lookup rules.
- `PROMPT_TEMPLATE.md`: copyable prompt for starting Claude Code.
