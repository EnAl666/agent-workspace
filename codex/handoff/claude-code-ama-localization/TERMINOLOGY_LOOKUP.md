# Terminology Lookup

## Current Files

Daily AMA work should use the packaged snapshot:

- `D:\PM文件\Codex\handoff\claude-code-ama-localization\terms\ro_search_index_current.sqlite`
- `D:\PM文件\Codex\handoff\claude-code-ama-localization\terms\ro_terms_normalized_current.jsonl`
- `D:\PM文件\Codex\handoff\claude-code-ama-localization\terms\ro_term_stats_current.md`
- `D:\PM文件\Codex\handoff\claude-code-ama-localization\terms\ro_term_layer_rules_current.json`

Fallback source, if the packaged snapshot is missing:

- `D:\PM文件\Codex\memory\terms\ro_search_index_current.sqlite`
- `D:\PM文件\Codex\memory\terms\ro_terms_normalized_current.jsonl`

Prefer the SQLite index for lookup. Use JSONL only for special offline processing.

## SQLite Schema

Table: `terms`

Important columns:

- `source_row`
- `key`
- `zh`
- `en`
- `th`
- `id`
- `draft_layer`
- `has_placeholder`
- `looks_long_text`

Common `draft_layer` values:

- `entity`
- `skill_combat`
- `ui_system`
- `cosmetic_social`
- `map_feature`
- `quest_dialog`
- `candidate_core`
- `achievement_collectible`
- `feature_event`
- `life_food`

For AMA support, usually prioritize:

1. `ui_system`
2. `feature_event`
3. `entity`
4. `map_feature`
5. `skill_combat`

But use context over layer when a match is clearly correct.

## Lookup Command

```powershell
python "D:\PM文件\Codex\handoff\claude-code-ama-localization\scripts\query_ro_terms.py" "Private Farming Dungeon" "Stamina" "Elite Monster"
```

The helper searches exact and fuzzy matches in `zh`, `en`, `th`, and `id`.

## How To Decide

- If exact match exists, prefer it.
- If multiple matches exist, choose the one whose `key` and `draft_layer` match the task context.
- If a player uses an English activity name, check whether it maps to a Chinese activity name.
- If no reliable match exists, keep the original term in parentheses and explain uncertainty.
- For reward/item lists, preserve item order and quantity exactly.
- For player questions, Chinese internal understanding should prioritize clarity over literal wording.

## Known Examples

- `Mimic Chest` / `Mimic Chests` -> `邪恶宝箱`
- `Gold Heist` -> `掠金大盗`
- `Elite Monster` -> `精英怪`
- `Mini Boss` -> `迷你首领`
- `Guild` -> `公会`
- `Guild League` -> `公会联赛`
- `Guild Pre-Creation` -> `公会预创建`
- `Adventurer` -> `冒险者`
- `Royal Gear` -> `王装`
- `Special Skill` -> `特技`
- `Card Fusion` -> `卡片融合`
- `Daily Hearty Meal` -> `每日爱心料理`
- `Kafra Blind Box` -> `卡普拉盲盒`

## Caution

The termbase contains unresolved conflicts. Do not treat every fuzzy match as mandatory. For ambiguous words such as `ribbon`, `thief`, `training`, `farming`, or `upgrade`, inspect context and mark uncertainty when needed.
