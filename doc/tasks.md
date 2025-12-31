# 待实现功能清单

基于 [project-description.md](./project-description.md) 和 [project-implement.md](./project-implement.md) 的功能规划，整理当前待开发任务。

---

## Phase 1: 意图锁定 (Intent Anchoring)

### P1.1 AskAgent - AI 意图判定
**状态**: 未开始
**描述**: 调用大模型判定用户输入的意图是否符合 SMART 标准，不符合则流式返回追问问题
**实现位置**: `supabase/functions/ask-agent/index.ts`
**依赖**: GLM/Gemini API Key (已在 Vault 中配置)
**验收标准**:
- [ ] 接收 `subject` 和 `target`
- [ ] 调用 AI 模型判定意图质量
- [ ] 符合标准时返回 `is_valid: true` 和建议卡片
- [ ] 不符合标准时流式返回追问问题

### P1.2 AnswerAgent - Brave Search 集成
**状态**: 未开始
**描述**: 通过 Edge Function 代理调用 Brave Search，返回结构化建议卡片
**实现位置**: `supabase/functions/answer-agent/index.ts` (新建)
**依赖**: Brave Search API Key, X-Subscription-Token
**验收标准**:
- [ ] 调用 Brave Search `/res/v1/web/search`
- [ ] 将搜索结果交由 AI 格式化为建议卡片
- [ ] 返回结构化的选项供用户选择

### P1.3 CORS 来源验证
**状态**: 未开始
**描述**: 限制 Edge Function 只允许 GitHub Pages 域名访问
**实现位置**: `supabase/functions/ask-agent/index.ts`
**验收标准**:
- [ ] 检查请求的 `Origin` 头
- [ ] 只允许 `*.github.io` 和 `localhost:3000`
- [ ] 返回 403 Forbidden 拒绝未授权请求

---

## Phase 2: 结构雕刻 (React Flow Workspace)

### P2.1 In-Node Chat - 雕刻模式
**状态**: 未开始
**描述**: 点击节点内的"雕刻"按钮，唤起对话窗口进行局部上下文编辑
**实现位置**: `components/nodes/WBSNode.tsx`, `components/nodes/NodeChat.tsx` (新建)
**依赖**: Supabase Edge Function
**验收标准**:
- [ ] 点击"雕刻"按钮弹出对话对话框
- [ ] 显示当前节点的上下文信息
- [ ] 用户输入编辑内容，调用 AI 返回 Patch 更新
- [ ] 节点数据实时更新

### P2.2 AI 生成 WBS
**状态**: 未开始
**描述**: 点击"生成 WBS"按钮，调用 AI 基于意图生成完整的 WBS 结构
**实现位置**: `components/Workspace.tsx`, `supabase/functions/generate-wbs/index.ts` (新建)
**依赖**: ask-agent 或新的 generate-wbs Edge Function
**验收标准**:
- [ ] 调用 AI 生成 WBS 节点树
- [ ] 将 AI 返回的结构转化为 React Flow 的 Node 和 Edge
- [ ] 渲染到画布上

### P2.3 节点添加功能
**状态**: 部分实现
**描述**: 点击节点的 + 按钮添加子节点
**实现位置**: `components/nodes/WBSNode.tsx`
**验收标准**:
- [ ] 点击 + 按钮添加子节点
- [ ] 自动建立父子连接
- [ ] 子节点可继续添加子节点

### P2.4 节点删除与编辑
**状态**: 未开始
**描述**: 支持删除节点和编辑节点内容
**实现位置**: `components/nodes/WBSNode.tsx`
**验收标准**:
- [ ] 点击 ⋮ 按钮显示操作菜单
- [ ] 支持编辑节点 label 和 description
- [ ] 支持删除节点及其子节点

---

## Phase 3: 状态持久化 (Local-First)

### P3.1 IndexedDB 本地存储
**状态**: 未开始
**描述**: 将 WBS 数据存储到浏览器 IndexedDB
**实现位置**: `lib/storage/indexedDB.ts` (新建)
**依赖**: idb 库 (或原生 API)
**验收标准**:
- [ ] 保存画布快照到 IndexedDB
- [ ] 页面加载时从 IndexedDB 恢复
- [ ] 支持版本管理

### P3.2 Supabase Realtime 同步 (可选)
**状态**: 未开始
**描述**: 同步跨设备的操控指令（如节点锁定状态）
**实现位置**: `lib/realtime.ts` (新建)
**依赖**: Supabase Realtime
**验收标准**:
- [ ] 监听节点状态变化
- [ ] 广播到其他设备
- [ ] 支持节点锁定/解锁状态同步

---

## Phase 4: 导出 (PptxGenJS)

### P4.1 层级结构遍历
**状态**: 未开始
**描述**: 使用 getIncomers/getOutgoers 遍历 WBS 树状层级
**实现位置**: `lib/export/pptxExport.ts`
**依赖**: React Flow API
**验收标准**:
- [ ] 构建层级关系图
- [ ] 按层级顺序生成 PPT 页面
- [ ] 支持无限层级嵌套

### P4.2 PPT 大纲映射
**状态**: 部分实现
**描述**: 将 WBS 层级映射为 PPT 目录大纲
**实现位置**: `lib/export/pptxExport.ts`
**验收标准**:
- [ ] 第一页为目录/大纲
- [ ] 子节点作为详细内容
- [ ] 支持缩进层级样式

---

## 基础设施

### INF.1 Next.js 静态导出配置
**状态**: 未检查
**描述**: 配置 next.config.js 支持 GitHub Pages 静态托管
**实现位置**: `next.config.js`
**验收标准**:
- [ ] 配置 `output: 'export'`
- [ ] 配置 `images: { unoptimized: true }`
- [ ] 验证 `npm run build` 成功

### INF.2 Supabase 客户端集成
**状态**: 未开始
**描述**: 前端配置 Supabase 客户端用于调用 Edge Functions
**实现位置**: `lib/supabase.ts` (新建)
**验收标准**:
- [ ] 安装 `@supabase/supabase-js`
- [ ] 创建 supabase 客户端实例
- [ ] 在 Workspace 中调用 Edge Functions

### INF.3 环境变量配置
**状态**: 未开始
**描述**: 配置前端环境变量（anon key）
**实现位置**: `.env.local`
**验收标准**:
- [ ] 添加 `NEXT_PUBLIC_SUPABASE_URL`
- [ ] 添加 `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- [ ] 更新相关组件使用环境变量

---

## 任务优先级

### 🔴 高优先级 (MVP 必备)
1. [P1.1] AskAgent - AI 意图判定
2. [P2.1] In-Node Chat - 雕刻模式
3. [P2.2] AI 生成 WBS
4. [INF.1] Next.js 静态导出配置
5. [INF.2] Supabase 客户端集成

### 🟡 中优先级 (核心功能)
1. [P1.2] AnswerAgent - Brave Search 集成
2. [P2.3] 节点添加功能
3. [P2.4] 节点删除与编辑
4. [P4.1] 层级结构遍历

### 🟢 低优先级 (增强体验)
1. [P1.3] CORS 来源验证
2. [P3.1] IndexedDB 本地存储
3. [P3.2] Supabase Realtime 同步
4. [P4.2] PPT 大纲映射

---

## 已完成功能

- [x] 意图双输入组件 (IntentOverlay.tsx)
- [x] React Flow 画布基础 (Workspace.tsx)
- [x] WBS 自定义节点基础 (WBSNode.tsx)
- [] PPT 导出基础框架 (pptxExport.ts)
- [x] ask-agent Edge Function 部署
