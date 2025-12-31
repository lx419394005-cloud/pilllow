# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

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
