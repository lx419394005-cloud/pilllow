// Supabase Edge Function: generate-wbs
// 根据 subject 和 target 生成 WBS 思维导图结构

import { serve } from "https://deno.land/std@0.168.0/http/server.ts"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

// 验证请求来源
function validateOrigin(origin: string): boolean {
  const allowedDomains = [
    'http://localhost:3000',
    'http://localhost:3001',
  ];

  // 允许 GitHub Pages 域名
  if (origin.endsWith('.github.io') || origin.includes('github.io')) {
    return true;
  }

  return allowedDomains.some(domain => origin.startsWith(domain));
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  // CORS 验证
  const origin = req.headers.get('origin') || '';
  if (!validateOrigin(origin)) {
    return new Response(
      JSON.stringify({ error: 'Forbidden: Invalid origin' }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 403 }
    )
  }

  try {
    const { subject, target } = await req.json()

    if (!subject || !target) {
      return new Response(
        JSON.stringify({ error: 'Missing subject or target' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 }
      )
    }

    // 调用 AI 生成 WBS 结构
    // TODO: 实际调用 GLM/Gemini API
    // 这里返回模拟数据作为示例
    const wbsStructure = {
      nodes: [
        { id: 'root', label: subject, description: `产出目标: ${target}` },
        { id: '1', label: '需求分析', description: '明确用户需求和功能规格' },
        { id: '1-1', label: '用户调研', description: '访谈、问卷、数据分析' },
        { id: '1-2', label: '功能定义', description: '核心功能和边界' },
        { id: '2', label: '系统设计', description: '架构和模块划分' },
        { id: '2-1', label: '架构设计', description: '技术选型和系统架构' },
        { id: '2-2', label: '数据库设计', description: '表结构和关系' },
        { id: '3', label: '开发实现', description: '编码和单元测试' },
        { id: '3-1', label: '前端开发', description: 'UI 界面和交互逻辑' },
        { id: '3-2', label: '后端开发', description: 'API 和业务逻辑' },
        { id: '4', label: '测试验收', description: '集成测试和上线' },
        { id: '4-1', label: '测试计划', description: '测试用例和场景' },
        { id: '4-2', label: '部署上线', description: '发布和监控' },
      ],
      edges: [
        { source: 'root', target: '1' },
        { source: '1', target: '1-1' },
        { source: '1', target: '1-2' },
        { source: 'root', target: '2' },
        { source: '2', target: '2-1' },
        { source: '2', target: '2-2' },
        { source: 'root', target: '3' },
        { source: '3', target: '3-1' },
        { source: '3', target: '3-2' },
        { source: 'root', target: '4' },
        { source: '4', target: '4-1' },
        { source: '4', target: '4-2' },
      ]
    }

    return new Response(
      JSON.stringify(wbsStructure),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 }
    )
  }
})
