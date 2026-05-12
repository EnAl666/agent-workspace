---
description: 根据企微AI总结生成本周周报，自动读取工作台记录和项目记忆，归档并更新进度
argument-hint: <企微AI周度工作总结内容>
allowed-tools: [Read, Write, Edit, Glob, AskUserQuestion]
---

# 周报生成 Skill

## 输入

用户提供的企微AI周度工作总结：

$ARGUMENTS

## 执行步骤

### 第一步：并行加载上下文

同时读取以下文件：
- `C:\Users\micdo\.claude\projects\D--PM---Claude\memory\feedback_weekly_report_workflow.md` — 交互规范
- `C:\Users\micdo\.claude\projects\D--PM---Claude\memory\project_ro_the_new_world.md` — RO项目背景
- 用 Glob 找到 `D:\PM文件\工作记录\weekly-reports\` 下最新的周报文件 → 读取作为模板
- 用 Glob 找到 `D:\PM文件\工作记录\weeks\` 下本周的 JSON 文件 → 读取工作台记录

### 第二步：确定本周周数

根据今日日期计算本周为 YYYY-W{N}，周期为周一至周日。

### 第三步：信息融合与噪音识别

- 三源合并：企微总结 / JSON工作台记录 / 项目记忆
- 冲突时以用户直接陈述为准
- 识别涉及内部人员、内部决策、非本地化工作的内容，标记为待确认项

### 第四步：追问（如有必要）

如存在需要用户决策的分叉点（如：内部信息是否写入、某事项归属哪个板块），使用 AskUserQuestion 工具以选项卡形式追问。每次最多问一个问题，回答后继续。

不需要追问时直接进入起草。

### 第五步：起草周报

严格沿用上期周报的结构和格式：
- 四个板块：一、项目管理 / 二、本地化支持 / 三、流程&工具优化 / 四、其他
- 每板块标注工作占比（如 80%），按用户体感填写，不主动修改
- 关键项目用 a/b/c 分点列关键进度，下方列具体工作事项
- 不写多余解释，行文风格与上期周报一致

### 第六步：归档

将周报写入：`D:\PM文件\工作记录\weekly-reports\{YYYY-W周数}.md`

末尾附：`> 归档时间：{今日日期} | 提交渠道：Lark 汇报功能`

### 第七步：更新项目记忆

读取 `project_ro_the_new_world.md`，仅更新与上一版本有差异的进度数据（配音状态、LQA状态、关键节点变化），不重复抄录已知信息。

### 完成

告知用户周报已生成并归档，说明文件路径。提醒用户需手动复制到 Lark 汇报功能提交。
