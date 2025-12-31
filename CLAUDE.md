# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.
you don't know is don't know 
use chinese
尽量避免硬编码,如果要有数据可以在/config 目录下创建 json 数据
### YOU MUST ###
- if you don't understand just ask 
- if you can't make sure what user want to do just ask
- 你一定用 api 推荐的最佳方式去实践
- 
## Build Commands

- **Install dependencies**: `npm install`
- **Development mode**: `npm run dev`
- **Static Export (GitHub Pages)**: `npm run build`
- **Deploy Edge Functions**: `supabase functions deploy [function-name]`
- **Lint**: `npm run lint`
- **Type check**: `npx tsc --noEmit`

## Architecture

**Intent-Anchored Thinking Scaffold** - A dual-agent collaboration platform for transforming ideas into structured execution.

### Tech Stack
- **Frontend**: Next.js (App Router, static export) → GitHub Pages
- **Backend**: Supabase Edge Functions (Deno) for AI models + Brave Search
- **Visualization**: React Flow with custom nodes for "Carving Mode"
- **Export**: PptxGenJS (client-side PPT generation)

### Directory Structure
- `app/` - Next.js App Router pages and layouts
- `components/` - React components
  - `intent/IntentOverlay.tsx` - Subject + Target input modal
  - `Workspace.tsx` - React Flow canvas container
  - `nodes/WBSNode.tsx` - Custom WBS node with carving actions
- `lib/` - Utilities
  - `utils.ts` - `cn()` utility for class name merging
  - `export/pptxExport.ts` - PPT generation via PptxGenJS
- `supabase/functions/` - Edge Functions (Deno)

### Core Concepts
- **AskAgent**: Refines user intent via Edge Function, returns clarifying questions
- **AnswerAgent**: Calls Brave Search, formats results as suggestion cards
- **Carving Mode**: In-Node Chat for iterative node refinement
- **Intent Anchoring**: Subject (核心对象) + Target (产出目标) input

### Key Constraints
- API keys in Supabase Secrets only, never in frontend
- Large WBS data in IndexedDB, metadata in Supabase
- All third-party requests (GLM, Gemini, Brave) through Edge Functions

### Code Review & Testing Workflow

每次代码修改后，必须执行以下验证步骤：

#### UI 变更检查
- 使用 `browser_snapshot` 获取当前页面的 DOM 树
- 验证 UI 组件是否正确渲染
- 检查元素定位和交互区域是否符合预期

#### 逻辑变更检查
- 使用 `browser_console_messages` 获取控制台日志
- 优先检查 `level="error"` 级别的错误
- 确认关键逻辑的执行路径和输出

#### 验证流程
1. 代码修改完成后
2. 刷新页面加载最新改动
3. 执行 `browser_console_messages` 检查控制台错误
4. 执行 `browser_snapshot` 检查 DOM 结构
5. 如发现问题，修复后重新验证
