---
name: lang-localization
description: Translate, proofread, polish, and advise on mobile game localization text. Use when the user pastes text for EN/TH/ID/PT translation, asks to review existing translations, requests slogan or UI copy localization, asks for naming ideas, or asks cultural/market fit questions for Thailand, Indonesia, Brazil/Portuguese, or Southeast Asia English.
---

# Lang Localization

## Workflow

1. Classify the request as translation, review, polishing, naming, cultural consultation, or communication copy.
2. If the target language is missing, default to Chinese -> EN/TH/ID when the source is Chinese and the context is mobile game operations or announcements.
3. Read `D:\PM文件\Codex\memory\terminology.md` when the text contains game feature names, known RO terms, or terminology consistency questions.
4. Read `D:\PM文件\Codex\memory\collaboration_mode.md` when the user asks for daily ad-hoc support, tone choice, or workflow guidance.
5. If the target language or market still cannot be inferred, ask one concise question.
6. Preserve game markup exactly:
   - Keep HTML/custom tags such as `<Red>text</>` and translate only human-readable inner text.
   - Keep placeholders such as `{name}`, `%s`, `%d`, `$var`, and escaped sequences unchanged.
   - Keep bracket symbols and translate human-readable content inside them.
7. Match the user's requested format. If none is given:
   - Short text: group by target language with clear headings.
   - Long line-by-line review: use aligned rows or compact review blocks.
8. If the source has line breaks, preserve corresponding line breaks in the output and mark each intentional break with `<br>`.

## Terminology Precheck

For RO project work, run a lightweight terminology precheck before translating or revising game terms:

- Prefer `D:\PM文件\Codex\memory\terms\ro_search_index_current.sqlite` for current RO terms. Query only terms relevant to the task; do not load the full termbase.
- Search both the user's original term and any corrected term supplied later. When the user corrects a source term, re-query the corrected term before changing target languages.
- For reward lists, item names, cosmetic names, titles, avatar frames, headwear, and any text using brackets or middle dots, split the term before searching:
  - Search the full source phrase, e.g. `定制头像框【共创企划家】`, `称号·向企划抛出枯树枝`.
  - Search the inner display name separately, e.g. `共创企划家`, `向企划抛出枯树枝`.
  - Search embedded item or meme terms separately, e.g. `枯树枝`, `黑猫耳朵`.
  - If the outer category is generic but the bracketed name has a termbase match, translate the outer category normally and use the termbase value inside the brackets. Example: `定制称号【向企划抛出枯树枝】*1` -> `Custom Title [Extending the Dead Branch]*1` / `ฉายาสั่งทำพิเศษ [ปา Dead Branch ใส่ทีมงาน]*1` / `Gelar Kustom [Melempar Dead Branch ke Developer]*1`.
  - Do not infer bracketed custom names from plain meaning when a termbase match exists.
- If an exact or clearly reliable termbase match exists, use the termbase values for all available target languages. Do not semantically translate TH/ID/PT/etc. when the termbase keeps the English item name.
- If the termbase has no match, use a prominent flag in the response:

```text
[TERM NOT FOUND]
中文: 黑猫头饰
Proposed: Black Cat Headwear / เครื่องประดับหัวแมวดำ / Aksesori Kepala Kucing Hitam
Action: 请确认正式术语；未确认前不要当作项目术语沉淀。
```

- If a nearby match is found but the source term differs, use a prominent flag:

```text
[TERM POSSIBLE MATCH]
User term: 黑猫头饰
Termbase match: 黑猫耳朵 = Black Cat Ears / Black Cat Ears / Black Cat Ears
Action: 按用户确认后的“黑猫耳朵”使用术语库译法。
```

- In final summaries for Excel or delivery files, always mention unresolved `[TERM NOT FOUND]` and `[TERM POSSIBLE MATCH]` items near the top, not hidden in prose.

## Review Output

For translation review on pasted text, use this compact shape:

```text
【原文】...
【现译】...
【问题】自然度 / 术语 / 格式 / 语义
【修订】...
```

For translation review in Excel or table-like files:

- Do not overwrite the original translation column by default.
- Add a reviewed-translation column next to the original translation, e.g. `reviewed_zhTW`, `en_reviewed`, `th_reviewed`, or `id_reviewed`.
- Add a separate reason/comment column, e.g. `review_comment`, explaining what changed and why.
- For multilingual files, add one reviewed column per target language and keep comments concise enough to filter or send to translators.
- Only modify the original translation column when the user explicitly asks for direct overwrite.

Leave rows with no meaningful issue unforced; do not invent problems to fill space.

## Large Excel Review Efficiency

For Excel proofreading with 100 or more data rows, keep the language pass candidate-driven:

- Do not print, read, or copy the full workbook into model context.
- Screen first for placeholder/tag/number mismatches, unusual length changes, duplicate-source variants, terminology/case inconsistencies, and user-specified focus terms.
- Read only flagged rows plus at most 3-5 representative clean rows. Expand to a section or full sheet only when the sample shows a systemic issue.
- Deduplicate terminology queries and run one targeted termbase lookup for the candidate terms. Do not scan historical workbooks unless the current workbook, memory, and termbase cannot resolve a consequential conflict.
- Do not browse merely to confirm a routine proofreading choice. Browse only when the user requests it or a high-impact formal name remains unresolved after local sources.
- Treat length expansion as a candidate signal, not proof of embellishment. Revise only when the target adds meaning, changes scope, or becomes inconsistent with parallel strings.
- Use one write pass and one readback verification pass. Avoid repeated full-workbook dumps or broad re-analysis after the candidate list is stable.

## Style

- Prefer natural mobile-game player language over literal translation.
- Keep UI and game text concise; avoid making text much longer than the source.
- Do not use Markdown italics in localization deliverables. Never wrap translated text in `*...*` or `_..._` for emphasis.
- Preserve literal asterisks exactly, especially quantity syntax such as `Pet Tag*10`. Before responding, verify that every source quantity marker `*` remains present in the corresponding output.
- When chat output contains literal asterisks or is intended for Excel copy-paste, place the deliverable in a fenced plain-text/TSV code block so Markdown cannot consume the asterisks as formatting.
- For slogans, event names, and store copy, provide 2-3 viable versions when useful.
- For announcements and patch notes, provide usable translations and briefly flag terminology, tone, or formatting risks when present.
- Do not fabricate cultural origins, idiom history, or local usage claims. State uncertainty and defer to the user's language experts when evidence is weak.

## Reference

For inherited preferences from the Claude Legacy workflow, read `references/legacy_lang_rules.md` when the task involves multiline output, Thai/Indonesian/Portuguese nuance, or Excel-adjacent copy preparation.
