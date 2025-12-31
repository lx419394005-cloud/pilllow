这是一份针对“意图锚定驱动的思维脚手架”的**详细施工说明文档**。本方案严格遵循 **GitHub Pages + Supabase** 的 0 成本架构，将复杂的 AI 编排逻辑与本地高性能交互相结合。

---

# 🏗️ 意图锚定思维脚手架：核心施工说明文档 (Construction Manual)

## 第一阶段：基础设施与 API 预研 (Foundations)

1.  **前端环境配置**：
    *   使用 **Next.js (App Router)** 框架。
    *   在 `next.config.js` 中配置 `output: 'export'`，以支持在 **GitHub Pages** 上进行静态托管。
2.  **Supabase 边缘侧配置**：
    *   初始化 Supabase 项目，启用 **Edge Functions** (基于 Deno 运行)。
    *   在 Supabase 控制面板中配置 **Secrets**（环境变量）：存储 GLM/Gemini 的 API Key 以及 **Brave Search API Key**。
3.  **Brave Search 订阅**：
    *   在 Brave 开发者平台订阅 Free 计划（无需实际付费），获取用于 Web 搜索的 `X-Subscription-Token`。

---

## 第二阶段：意图锁定阶段施工 (Intent Anchoring Stage)

该阶段不涉及画布，重点在于 SPA 的**遮罩层 (Overlay)** 交互。

1.  **意图双输入组件**：
    *   构建一个全屏对话框，强制用户输入 `Subject`（核心对象）和 `Target`（产出目标）。
2.  **Edge Function 编排 (AskAgent & AnswerAgent)**：
    *   **AskAgent**：接收输入，通过大模型判定是否符合 SMART 标准，不符合则流式返回追问问题。
    *   **AnswerAgent**：通过边缘函数代理调用 Brave Search 的 `/res/v1/web/search` 接口。
    *   **搜索数据清洗**：将搜索返回的 JSON 响应（包含网页摘要等）交由 AI 格式化为建议卡片。
3.  **密钥保护机制**：
    *   确保 `X-Subscription-Token` 仅存在于边缘函数的请求头中，前端通过 Supabase JS SDK 进行安全调用。

---

## 第三阶段：画布与“雕刻模式”施工 (React Flow Workspace)

一旦意图锁定，进入基于 **React Flow** 的结构化拆解阶段。

1.  **画布初始化**：
    *   使用 `useNodesState` 和 `useEdgesState` 钩子管理思维导图的状态。
    *   将 AI 生成的 WBS 结构转化为 React Flow 的 `Node` 和 `Edge` 对象。
2.  **自定义节点 (Custom Nodes)**：
    *   定义一种特殊节点类型，内嵌 **NodeToolbar** 或点击唤起的对话框。
    *   **雕刻模式实现**：利用 `useNodesData` 获取当前节点及其上下文，用户编辑后，通过边缘函数向 AI 发送局部更新请求。
3.  **状态持久化 (Local-First)**：
    *   利用 `ReactFlowJsonObject` 将完整的画布快照保存至浏览器的 **IndexedDB**。
    *   利用 Supabase 的 **Realtime** 功能同步跨设备的操控指令（如“节点锁定”状态）。

---

## 第四阶段：多模态投射与导出 (Projection & Export)

1.  **结构遍历**：
    *   利用 React Flow 的工具函数 `getIncomers` 和 `getOutgoers` 遍历 WBS 树状层级。
2.  **本地 PPT 生成 (PptxGenJS)**：
    *   调用 **PptxGenJS** 库，将遍历到的层级数据映射为 PPT 的标题、正文或形状。
    *   **0 成本下载**：在前端直接将生成的二进制流导出为 **Blob** 或 **.pptx** 文件，实现本地直接下载，不消耗云端 CPU 资源。

---

## 第五阶段：成本与性能优化策略 (Optimization)

1.  **计费规避策略**：
    *   根据 Vercel（及类似边缘函数）的逻辑，在代码等待外部 AI 模型或数据库 I/O 响应时，**Active CPU 计费将暂停**。
    *   因此，尽量将逻辑留在 Edge Function 中等待 AI 流式返回，而将所有 UI 渲染和 PPT 生成放在本地浏览器。
2.  **内存管理**：
    *   虽然 CPU 计费会暂停，但 **Provisioned Memory**（预置内存）会按实例存活时间计费。
    *   **施工指令**：确保边缘函数在完成响应后迅速关闭，不进行长时间的异步后台任务。

---

**打个比方：**
这份施工说明书就像是在组装一套**智能模块化家具**。**第一阶段**是清理场地和准备螺丝钉（API 配置）；**第二阶段**是和设计师确定方案（对话框意图锁定）；**第三阶段**是根据图纸拼装支架（React Flow 画布）；**第四阶段**是将拼好的成品拍照打包（PPT 导出）。整个过程你只在**咨询设计师**时才打个跨洋电话（边缘函数调用），剩下的体力活全在自己家里（本地浏览器）干。