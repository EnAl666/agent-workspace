---
name: excel-localization
description: Safely inspect, translate, review, and write localization Excel workbooks. Use when the user provides .xlsx/.xls files, asks for Excel translation or proofreading, wants new translation/revision/comment columns, or needs row-aligned multilingual output with Chinese, Thai, Indonesian, Portuguese, Japanese, or Korean text.
---

# Excel Localization

## Core Rules

- Use `openpyxl` for `.xlsx`; do not use CSV/TSV intermediates for multilingual content.
- Never overwrite the source workbook. Write `_reviewed.xlsx`, `_translated.xlsx`, or a clearly requested output path.
- Quote Windows paths and assume paths may contain Chinese characters.
- Inspect structure before writing: sheet, headers, row count, sample rows, empty rows/columns.
- Confirm or infer column mapping before processing. If several columns are plausible, ask one concise question.
- After writing, reopen the output workbook and verify row alignment with 2-3 sample rows.
- Read `D:\PM文件\Codex\memory\terminology.md` before translating or reviewing known project terms.
- Read `D:\PM文件\Codex\memory\collaboration_mode.md` when deciding whether to ask or proceed with defaults.
- For RO project files, also query `D:\PM文件\Codex\memory\terms\ro_search_index_current.sqlite` for relevant game terms before writing target-language cells. Query only relevant terms, not the full termbase.

## Efficient Large-Workbook Review

For proofreading workbooks with 100 or more data rows:

1. Inspect structure once. If the workbook reports an implausible `A1`-only range, use the inspector's dimension-recovery behavior before assuming the file is empty.
2. Run `scripts/excel_screen_review.py` with the source and translation headers. Do not dump every row into context.
3. Read only candidate row numbers and at most 3-5 representative clean rows. Expand scope only when those rows reveal a repeated systemic problem.
4. Query the termbase once with a deduplicated list of user-specified and candidate terms. Avoid historical-workbook scans and web searches unless a consequential formal-name conflict remains unresolved locally.
5. Write all accepted revisions in one pass, then reopen once to verify row alignment, original-column preservation, placeholders, tags, and numbers.

Keep unchanged rows out of review columns unless they need a visible terminology flag. A large workbook is not a reason to produce a large model-context transcript.

## Review Column Defaults

- For proofreading/review tasks, do not overwrite the original translation column by default.
- Add reviewed translation columns such as `reviewed_zhTW`, `en_reviewed`, `th_reviewed`, or `id_reviewed`.
- Add a separate reason/comment column such as `review_comment` explaining each meaningful change.
- For multilingual workbooks, add one reviewed column per target language; keep the original language columns intact.
- If the user asks for a narrow fix, add or use a note column to mark changed rows and reasons instead of silently editing cells.
- Only overwrite source/translation columns when the user explicitly asks for direct replacement.

## Terminology Flags

- If a term is not found in the RO termbase, do not silently natural-translate it as if it were confirmed terminology.
- Add or reuse a note column such as `term_precheck_note`, `terminology_flags`, or `review_comment` for visible flags.
- Use these exact labels in notes and final summaries:
  - `[TERM NOT FOUND]`: no reliable termbase match.
  - `[TERM POSSIBLE MATCH]`: a nearby termbase match exists but the source term differs.
  - `[TERMBASE USED]`: the row was changed to match an exact or clearly reliable termbase entry.
- When the user supplies a corrected source term, re-query the corrected term and update all target languages from the termbase if a match exists.
- If termbase values intentionally keep English in TH/ID/PT/etc., keep the English term exactly. Do not replace it with a natural-language translation.

Example:

```text
[TERM POSSIBLE MATCH] Source says 黑猫头饰, but termbase has 黑猫耳朵 = Black Cat Ears / Black Cat Ears / Black Cat Ears. User confirmed 黑猫耳朵, so targets were updated from termbase.
```

## Bundled Scripts

Use these scripts from this skill folder:

- `scripts/excel_inspect.py`: inspect workbook structure and emit UTF-8 JSON.
- `scripts/excel_screen_review.py`: emit a compact candidate list for large proofreading workbooks without printing the full sheet.
- `scripts/excel_write_review.py`: append translation/revision/comment columns, save a new workbook, and verify sample rows.

Recommended commands:

```powershell
python "D:\PM文件\Codex\skills\excel-localization\scripts\excel_inspect.py" "input.xlsx"
python "D:\PM文件\Codex\skills\excel-localization\scripts\excel_screen_review.py" "input.xlsx" --source-col "原文" --translation-col "繁体"
python "D:\PM文件\Codex\skills\excel-localization\scripts\excel_write_review.py" "input.xlsx" "results.json" --source-col "原文" --translation-col "现译"
```

The `results.json` file should be UTF-8 and contain row-numbered entries. Prefer generating it inside the workspace or a temp directory, then remove it after the task if it is only an intermediate.

## Result JSON Shape

`excel_write_review.py` accepts:

```json
{
  "mode": "review",
  "output_path": "optional-output.xlsx",
  "revision_header": "修订译文",
  "comment_header": "审校备注",
  "translation_header": "译文_TH",
  "entries": [
    {"row": 2, "revision": "...", "comment": "...", "translation": "..."}
  ]
}
```

Use 1-based Excel row numbers. Header row is row 1; data usually starts at row 2.

## Output Summary

When finished, report:

- Output file path.
- Rows inspected and rows written.
- Added column names.
- Verification samples and whether alignment passed.
- Terminology flags, especially `[TERM NOT FOUND]` and `[TERM POSSIBLE MATCH]`, near the top of the summary.
- Any reusable terminology or format rule worth adding to memory.
