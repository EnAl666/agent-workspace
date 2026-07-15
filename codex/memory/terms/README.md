# RO Term Layers

Current baseline: `v3`.

Use these current files for daily `/lang` terminology precheck:

- `ro_prefix_stats_current.xlsx`
- `ro_config_prefix_samples_current.xlsx`
- `ro_term_layer_rules_current.json`
- `ro_terms_normalized_current.jsonl`
- `ro_search_index_current.sqlite`
- `ro_term_stats_current.md`

Keep versioned files such as `_v3` as snapshots. Update the `current` copies only after the user confirms a new layering baseline.

## Manual Core Overlay

The user-confirmed offline/KOL interpreting preparation terms are stored as a manual core overlay:

- `ro_interpreting_core_terms.xlsx`
- `ro_interpreting_core_terms.jsonl`
- SQLite table in `ro_search_index_current.sqlite`: `manual_interpreting_core_terms`

Use this overlay first for offline interpreting, KOL communication, player interview, AMA, and spoken briefing preparation:

- `interpreting_core`: user-trimmed quick core terms, highest priority.
- `interpreting_standard`: broader interpreting prep terms, useful when there is more preparation time.

Do not overwrite the original `terms.draft_layer` with this overlay. The automatic layers remain useful for general `/lang` and Excel localization; this manual overlay records the user's curated priority.

## Manual Confirmed Terms Overlay

User-confirmed and session-confirmed terminology corrections are stored in:

- `ro_manual_terms.xlsx`
- `ro_manual_terms.jsonl`
- SQLite table in `ro_search_index_current.sqlite`: `manual_terms`

For `/lang`, Excel localization, AMA, and other RO work, `manual_terms` has the highest terminology priority and overrides conflicting values in the automatically generated `terms` table. This overlay is maintained separately so that rebuilding the automatic term layers does not erase later confirmations.
