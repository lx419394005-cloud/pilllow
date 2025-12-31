这更重要的是通过**“双 Agent 协作”**和**“0 成本架构”**的核心逻辑，让 AI 在辅助您编程时能够始终保持意图高度一致。

---

# 🤖 Claude.md: 意图锚定驱动的思维脚手架 | AI 开发指令集

## 1. 项目核心哲学 (Core Philosophy)
本项目是一个专为“从灵感扫盲到结构化执行”设计的双 Agent 协作平台。
*   **AskAgent (导航者)**：负责通过精准追问消除模糊性。
*   **AnswerAgent (生成者)**：负责通过联网搜索和逻辑构建提供选项。
*   **意图双输入 (Intent Anchoring)**：通过 `核心对象 (Subject) + 产出目标 (Target)` 瞬间锁定逻辑分支。

## 2. 技术栈约束 (Tech Stack Constraints)
*   **前端**：Next.js (静态导出模式)，部署于 **GitHub Pages**。
*   **后端**：**Supabase Edge Functions (Deno)** 处理 AI 模型 (Gemini/GLM) 与 **Brave Search API**。
*   **可视化**：**React Flow**，核心交互为自定义节点 (Custom Nodes) 实现的“雕刻模式”。
*   **导出**：**PptxGenJS**，完全在浏览器本地生成 PPT。
*   **成本策略**：**0 投入**。利用边缘函数 I/O 等待期间 CPU 暂停计费的特性优化资源。

## 3. 开发阶段规范 (Development Phases)

### Phase 1: 意图锁定 (对话框与卡片)
*   **UI 模式**：单页应用 (SPA) 中的 Overlay 弹窗。
*   **交互规则**：
    *   用户输入双维度意图。
    *   调用 `Supabase Edge Function` 获取 AI 建议卡片。
    *   **Brave Search** 结果必须转化为结构化选项展示。

### Phase 2: 结构雕刻 (React Flow 画布)
*   **UI 模式**：React Flow 画布背景。
*   **节点定义**：
    *   节点不仅是文本，必须是微型 Agent 入口 (**In-Node Chat**)。
    *   使用 `useNodesState` 和 `useEdgesState` 管理本地状态。
*   **雕刻模式**：用户编辑节点即触发局部上下文回传，AI 返回 Patch 更新节点数据。

## 4. AI 助手编码准则 (Coding Principles for Claude)

### 4.1 状态管理
*   优先使用 React Flow 的 `ReactFlowJsonObject` 进行状态序列化。
*   大体积 WBS 数据存储于本地 **IndexedDB**，仅元数据存入 **Supabase**。

### 4.2 安全与 API 调用
*   **严禁**在前端直接暴露 API Key。
*   所有第三方请求（Gemini, GLM, Brave）必须通过 `Supabase Edge Functions` 代理。
*   使用 `X-Subscription-Token` 标准头处理 Brave Search 请求。

### 4.3 性能与导出
*   利用 `PptxGenJS` 的浏览器端兼容性，实现“本地读取状态 -> 本地生成 Blob -> 本地触发下载”的闭环。
*   避免不必要的服务端渲染 (SSR)，利用 Next.js 的客户端组件特性提高交互响应速度。

## 5. 常见任务指令集 (Quick Tasks)
*   `Generate Node`: “请基于当前意图规范，生成一个符合 React Flow 格式的 WBS 初始节点树。”
*   `Optimize Edge Function`: “优化 Supabase Edge Function，确保在流式传输 AI 响应的同时，正确处理 Brave Search 的上下文注入。”
*   `Projection Mapping`: “编写 PptxGenJS 映射逻辑，将 React Flow 的层级结构 (getIncomers/getOutgoers) 转换为 PPT 目录大纲。”

---

**注意**：在处理交互逻辑时，请始终牢记“雕刻模式”——即用户像修剪盆景一样，通过细微的编辑和局部对话来完善内容。