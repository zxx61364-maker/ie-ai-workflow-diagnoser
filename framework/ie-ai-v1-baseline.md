# 工业工程 x AI 工作流诊断器：V1 基线清单

## 1. 文档目的

这份清单只回答一件事：

> 当前仓库里，哪些文件算进 V1 主线基线，哪些只是支撑材料，哪些暂时不算 V1 核心。

它的作用不是介绍项目概念，而是给当前工作区收口。

---

## 2. V1 核心基线

这些文件直接构成当前 V1，可用于运行、说明、验证和评审。

### 2.1 运行基线

- [index.html](C:/Users/HP/Desktop/pppt/index.html)
  - 主工具前端
- [server.js](C:/Users/HP/Desktop/pppt/server.js)
  - 后端诊断入口
- [package.json](C:/Users/HP/Desktop/pppt/package.json)
- [package-lock.json](C:/Users/HP/Desktop/pppt/package-lock.json)
- [node_modules](C:/Users/HP/Desktop/pppt/node_modules)
  - 本地运行依赖
- [.env](C:/Users/HP/Desktop/pppt/.env)
- [.env.example](C:/Users/HP/Desktop/pppt/.env.example)
  - 运行配置

### 2.2 项目说明基线

- [framework/ie-ai-diagnostic-project-map.md](C:/Users/HP/Desktop/pppt/framework/ie-ai-diagnostic-project-map.md)
  - 项目定义与边界
- [framework/ie-ai-diagnostic-rule-spec.md](C:/Users/HP/Desktop/pppt/framework/ie-ai-diagnostic-rule-spec.md)
  - 当前真实诊断链路说明
- [framework/ie-ai-methodology-mapping.md](C:/Users/HP/Desktop/pppt/framework/ie-ai-methodology-mapping.md)
  - 六问、节点、工业工程知识点映射
- [framework/ie-ai-v1-task-board.md](C:/Users/HP/Desktop/pppt/framework/ie-ai-v1-task-board.md)
  - 当前 V1 推进看板

### 2.3 验证基线

- [examples/ai-diagnostic-v1-validation-round1.md](C:/Users/HP/Desktop/pppt/examples/ai-diagnostic-v1-validation-round1.md)
  - 第一轮验证记录
- [examples/ai-diagnostic-ready-boundary-cases.md](C:/Users/HP/Desktop/pppt/examples/ai-diagnostic-ready-boundary-cases.md)
  - 第二轮边界案例
- [examples/ai-diagnostic-v1-validation-round2-ready-boundary.md](C:/Users/HP/Desktop/pppt/examples/ai-diagnostic-v1-validation-round2-ready-boundary.md)
  - 第二轮验证记录

### 2.4 项目入口说明

- [README.md](C:/Users/HP/Desktop/pppt/README.md)
- [CHANGELOG.md](C:/Users/HP/Desktop/pppt/CHANGELOG.md)

---

## 3. 保留但不算 V1 核心

这些文件和主线有关，应保留，但不应当被当成“V1 基线必读文件”。

### 3.1 方法论支撑材料

- [supporting/framework/ie-ai-use-methodology.md](C:/Users/HP/Desktop/pppt/supporting/framework/ie-ai-use-methodology.md)
- [supporting/framework/ie-ai-use-methodology-mvp.md](C:/Users/HP/Desktop/pppt/supporting/framework/ie-ai-use-methodology-mvp.md)
- [supporting/framework/ie-ai-methodology-overview.md](C:/Users/HP/Desktop/pppt/supporting/framework/ie-ai-methodology-overview.md)
- [supporting/framework/ai-prompt-minimum-units.md](C:/Users/HP/Desktop/pppt/supporting/framework/ai-prompt-minimum-units.md)

它们用于支撑背景和扩展理解，但不是当前 V1 评审时最核心的 4 份文档。

### 3.2 模板与案例素材

- [supporting/templates/ai-workflow-diagnostic-sheet.md](C:/Users/HP/Desktop/pppt/supporting/templates/ai-workflow-diagnostic-sheet.md)
- [supporting/templates/ai-methodology-effect-validation.md](C:/Users/HP/Desktop/pppt/supporting/templates/ai-methodology-effect-validation.md)
- [supporting/templates/component-card-template.yaml](C:/Users/HP/Desktop/pppt/supporting/templates/component-card-template.yaml)
- [supporting/examples/ai-methodology-pilot-tasks.md](C:/Users/HP/Desktop/pppt/supporting/examples/ai-methodology-pilot-tasks.md)
- [supporting/examples/ai-workflow-cases.md](C:/Users/HP/Desktop/pppt/supporting/examples/ai-workflow-cases.md)
- [supporting/examples/ab-tests.md](C:/Users/HP/Desktop/pppt/supporting/examples/ab-tests.md)

这些属于后续扩展、参考样本或模板沉淀，不是当前 V1 封版必须检查的核心内容。

---

## 4. 展示支线

这些文件保留，但不算主工具链。

- [prompt-to-product.html](C:/Users/HP/Desktop/pppt/prompt-to-product.html)

它的作用是：

- 课堂展示
- 汇报演示
- 项目叙事支线

它不参与主工具诊断逻辑，不应影响 V1 主线判断。

---

## 5. 当前不纳入基线的内容

这些内容可以存在于仓库，但当前不算 V1 主线基线。

- [.claude](C:/Users/HP/Desktop/pppt/.claude)
  - 工具侧目录，不属于项目业务内容
- [supporting/test-cases](C:/Users/HP/Desktop/pppt/supporting/test-cases)
  - 当前更像早期或独立测试材料，未纳入本轮正式验证链
- [.git](C:/Users/HP/Desktop/pppt/.git)
  - 版本控制目录，不属于项目内容基线

---

## 6. 当前建议的“看项目状态”顺序

如果只想快速判断当前项目到了哪一步，建议按这个顺序看：

1. [README.md](C:/Users/HP/Desktop/pppt/README.md)
2. [framework/ie-ai-diagnostic-project-map.md](C:/Users/HP/Desktop/pppt/framework/ie-ai-diagnostic-project-map.md)
3. [framework/ie-ai-diagnostic-rule-spec.md](C:/Users/HP/Desktop/pppt/framework/ie-ai-diagnostic-rule-spec.md)
4. [framework/ie-ai-methodology-mapping.md](C:/Users/HP/Desktop/pppt/framework/ie-ai-methodology-mapping.md)
5. [framework/ie-ai-v1-task-board.md](C:/Users/HP/Desktop/pppt/framework/ie-ai-v1-task-board.md)
6. [index.html](C:/Users/HP/Desktop/pppt/index.html)
7. [server.js](C:/Users/HP/Desktop/pppt/server.js)
8. 两轮验证记录

---

## 7. 一句话结论

当前 V1 基线已经可以收口成一句话：

> 主线基线 = `index.html + server.js + 4 份核心 framework 文档 + 2 轮正式验证记录`；`prompt-to-product.html` 单独作为展示支线保留。
