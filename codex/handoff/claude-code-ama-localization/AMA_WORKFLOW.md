# AMA Workflow

## Scenario 1: Foreign Player Question Only

Use this when the user pastes a Thai, Indonesian, English, or Portuguese player question without an official Chinese answer.

Steps:

1. Identify the source language and topic.
2. Extract player concern, request, complaint, and any concrete suggestions.
3. Query terminology for feature names, items, systems, monster names, activity names, and acronyms.
4. Produce an internal Chinese understanding using established Chinese terms.
5. Summarize the core request.
6. List internal confirmation points needed from publishing, operations, or development.
7. Add terminology notes only when the term may be ambiguous.

Do not produce an official player-facing answer unless the user explicitly asks for a draft and understands it is not approved.

## Scenario 2: Player Question + Chinese Official Answer

Use this when the user provides both the player question and an official Chinese answer.

Steps:

1. Back-translate or summarize the player question into Chinese if needed.
2. Polish the Chinese answer into a safer player-facing Chinese口径 if it sounds internal, vague, risky, or too blunt.
3. Translate the approved answer into requested languages.
4. Preserve all facts, dates, numbers, rewards, links, placeholders, and tags.
5. Add a short note only if there is a terminology risk or publishing risk.

## Default Languages

For RO Southeast Asia daily support, default to:

- EN
- TH
- ID

If the user asks for Traditional Chinese, use natural Taiwan/Hong Kong game localization style and avoid Mainland-only internet slang unless intentionally requested.

## Player-Facing Style

Good AMA answers should be:

- official but not stiff
- warm but not overly casual
- clear about what is confirmed
- careful about what is still under evaluation
- short enough to post in Discord/Facebook/community channels

Avoid:

- "we promise"
- exact dates unless confirmed
- compensation details unless approved
- blaming players, QA, platform, translators, or developers
- exposing internal causes or implementation details

## Example: Foreign Question Only

Input topic:

Thai player asks whether Solo players can get more support, such as easier dungeon difficulty, helper characters, and solo access to Mimic Chest / Gold Heist.

Expected output:

```text
中文理解
玩家希望为单人玩家增加更多游戏空间...

核心诉求
玩家希望游戏对单人玩家更友好...

待内部确认点
- 副本是否会增加简单/普通/困难等难度分层？
- 是否可能提供 AI 队友、佣兵或助战角色？
- 邪恶宝箱和掠金大盗是否未来可能支持单人参与？

术语备注
- Mimic Chest 在术语库中对应“邪恶宝箱”。
- Gold Heist 在术语库中对应“掠金大盗”。
```

## Example: Chinese Answer Translation

If internal answer says:

`团队理解单人玩家的体验诉求，后续会持续关注副本与活动的参与门槛，但目前暂无具体调整时间。`

EN:

`We understand the experience needs of solo players. The team will continue to monitor the participation requirements for dungeons and events, but there is no confirmed adjustment schedule at this time.`

TH:

`ทีมงานเข้าใจความต้องการด้านประสบการณ์ของผู้เล่นสายเดี่ยว และจะติดตามเงื่อนไขการเข้าร่วม Dungeon และกิจกรรมต่างๆ อย่างต่อเนื่อง แต่ในขณะนี้ยังไม่มีกำหนดการปรับเปลี่ยนที่ยืนยันแล้ว`

ID:

`Kami memahami kebutuhan pengalaman para pemain solo. Tim akan terus memantau persyaratan partisipasi untuk dungeon dan event, tetapi saat ini belum ada jadwal penyesuaian yang dapat dikonfirmasi.`
