# 工业工程视角下的 AI 使用方法论

这份文档包讨论的不是“怎么把提示词写得更猛”，而是**如何把工业工程的方法系统迁移到 AI 使用上**，把人与 AI 的协作过程变成可拆解、可标准化、可优化、可复盘的工作系统。

第一版总纲只纳入三组工业工程方法：
- `动作分析`：拆解 AI 使用过程中的最小操作单元
- `标准作业`：形成可复用的人机协作 SOP
- `浪费消除`：识别返工、模糊输入、无效轮次和上下文污染

现有“提示词最小动素”内容继续保留，但它现在被明确定位为：`动作分析在指令层的一个应用子模块`，不再代表整套方法论的总纲。

## 3 分钟快速使用

1. 先用上位总纲确认：你要优化的是哪一段 AI 使用流程，而不是直接冲去改提示词。
2. 再按统一分析骨架过一遍：`任务是什么`、`流程如何拆`、`每步谁做`、`交接标准是什么`、`哪里有浪费`、`如何标准化`。
3. 如果问题确实出在指令层，再进入提示词子模块，用“最小功能零件”拆提示。
4. 最后用案例和记录表复盘，确认你优化的是全流程效率和信息质量，而不是只让语气更重。

## 最常用的一句话框架

> 先定义任务，再拆人机步骤，再给每一步设交接标准，最后检查哪里有浪费、哪里该标准化。

适用范围：
- 面向个人高频使用
- 跨模型通用
- 第一版聚焦人机协作全流程，但不扩展到组织治理或自动化编排

## 适合使用本框架的场景

- 你已经在高频使用 AI，但总觉得流程混乱、返工多、结果不稳。
- 你想分析“问题究竟出在任务拆分、上下文供给、提示词、验收还是复盘”。
- 你需要形成可复用的人机协作 SOP，而不是每次临场发挥。
- 你想把提示词优化放回全流程里看，而不是把所有问题都归咎于提示写法。

## 不适合使用本框架的场景

- 你连任务目标都还没想清，仍处于纯脑暴阶段。
- 你只是想随手问一个低成本问题，不值得做结构化装配。
- 你当前问题主要卡在资料不足、专业知识不足或事实来源不足。
- 你要解决的是团队权限、系统集成、自动化编排等组织级问题。

## 文件说明表

| 文件 | 作用 | 什么时候看 |
| --- | --- | --- |
| [README.md](README.md) | 快速上手入口 | 第一次打开时先看 |
| [ie-ai-use-methodology.md](framework/ie-ai-use-methodology.md) | 上位总纲，解释三大方法如何作用于 AI 使用全流程 | 想先看整套方法在解决什么问题时看 |
| [ai-prompt-minimum-units.md](framework/ai-prompt-minimum-units.md) | 指令层子模块，解释如何在提示词层做动作分析 | 确认问题出在提示词结构时看 |
| [ai-workflow-diagnostic-sheet.md](templates/ai-workflow-diagnostic-sheet.md) | AI 使用流程诊断表，把总纲变成可执行工作表 | 想把方法论用于真实任务时看 |
| [ie-ai-use-methodology-mvp.md](framework/ie-ai-use-methodology-mvp.md) | 最小可用版，把总纲压缩成一套可直接试跑的步骤 | 想直接开跑而不想先读完整总纲时看 |
| [ai-methodology-effect-validation.md](templates/ai-methodology-effect-validation.md) | 效果验证表，用于判断方法论是否真的有效 | 跑完真实任务后做效果验证时看 |
| [component-card-template.yaml](templates/component-card-template.yaml) | 零件卡长期登记模板 | 开始积累个人组件库时看 |
| [ai-methodology-pilot-tasks.md](examples/ai-methodology-pilot-tasks.md) | 三个第一轮试跑任务模板 | 不知道先拿什么任务验证时看 |
| [ai-workflow-cases.md](examples/ai-workflow-cases.md) | 全流程案例，展示任务流程、标准作业、浪费消除和提示词层案例 | 想看整套方法如何落地时看 |
| [ab-tests.md](examples/ab-tests.md) | 指令层 A/B 对比、评分、实测记录 | 需要验证提示词子模块是否有效时看 |

建议使用顺序：
1. 先阅读 [ie-ai-use-methodology.md](framework/ie-ai-use-methodology.md)。
2. 再用 [ai-workflow-diagnostic-sheet.md](templates/ai-workflow-diagnostic-sheet.md) 跑一个真实任务。
3. 根据诊断结果，判断问题属于流程层、指令层还是复盘层。
4. 如果问题落在指令层，再进入 [ai-prompt-minimum-units.md](framework/ai-prompt-minimum-units.md)。
5. 如果要验证提示词改进，再进入 [ab-tests.md](examples/ab-tests.md)。
6. 如果某个提示零件值得长期复用，再进入 [component-card-template.yaml](templates/component-card-template.yaml)。
7. 如果填写或理解困难，再参考 [ai-workflow-cases.md](examples/ai-workflow-cases.md)。

提示词最小功能零件只是子模块，不是总纲。总纲先回答的是：工业工程的三种方法如何优化 AI 使用流程；子模块才回答：当问题已经定位到对话 / 指令层时，提示词该怎么拆。

## 任务结束后沉淀什么

任务结束后，只允许沉淀三类资产：
- SOP
- 检查表
- 零件卡

简短决策规则：
- 如果一组步骤可复用，沉淀为 SOP。
- 如果一组输入项、验收点或浪费点需要反复检查，沉淀为检查表。
- 如果某个提示词功能零件能跨任务复用，沉淀为零件卡。
- 如果只是一次性材料、临时背景或具体输出，不沉淀。
