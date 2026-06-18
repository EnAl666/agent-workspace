---
name: weekly-report
description: Generate and archive localization weekly reports. Use when the user asks to write a weekly report, generate this week's report, summarize weekly localization work, process WeCom AI weekly summaries, or update project memory from weekly work notes.
---

# Weekly Report

## Sources

Use sources in this priority order:

1. User-provided weekly draft or direct statements.
2. Local work-note JSON files under `D:\PM文件\工作记录\weeks\`.
3. Existing weekly report template under `D:\PM文件\工作记录\weekly-reports\`.
4. Project memory under this workspace, especially `Claude Legacy\project_ro_the_new_world.md`.
5. Lightweight collaboration/project notes under `D:\PM文件\Codex\memory\`.
6. WeCom AI summaries only as noisy reference material.

If sources conflict, trust the user's direct statement.

## Workflow

1. Determine the target week from the current date unless the user specifies another week.
2. Read the latest existing weekly report and preserve its structure and tone.
3. Merge user input, work notes, and project memory.
4. Ask only for high-impact uncertainty: timeline conflicts, whether noisy internal decisions are real, or which section an ambiguous item belongs to.
5. Draft the report using the established sections:
   - 一、项目管理
   - 二、本地化支持
   - 三、流程&工具优化
   - 四、其他
6. Preserve the user's perceived work ratio; do not rebalance percentages on your own.
7. Archive to `D:\PM文件\工作记录\weekly-reports\{YYYY-W周数}.md`.
8. Update project memory only for changed progress/status facts; do not re-copy stable background.
9. If repeated daily-work patterns emerge, add a short note to `D:\PM文件\Codex\memory\project_workbench.md` only when the user asks to persist it.

## Classification Notes

- External-vendor coordination, marketing copy progress, operation copy progress, and delivery tracking belong under project management unless the user personally provided language support.
- "本地化支持" means the user directly used their language ability for translation, review, or linguistic judgment.
- Performance-document or non-localization admin work belongs under "其他".

## Final Response

Report the archive path, mention any memory file updated, and remind that final submission to Lark is manual.
