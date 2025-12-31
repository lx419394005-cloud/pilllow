// Supabase Edge Function: ask-agent
// Follows Deno environment rules

import { serve } from "https://deno.land/std@0.168.0/http/server.ts"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { subject, target } = await req.json()

    // TODO: 调用 AI 模型判定意图
    // 目前返回模拟数据
    const response = {
      is_valid: true,
      suggestions: [
        { title: "选项 A", content: "基于搜索结果的建议..." },
        { title: "选项 B", content: "另一种维度的拆解..." }
      ]
    }

    return new Response(
      JSON.stringify(response),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 }
    )
  }
})
