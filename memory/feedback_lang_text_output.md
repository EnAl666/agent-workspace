---
name: Lang Skill 文本模式输出规范
description: /lang 文本模式的输出格式要求，含换行处理和交付方式
type: feedback
originSessionId: 9cd9f4c6-ef31-434d-983e-c67be70d08f0
---
文本模式译文在 CLI 内直接交付，不尝试 TSV 或其他格式。

原文有换行时，译文对应位置必须保留换行，并用 `<br>` 标注，方便用户复制后识别断行位置。

**Why:** TSV 在 CLI 粘贴进 Excel 只分行不分列，没有实际价值；换行如果丢失用户需要手动重新断行。

**How to apply:** 每次 /lang 文本模式输出时，扫描原文是否有换行符；有则在译文对应位置加 `<br>`，无则正常输出。
