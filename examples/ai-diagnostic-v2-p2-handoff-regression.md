# AI 工作流诊断器 V2-P2 handoff 回归验证记录

## 1. 验证目的

本文档记录 `V2-P2 handoff / 验收字段细分` 的最小后端改进验证结果。

本轮验证只确认一件事：

> 系统是否开始能更具体地区分 handoff 缺口来自输入前提、输出形式、验收标准、验收责任人还是不通过处理，并且不破坏既有 5 层级和 round3 自然输入样本。

本轮对应代码提交：

- `7b38dbb feat: improve handoff diagnosis signals`

相关设计入口：

- [framework/ie-ai-v2-p2-handoff-diagnostic-draft.md](C:/Users/HP/Desktop/pppt/framework/ie-ai-v2-p2-handoff-diagnostic-draft.md)
- [examples/ai-diagnostic-v2-p2-handoff-regression-set.md](C:/Users/HP/Desktop/pppt/examples/ai-diagnostic-v2-p2-handoff-regression-set.md)

---

## 2. 验证对象

本轮只验证后端诊断逻辑：

- [server.js](C:/Users/HP/Desktop/pppt/server.js)

未改动：

- [index.html](C:/Users/HP/Desktop/pppt/index.html)
- [prompt-to-product.html](C:/Users/HP/Desktop/pppt/prompt-to-product.html)
- 前端字段结构
- 页面 UI
- 层级枚举

后端返回字段保持不变：

- `layer`
- `problem`
- `next_action`
- `next_detail`
- `reasoning`
- `confidence`
- `source`
- `fallback_used`

说明：

- 本轮正式回归记录基于规则回退路径完成。
- AI prompt 已同步增强 handoff 判断口径，但本文不单独记录 AI 主路径抽测结果。

---

## 3. 本轮改动摘要

### 3.1 AI prompt 增强

在 AI 诊断提示词中增加 handoff 判断口径：

- handoff 不再只看“有没有写”，而是看是否说清：
  - 输入前提
  - 输出形式
  - 验收标准
  - 验收责任人
  - 不通过处理
- 当主要问题是 AI 输出后的交接与判断责任不清时，优先落到 `验收层`
- 当 handoff 已基本具备输入、输出、标准和责任信息时，不应被过早拦截

### 3.2 规则兜底增强

在 `fallbackDiagnose` 中增加少量 handoff 语义信号：

- 输入前提信号
- 输出形式信号
- 验收标准信号
- 验收责任人信号
- 不通过处理信号

并补充几个优先级边界：

- handoff 信号足够时，不应被 roles 的模糊分工信号提前吸回 `流程层`
- 目标未定样本仍应优先回到 `目标层`
- 返工未沉淀样本仍应优先回到 `复盘层`

### 3.3 辅助收口

本轮还顺手做了两处小收口：

- 修正 `shouldPreferHandoff` 的计算顺序
- 将调试日志改为 `DEBUG_LOGS=1` 才输出

---

## 4. handoff 专项样本验证

本轮强制走规则兜底路径，验证 handoff 规则是否满足最小要求。

| 样本 | 预期层级 | 实际层级 | 结论 |
| --- | --- | --- | --- |
| H1 / N7 客服质检摘要 | `验收层` | `验收层` | 命中 |
| H2 招聘简历摘要 | `验收层` | `验收层` | 命中 |
| H3 课程综述引用检查 | `验收层` | `验收层` | 命中 |
| H4 活动复盘摘要 | `验收层` | `验收层` | 命中 |
| H5 PR 评审机制正向样本 | `可进入执行` | `可进入执行` | 命中 |

结果：

- handoff 专项样本命中：5 / 5

关键变化：

- `H1` 不再只泛泛说“标准不清”，而是明确指出验收标准偏虚
- `H2` 能明确指出验收责任人缺口
- `H3` 能明确指出不通过处理缺失
- `H4` 能明确指出输出形式不清
- `H5` 没有被新增 handoff 逻辑误伤

---

## 5. round3 自然输入回归

本轮重新跑了 round3 的 8 个自然输入样本，确认 handoff 增强没有破坏 V1 自然输入验证结果。

样本来源：

- [ai-diagnostic-v1-natural-input-validation-set.md](C:/Users/HP/Desktop/pppt/examples/ai-diagnostic-v1-natural-input-validation-set.md)

| 样本 | 预期层级 | 实际层级 | 结论 |
| --- | --- | --- | --- |
| N1 老板让做 AI 竞品整理 | `目标层` | `目标层` | 命中 |
| N2 课程综述资料整理 | `流程层` | `流程层` | 命中 |
| N3 小红书文案改写 | `验收层` | `验收层` | 命中 |
| N4 简历与面试迭代 | `复盘层` | `复盘层` | 命中 |
| N5 周报摘要流程 | `可进入执行` | `可进入执行` | 命中 |
| N6 招聘初筛流程 | `流程层` | `流程层` | 命中 |
| N7 客服质检摘要 | `验收层` | `验收层` | 命中 |
| N8 PR 评审机制 | `可进入执行` | `可进入执行` | 命中 |

结果：

- round3 回归命中：8 / 8

说明：

- handoff 增强没有破坏 round3 自然输入样本
- `N1`、`N3`、`N4` 的既有边界仍然保持正确

---

## 6. 边界样本补测

本轮额外补了一个 handoff / roles 冲突边界样本：

| 样本 | 主要场景 | 预期层级 | 实际层级 | 结论 |
| --- | --- | --- | --- | --- |
| HX | handoff 信号足够，但 roles 存在“我再看看”式模糊表达 | `验收层` | `验收层` | 命中 |

样本目的：

- 验证当 handoff 已经具备输入、输出、验收和异常处理信息时，不应只因为 roles 里有模糊表述就被提前吸回 `流程层`

实际表现：

- 系统最终仍落在 `验收层`
- 当前返回问题描述聚焦为“验收责任人不清”

---

## 7. 验收标准对照

| 验收标准 | 结果 |
| --- | --- |
| 能更清楚指出 handoff 缺的是哪一类信息 | 通过 |
| 不把所有不完美输入都过早吸到验收层 | 通过 |
| 不破坏 V1 round3 已通过样本 | 通过 |
| 不修改前端字段 | 通过 |
| 不新增层级 | 通过 |
| 前端展示字段不变 | 通过 |

---

## 8. 当前结论

`V2-P2 handoff / 验收字段细分` 的最小后端改进已经完成。

当前系统已经能在最小范围内区分：

- 验收标准虚化
- 验收责任人不清
- 不通过处理缺失
- 输出形式不清

同时保留了现有边界：

- 不新增层级
- 不新增前端字段
- 不改变页面 UI
- 不改变项目定位

---

## 9. 下一步建议

当前可以把 `V2-P2 handoff` 视为最小闭环完成。

如果继续推进，更合理的不是继续扩展 handoff 范围，而是先决定下面二选一：

1. 补一轮 AI 主路径抽测，确认 prompt 增强与规则路径结论一致
2. 暂停继续开发，把 `V2-P1 roles + V2-P2 handoff` 视为当前 V2 第一阶段的最小收口点
