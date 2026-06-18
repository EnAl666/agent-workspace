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

- entity: 10285
- skill_combat: 4249
- ui_system: 3321
- cosmetic_social: 2623
- candidate_core: 1248
- map_feature: 1096
- quest_dialog: 1082
- achievement_collectible: 753
- feature_event: 193
- life_food: 158

## Top 30 Key Prefixes

- ItemConfig: 5623 (entity)
- SkillConfigTable: 2023 (skill_combat)
- BuffConfigTable: 1724 (skill_combat)
- AvatarSubpartConfig: 1159 (cosmetic_social)
- MonsterConfig: 1140 (entity)
- EquipConfig: 968 (entity)
- JumpTableConfig: 958 (ui_system)
- ClothingItemConfig: 662 (cosmetic_social)
- NpcConfig: 577 (entity)
- DialogueRoConfig: 562 (quest_dialog)
- FurnitureConfig: 519 (entity)
- AchievementConfig: 479 (achievement_collectible)
- FieldConfigTable: 423 (ui_system)
- FunctionTableConfig: 361 (ui_system)
- TaskConfig: 344 (quest_dialog)
- EquipSuitConfig: 344 (entity)
- AttributeConfig: 334 (candidate_core)
- MapConfig: 271 (map_feature)
- Affix: 247 (candidate_core)
- SceneAreaConfig: 239 (map_feature)
- LuckyFurnitureConfig: 224 (entity)
- SceneConfig: 223 (map_feature)
- TitleConfig: 212 (entity)
- ColourConfig: 192 (cosmetic_social)
- EnchantGroupConfigTable: 171 (ui_system)
- DungeonsConfig: 159 (map_feature)
- MonsterSkillDetailsConfig: 157 (skill_combat)
- TreasuredCollectionSetConfig: 150 (achievement_collectible)
- SummonConfigTable: 133 (skill_combat)
- ObtainingPathNewConfig: 127 (map_feature)

## Conflict Signals

- Chinese terms with multiple translations in at least one target language: 1637

## Generated Files

- prefix_stats: `D:\PM文件\Codex\memory\terms\ro_prefix_stats_v2.xlsx`
- prefix_samples: `D:\PM文件\Codex\memory\terms\ro_config_prefix_samples_v2.xlsx`
- conflicts: `D:\PM文件\Codex\memory\terms\ro_conflicts_v2.xlsx`
- normalized_jsonl: `D:\PM文件\Codex\memory\terms\ro_terms_normalized_v2.jsonl`
- search_index: `D:\PM文件\Codex\memory\terms\ro_search_index_v2.sqlite`
- draft_rules: `D:\PM文件\Codex\memory\terms\ro_term_layer_rules_draft_v2.json`

## Review Recommendation

1. Review `ro_config_prefix_samples.xlsx` first, especially high-count prefixes and `candidate_core` rows.
2. Review `ro_conflicts.xlsx` next; prioritize repeated Chinese terms with divergent EN/TH/ID.
3. After prefix-layer review, promote confirmed high-frequency names/features into a small core term layer.