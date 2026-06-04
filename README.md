# 工业工程 x AI 工作流诊断器

这是一个**基于工业工程方法的 AI 工作流诊断器**。  
它的目标不是“把 prompt 写得更花”，而是先判断：

- 任务有没有定义清楚
- 流程有没有拆开
- 人和 AI 的分工是否明确
- 交接和验收标准是否缺失
- 返工和浪费发生在哪一层

当前主线是一个**可运行的原型工具**，不是宣传页，也不是自动执行器。

## 当前入口

- 主工具页：[index.html](C:/Users/HP/Desktop/pppt/index.html)
- 后端诊断服务：[server.js](C:/Users/HP/Desktop/pppt/server.js)
- 展示支线：[prompt-to-product.html](C:/Users/HP/Desktop/pppt/prompt-to-product.html)

## 当前运行方式

当前版本不是纯静态页。  
主工具页依赖本地后端 `/api/diagnose`。

启动方式：

```powershell
cd C:\Users\HP\Desktop\pppt
npm start
```

或：

```powershell
cd C:\Users\HP\Desktop\pppt
node server.js
```

启动后打开：

- [http://localhost:3000/index.html](http://localhost:3000/index.html)
- [http://localhost:3000/prompt-to-product.html](http://localhost:3000/prompt-to-product.html)

## 当前项目状态

当前仓库已经从早期“前端课堂 demo”推进到：

> 前端工具 + 本地后端 + AI 诊断优先 + 规则兜底

当前最可信的状态说明文件是：

- 项目说明：[framework/ie-ai-diagnostic-project-map.md](C:/Users/HP/Desktop/pppt/framework/ie-ai-diagnostic-project-map.md)
- 规则说明：[framework/ie-ai-diagnostic-rule-spec.md](C:/Users/HP/Desktop/pppt/framework/ie-ai-diagnostic-rule-spec.md)
- 方法论映射：[framework/ie-ai-methodology-mapping.md](C:/Users/HP/Desktop/pppt/framework/ie-ai-methodology-mapping.md)
- V1 看板：[framework/ie-ai-v1-task-board.md](C:/Users/HP/Desktop/pppt/framework/ie-ai-v1-task-board.md)
- V1 基线清单：[framework/ie-ai-v1-baseline.md](C:/Users/HP/Desktop/pppt/framework/ie-ai-v1-baseline.md)

补充说明：

- `framework/` 和 `examples/` 现在只保留主线核心文档与正式验证记录
- 其他支撑材料已移动到 [supporting](C:/Users/HP/Desktop/pppt/supporting)

## 当前边界

当前版本仍然是原型，不是完整产品：

- 不做账号体系
- 不做数据库
- 不做多用户协作
- 不自动执行完整项目
- 不把自己退化成“只会建议改 prompt”的工具

当前最重要的工作不是继续堆功能，而是：

1. 保持前后端与文档口径一致
2. 用真实案例验证诊断结果
3. 继续收紧 V1 范围
