---
name: localization-newsletter
description: Create verified weekly localization industry newsletters for an internal mobile game localization PM/VM audience. Use when the user asks for 本地化行业快讯, 行业快讯, localization newsletter, weekly localization news, mobile game localization roundup, or similar content.
---

# Localization Newsletter

## Scope

Audience: internal localization PM/VM group.

Read `D:\PM文件\Codex\memory\collaboration_mode.md` if the user asks how this newsletter fits into the broader PM workflow.

Default sections:

1. 行业动态: concrete game industry events, 1-3 items if good sources exist.
2. 本地化行业: localization tools, AI translation, AI dubbing, TMS/CAT/tool updates.
3. 手游聚焦: mobile-only overseas publishing, rankings, or notable events in SLG/4X, casual, MMORPG, or other relevant mobile genres.

## Search And Verification

- Browse the web for current information. Default to the past 7-14 days unless the user specifies another range.
- Every item must have a real clickable source.
- Compare dates and avoid stale items.
- For 手游聚焦, verify the title is actually a mobile game. Exclude PC-only, console-only, and unclear-platform items.
- Prefer concrete events/products over broad market-size or trend summaries.

## Writing Rules

- Do not add business advice or "对我们意味着..." commentary.
- Keep each item lightly expanded: enough context to read comfortably in WeCom, not a long article.
- If one section lacks good material, do not force filler.
- Use Chinese output unless the user asks otherwise.

## Output Shape

```markdown
**本地化行业快讯 W{N} | {YYYY}.{MM}.{DD}**

**① 行业动态**

**标题**：正文 2-4 句。[来源](...)

**② 本地化行业**

**标题**：正文 2-4 句。[来源](...)

**③ 手游聚焦 · {主题}**

**标题**：正文 2-4 句。[来源](...)

> W{N} | 供内部参考，每周一随周报同步发出
```

## Self Check

Before final output, verify:

- Recent enough.
- Links are real.
- Mobile-game claims are checked.
- No PC/console-only items in 手游聚焦.
- No business recommendation language.
