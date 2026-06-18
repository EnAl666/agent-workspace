---
name: ama-localization
description: Translate, back-translate, and polish urgent multilingual AMA, livestream Q&A, Discord/community Q&A, player interview, and official response text for mobile game localization. Use when the user provides foreign-language player questions, Chinese answers from publishing, operations, or development teams, or both, and wants Chinese understanding with project terminology plus natural official replies in English, Thai, Indonesian, Portuguese, Traditional Chinese, or other target languages.
---

# AMA Localization

## Workflow

1. Identify the target languages from the request. If missing, default to EN/TH/ID for RO Southeast Asia tasks.
2. Separate player question, internal Chinese answer, and any context notes. If the input is messy, preserve the intended Q/A pairing.
3. Check relevant project terminology before translating:
   - Use the RO term lookup in `D:\PM文件\Codex\memory\terms\ro_search_index_current.sqlite` for game terms, feature names, classes, items, NPCs, and system labels.
   - Load only matched terms or small relevant samples; do not load the full termbase.
4. When the player question is not Chinese, first provide a Chinese understanding for internal use. Convert game terms back to established Chinese terms where reliable, and keep uncertain original terms in parentheses.
5. Translate the official answer, not the internal wording. Make the reply sound official, natural, concise, and player-facing.
6. Preserve facts, dates, version numbers, percentages, rewards, placeholders, tags, links, and uncertainty exactly.
7. Do not invent commitments, compensation, schedules, causes, or technical explanations not present in the Chinese answer.
8. If the Chinese answer is risky, vague, overly internal, or unsuitable for players, provide a safer polished Chinese version first or add a short risk note before the translations.

## Tone Rules

- Use a warm but official community tone: respectful, clear, and calm.
- Avoid overpromising. Prefer wording like "we will continue to monitor", "please stay tuned", or "the team is evaluating" only when the Chinese answer supports it.
- For bug or balance questions, avoid blame and avoid exposing internal implementation details.
- For unavailable information, say that details will be shared through official announcements; do not fabricate.
- For sensitive player complaints, acknowledge the concern briefly, then give the approved answer.

## Output Defaults

For one Q/A pair, use this format:

```text
中文理解:
...

Q:
...

EN:
...

TH:
...

ID:
...

Note:
...
```

If only a foreign-language player question is provided and no official Chinese answer is included, output `中文理解`, `核心诉求`, and `待内部确认点` instead of inventing an official reply.

For multiple Q/A pairs, number each pair and keep language blocks compact. If the user asks for table/Excel-friendly output, use one row per Q/A pair with columns `Question`, `Question_ZH`, `Answer_ZH`, `EN`, `TH`, `ID`, and `Note`.

Omit `Note` when there is no meaningful risk, terminology issue, or ambiguity.

## Terminology And Formatting

- Keep established RO terms when known, e.g. `Adventurer`, `Guild`, `MVP`, `OBT`, and exact feature/item names from the termbase.
- When translating player questions into Chinese, prefer established Chinese project terms, e.g. `Guild` -> `公会`, `Adventurer` -> `冒险者`, and keep unknown feature names in the source language with a short Chinese explanation if needed.
- Preserve markup and placeholders exactly, including `<color=...>`, `{0}`, `%s`, `%d`, URLs, and line breaks.
- Keep English acronyms such as `OBT`, `MVP`, `NPC`, `PvP`, and `PvE` unless the termbase or user says otherwise.
- If a player-facing term and an internal term differ, use the player-facing term.
- If no reliable term is found, choose the natural game-localized expression and mark the uncertainty briefly.

## Escalation

Ask at most one concise question only when:

- The target language is impossible to infer and the default EN/TH/ID is inappropriate.
- The Chinese answer contains contradictory facts.
- Publishing the answer as written would create a clear commitment, legal/compliance risk, or player-facing ambiguity.

Otherwise, proceed and include a short note for anything the PM may want to confirm.
