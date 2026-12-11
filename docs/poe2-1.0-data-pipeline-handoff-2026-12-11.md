# PoE2 1.0 数据链路研究与 Codex 交接（2026-12-11）

## 状态与边界
本轮为公开资料调研和架构决策，不是已经运行的数据管线。此前记录的分支 poe2-shadow-lab-mvp、commit 4df74486 仅作历史参考；开始工作前读取当前 HEAD、目录及测试，不要覆盖现有工作。尚未实测 1.0 正式客户端解包、全量 Shadow 数据、PoB 引擎支持情况。以下网页发现均需在本地复核并锁定版本。不得把预览数据当正式版，不得用推测值填补缺失。

## 参考仓库与来源
- https://github.com/exilemoulei/pob4agents/tree/main/poe2 ：参考 headless PoB2、常驻进程、CLI、引擎版本锁定与签名/哈希验证。调查 bootstrap --source github --engine-ref 的实际接口；不要假设其已支持 1.0。
- https://github.com/lifan-builds/poe2brain ：参考 SQLite/FTS5、机制知识库、MCP、what-if、support 排名、计算解释。此前公开 README 自述知识库支持 1.0；不等于计算引擎支持 1.0。核查数据生成脚本、来源、许可证、实际数据库与引擎版本。
- https://github.com/ackness/pobr ：参考数据包与网页计算器分离、版本化发布及语言包。沿其链接定位 ackness RePoE fork，核查 facts/<patch>-<n>、manifest.json、SHA256SUMS 以及提取任务（此前看到 mise run facts:extract -- --patch latest，先核对实际 CLI；生产必须锁定明确版本）。此前可见 Release 主要为 0.5.5，不可直接当 1.0。
- https://github.com/rajtik76/poe2-toolkit 和 https://github.com/rajtik76/exile2exile ：备用原始资源提取器，核查官方 CDN、GGPK、DAT/PSG、schema 兼容性。
- https://github.com/repoe-fork/poe2 、https://github.com/svhlDev/poe2-data ：候选结构化数据包；核查版本、许可证、覆盖面。
- https://github.com/grindinggear/poe2-skilltree-export ：官方天赋图，锁定对应版本/commit。
- https://poe2db.tw/us/Conquerors_of_Wraeclast_gems 、https://poe2db.tw/us/Traps 、https://poe2db.tw/us/Freezing_Trap 、https://poe2db.tw/us/Version_1.0.0 ：逐级技能、武器、辅助兼容、更新日志的校验与暂时补充。检查 canonical skill ID，避免同名武器/技能页面混淆。
- https://github.com/ackness/poe2-zh-cn-stats ：中文显示文本映射候选，不用翻译名充当实体主键。
- https://vaal.tools/release-1-0/ ：预览资料仅用于理论研究，不作正式版权威。
- https://52bd.com/poe2/planner/tree-1-0 ：天赋规划器兼容性参考。

## 数据链路决策
1. 首选已验证的官方客户端版本（本地游戏文件或官方 CDN），记录 patch/build/platform/locale、原始文件 hash、提取器 commit 与 schema 版本。不得为提取数据修改游戏客户端。
2. 优先复用 RePoE/PoBR 已发布且匹配的事实包；若无则用锁定版本提取器从客户端生成；poe2-toolkit 作备用。保留原始快照和 manifest，生成可重复、原子发布的规范化 SQLite/JSON。
3. 独立适配 PoE2DB 的技能逐级表、技能组件、装备基底、辅助兼容关系。缓存原始页面与抓取时间，遵守访问限制。对齐内部 ID、版本、单位、等级；网页未明确版本时标注未验证，不覆盖客户端事实。两者可能同源，一致仅证明提取结果一致而非游戏机制正确。
4. GGG 官方天赋图独立锁定；检查节点 ID、边、职业起点、升华与点数约束。中英文显示文本单独映射。poe2brain 用作机制知识与证据索引，不直接替代数值计算。
5. 计算层使用 pob4agents 或其 headless PoB2 接口，锁定 engine commit、能力矩阵和输入/输出格式。仅对已通过测试的技能/机制启用。新陷阱的轮转、冷却、命中覆盖等时序由自研模拟器负责；避免重复叠加 PoB 已计入的收益。
6. 保留已有 Beam Search、开荒规划、Build Evaluator 与副屏 API；Evaluator 改成统一计算适配器，候选搜索批量评估，返回依据、未知字段和置信状态。Beam Search 不是全局最优证明。
7. 副屏接入当前 PoB 快照、装备剪贴板、Client.txt 剧情进度；按角色等级、可用宝石阶级、点数、装备预算/可获得性规划下一步。

## 数据契约建议
实体以稳定内部 ID 为键；技能等级、伤害组件、冷却/储存次数、伤害类型转换、技能标签、辅助兼容、武器类型、需求、基础词缀均单独建模。每字段附 source URL/path、source revision、game build、retrieved_at、raw hash、单位、验证状态。数据状态 VERIFIED / SINGLE_SOURCE / PREVIEW / UNKNOWN / CONFLICT；引擎支持状态单独管理，不混为一谈。缺失为 null 或显式 unknown，不置零。版本冲突隔离，不能静默跨版本合并。VERIFIED 要求明确版本、来源及校验；机制还需行为测试。保存冲突报告、覆盖率、回归测试结果；生成快照后原子切换，支持回滚。

## 已观察的样例（网页预览/版本未锁定，禁止直接作正式事实）
此前 PoE2DB 页面可见 Freezing Trap Level Effect 1–40；主爆炸/小爆炸/冰碎片倍率 Lv1 50/10/45%，Lv20 181/31/140%，冷却 6s、储存 2、额外冰冻积累 300% more。需重新确认单位、组件与版本，不能假设所有爆炸都命中。此前还看到 Concussive Trap / Cluster Trap 等逐级表，但 Shrapnel Trap 名称可能解析到武器，Detonate 可能缺页。武器基底 Basket、Clay、Clamping、Urn、Bladed、Spike、Lead、Clockwork、Refined Trap 曾在网页出现；关注穿刺、重新布防、额外储存次数、陷阱上限，重新提取验证，不直接硬编码。Shadow → Infiltrator 是研究假设，不是已验证最强开荒方案。

## Codex 执行顺序与验收
- P0：检查当前项目和上述仓库真实源码/许可证/版本；输出来源清单、锁定 commit 和实际可用性。优先读取本地已经安装的 1.0 游戏资源；若尚无对应版本则保留预览隔离，不伪造。
- P0：跑通一条可重复的提取→校验→规范化→查询链路，先以 Freezing Trap 和一个武器为端到端样例，再扩至 Shadow 全技能、辅助、武器。为表列错位、缺失、同名、版本冲突、百分比单位写测试。
- P0：用真实 1.0 数据与网页、官方天赋进行差异检查；输出覆盖率、缺失、冲突和证据。至少测试同版本重复生成结果一致，错误版本拒绝，旧数据不污染新版本。
- P1：运行 headless PoB，验证引擎对新职业、技能、辅助和升华的实际支持。选定少量已知构筑做回归与 what-if 对比。未支持的 Impale、Rearm、Detonate、Darkness、陷阱重叠等标为未知，不能用经验乘数冒充真值。
- P1：接入已有 Beam Search、rotation simulator 与章节规划；测试角色点数预算、宝石解锁、武器条件、冷却与储存次数、候选路径可达性。输出候选与依据而非宣称全局最优。
- P2：对接本地副屏工具，验证快照输入到推荐输出端到端。避免把大体量原始游戏资源和凭据提交 GitHub；仅提交合法可分发的数据、代码、清单与测试。
- 每阶段真实运行测试，记录命令、结果和阻塞；提交小步 commit 到现有分支，不覆盖用户本地修改。

最终原则：RePoE/客户端提供事实，PoE2DB 提供校验与补充，poe2brain 提供机制知识，pob4agents 提供可验证的计算能力，我们负责搜索优化、剧情规划与副屏交互。上述选型是待验证方案，不是已交付的运行系统。
