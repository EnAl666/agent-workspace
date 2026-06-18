# RO Term Layering Scan

## Source

- File: `D:\PM文件\RO梦罗克\东南亚需求\RO世界_筛选术语0605.xlsx`
- Physical rows scanned until stop: 25509
- Effective non-empty term rows: 25008
- Unique Key prefixes/configs: 272
- Unique Chinese source terms: 18516

## Blank Translation Counts

- Blank EN: 0
- Blank TH: 544
- Blank ID: 1057

## Text/Format Signals

- Long or sentence-like zh rows: 252
- Rows with placeholders/tags: 24

## Draft Layer Distribution

- entity: 12147
- skill_combat: 4249
- candidate_core: 3809
- ui_system: 3414
- quest_dialog: 1192
- feature_event: 197

## Top 30 Key Prefixes

- ItemConfig: 5623 (entity)
- SkillConfigTable: 2023 (skill_combat)
- BuffConfigTable: 1724 (skill_combat)
- AvatarSubpartConfig: 1159 (entity)
- MonsterConfig: 1140 (entity)
- EquipConfig: 968 (entity)
- JumpTableConfig: 958 (ui_system)
- ClothingItemConfig: 662 (entity)
- NpcConfig: 577 (entity)
- DialogueRoConfig: 562 (quest_dialog)
- FurnitureConfig: 519 (entity)
- AchievementConfig: 479 (candidate_core)
- FieldConfigTable: 423 (ui_system)
- FunctionTableConfig: 361 (ui_system)
- TaskConfig: 344 (quest_dialog)
- EquipSuitConfig: 344 (entity)
- AttributeConfig: 334 (candidate_core)
- MapConfig: 271 (candidate_core)
- Affix: 247 (candidate_core)
- SceneAreaConfig: 239 (candidate_core)
- LuckyFurnitureConfig: 224 (entity)
- SceneConfig: 223 (candidate_core)
- TitleConfig: 212 (entity)
- ColourConfig: 192 (candidate_core)
- EnchantGroupConfigTable: 171 (ui_system)
- DungeonsConfig: 159 (candidate_core)
- MonsterSkillDetailsConfig: 157 (skill_combat)
- TreasuredCollectionSetConfig: 150 (candidate_core)
- SummonConfigTable: 133 (skill_combat)
- ObtainingPathNewConfig: 127 (candidate_core)

## Conflict Signals

- Chinese terms with multiple translations in at least one target language: 1637

## Generated Files

- prefix_stats: `D:\PM文件\Codex\memory\terms\ro_prefix_stats.xlsx`
- prefix_samples: `D:\PM文件\Codex\memory\terms\ro_config_prefix_samples.xlsx`
- conflicts: `D:\PM文件\Codex\memory\terms\ro_conflicts.xlsx`
- normalized_jsonl: `D:\PM文件\Codex\memory\terms\ro_terms_normalized.jsonl`
- search_index: `D:\PM文件\Codex\memory\terms\ro_search_index.sqlite`
- draft_rules: `D:\PM文件\Codex\memory\terms\ro_term_layer_rules_draft.json`

## Review Recommendation

1. Review `ro_config_prefix_samples.xlsx` first, especially high-count prefixes and `candidate_core` rows.
2. Review `ro_conflicts.xlsx` next; prioritize repeated Chinese terms with divergent EN/TH/ID.
3. After prefix-layer review, promote confirmed high-frequency names/features into a small core term layer.