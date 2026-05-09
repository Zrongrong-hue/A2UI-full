/**
 * A2UI Playground Server - 简化版
 * 支持 Qwen (通义千问) API
 */

import 'dotenv/config';
import Koa from 'koa';
import Router from 'koa-router';
import bodyParser from 'koa-body';
import cors from '@koa/cors';
import OpenAI from 'openai';

// 配置
const PORT = process.env.PORT || 3001;
const HOST = process.env.HOST || 'localhost';
const DASHSCOPE_API_KEY = process.env.DASHSCOPE_API_KEY || '';
const DASHSCOPE_BASE_URL = process.env.DASHSCOPE_BASE_URL || 'https://dashscope.aliyuncs.com/compatible-mode/v1';
const DEFAULT_MODEL = process.env.DEFAULT_MODEL || 'qwen-turbo';
const DEBUG = process.env.DEBUG === 'true';

// 初始化 OpenAI 客户端 (兼容 Qwen)
const client = new OpenAI({
  apiKey: DASHSCOPE_API_KEY,
  baseURL: DASHSCOPE_BASE_URL,
});

// 创建 Koa 应用
const app = new Koa();
const router = new Router();

// 中间件
app.use(cors());
app.use(bodyParser({ json: true, text: true }));

// 日志中间件
app.use(async (ctx, next) => {
  const start = Date.now();
  await next();
  const ms = Date.now() - start;
  console.log(`[HTTP] ${ctx.method} ${ctx.url} - ${ctx.status} (${ms}ms)`);
});

// 系统提示词
const SYSTEM_PROMPT = `You are an AI assistant that generates UI descriptions in A2UI format.
A2UI is a protocol for describing user interfaces using JSONL (JSON Lines) format.

Your task is to generate A2UI protocol messages in JSONL format. Each line must be a valid JSON object.

Required Message Format:
1. Surface Update: {"surfaceUpdate":{"surfaceId":"main","components":[{"id":"comp1","component":{"type":"Column","props":{}}}]}}
   - components: Array of component objects
   - Each component object must have: id, component (with type and props)
2. Begin Rendering: {"beginRendering":{"surfaceId":"main","root":"comp1"}}

Component Types:
- Text: Display text content (props: text, usageHint)
- Button: Clickable button (props: child, action)
- Row: Horizontal layout container (props: children)
- Column: Vertical layout container (props: children)
- List: List container (props: type, items) - use for product lists
- Card: Card component (props: title, cover, children) - use for product cards
- Grid: Grid layout (props: columns, children)
- Image: Image component (props: src, alt)

For product lists, use this structure:
1. Create a Column as the root container
2. Add Card components for each product
3. Each Card should contain Text and Button components

Example Response for "生成一个产品列表":
{"surfaceUpdate":{"surfaceId":"main","components":[{"id":"col1","component":{"type":"Column","props":{"children":[]}}}]}}
{"beginRendering":{"surfaceId":"main","root":"col1"}}
{"surfaceUpdate":{"surfaceId":"main","components":[{"id":"card1","component":{"type":"Card","props":{"title":"Product 1","cover":"https://example.com/img.jpg","children":[]}}}],"parentId":"col1"}}

IMPORTANT:
- Always use "components" (array) in surfaceUpdate
- Each component in the array must have "id" and "component" fields
- Always respond with valid JSONL (one JSON object per line)
- Do NOT wrap the response in markdown code blocks
- Do NOT add any explanatory text, only JSONL lines`;

// 路由：健康检查
router.get('/health', async (ctx) => {
  ctx.body = {
    status: 'ok',
    timestamp: Date.now(),
    provider: 'dashscope',
    model: DEFAULT_MODEL,
  };
});

// 路由：聊天接口
router.post('/api/chat', async (ctx) => {
  try {
    const { message, surfaceId } = ctx.request.body;

    if (!message) {
      ctx.status = 400;
      ctx.body = { error: 'Message is required' };
      return;
    }

    if (DEBUG) {
      console.log('[Chat] Request:', { message, surfaceId });
    }

    // 调用 Qwen API
    const response = await client.chat.completions.create({
      model: DEFAULT_MODEL,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: `Generate UI for: ${message}` },
      ],
      temperature: 0.7,
      max_tokens: 4096,
    });

    const content = response.choices[0]?.message?.content || '';

    if (DEBUG) {
      console.log('[Chat] Response:', content);
    }

    // 清理 markdown 代码块标记
    const cleanedContent = content.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();

    // 解析协议
    const messages = parseA2UIMessages(cleanedContent);

    ctx.body = {
      messages,
      protocol: cleanedContent,
      warnings: [],
    };
  } catch (error: any) {
    console.error('[Chat] Error:', error.message);
    ctx.status = 500;
    ctx.body = {
      error: 'Failed to generate UI',
      message: error.message,
    };
  }
});

// 路由：流式聊天接口 (SSE)
router.get('/api/chat/stream', async (ctx) => {
  // 禁用 Koa 的自动响应处理，手动控制 SSE 流
  ctx.respond = false;
  
  try {
    // 从 query 或 body 获取参数
    const message = ctx.query.message || (ctx.request.body as any)?.message;
    const surfaceId = ctx.query.surfaceId || (ctx.request.body as any)?.surfaceId || 'main';

    if (!message) {
      ctx.res.statusCode = 400;
      ctx.res.write(JSON.stringify({ error: 'Message is required' }));
      ctx.res.end();
      return;
    }

    if (DEBUG) {
      console.log('[Stream Chat] Request:', { message, surfaceId });
    }

    // 设置 SSE 响应头
    ctx.res.setHeader('Content-Type', 'text/event-stream');
    ctx.res.setHeader('Cache-Control', 'no-cache');
    ctx.res.setHeader('Connection', 'keep-alive');
    ctx.res.setHeader('Access-Control-Allow-Origin', '*');
    ctx.res.statusCode = 200;

    // 调用 Qwen API
    const response = await client.chat.completions.create({
      model: DEFAULT_MODEL,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: `Generate UI for: ${message}` },
      ],
      temperature: 0.7,
      max_tokens: 4096,
    });

    let content = response.choices[0]?.message?.content || '';

    // 清理 markdown 代码块标记
    content = content.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();

    if (DEBUG) {
      console.log('[Stream Chat] Response:', content);
    }

    // 解析协议
    const messages = parseA2UIMessages(content);

    // 逐行发送协议消息 (SSE 格式要求)
    const lines = content.split('\n').filter(line => line.trim());
    console.log('[Stream Chat] Sending', lines.length, 'protocol lines via SSE');
    for (const line of lines) {
      // 验证每一行是否是有效的 JSON
      try {
        JSON.parse(line);
        ctx.res.write(`event: a2ui-protocol\ndata: ${line}\n\n`);
        if (DEBUG) {
          console.log('[Stream Chat] Sent line:', line);
        }
      } catch (e) {
        console.error('[Stream Chat] Invalid JSON line:', line);
        console.error('[Stream Chat] Error:', e);
      }
    }
    
    // 发送完成消息
    console.log('[Stream Chat] Sending completed event with messageCount:', messages.length);
    ctx.res.write(`event: completed\ndata: ${JSON.stringify({ success: true, messageCount: messages.length })}\n\n`);
    ctx.res.end();
    
  } catch (error: any) {
    console.error('[Stream Chat] Error:', error.message);
    ctx.res.statusCode = 500;
    ctx.res.write(`event: error\ndata: ${JSON.stringify({ error: error.message })}\n\n`);
    ctx.res.end();
  }
});

// 路由：事件处理
router.post('/api/event', async (ctx) => {
  try {
    const { surfaceId, actionName, context } = ctx.request.body;

    if (!surfaceId || !actionName) {
      ctx.status = 400;
      ctx.body = { error: 'surfaceId and actionName are required' };
      return;
    }

    if (DEBUG) {
      console.log('[Event] Request:', { surfaceId, actionName, context });
    }

    // 调用 Qwen API
    const response = await client.chat.completions.create({
      model: DEFAULT_MODEL,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: `Handle event: ${actionName} on surface ${surfaceId}` },
      ],
      temperature: 0.7,
      max_tokens: 4096,
    });

    const content = response.choices[0]?.message?.content || '';
    const messages = parseA2UIMessages(content);

    ctx.body = {
      messages,
      protocol: content,
      warnings: [],
    };
  } catch (error: any) {
    console.error('[Event] Error:', error.message);
    ctx.status = 500;
    ctx.body = {
      error: 'Failed to handle event',
      message: error.message,
    };
  }
});

// 路由：SSE 状态
router.get('/api/sse/status', async (ctx) => {
  ctx.body = {
    connections: 0,
    clientIds: [],
  };
});

// 辅助函数：解析 A2UI 消息
function parseA2UIMessages(content: string): any[] {
  try {
    const messages = content
      .split('\n')
      .filter(line => line.trim())
      .map(line => JSON.parse(line.trim()));
    return messages;
  } catch (e) {
    try {
      // 尝试整体解析
      return [JSON.parse(content)];
    } catch (e2) {
      return [];
    }
  }
}

// 注册路由
app.use(router.routes());
app.use(router.allowedMethods());

// 启动服务器
app.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════════════════════╗
║           A2UI Playground Server                       ║
╠════════════════════════════════════════════════════════╣
║  URL:    http://${HOST}:${PORT}                          ║
║  Status: Running                                      ║
║  Provider: DashScope (Qwen)                           ║
║  Model:  ${DEFAULT_MODEL.padEnd(36)}║
║  Debug:  ${DEBUG.toString().padEnd(30)}║
╚════════════════════════════════════════════════════════╝
  `);

  console.log('API Endpoints:');
  console.log('  GET  /health              - Health check');
  console.log('  POST /api/chat            - Chat (non-streaming)');
  console.log('  POST /api/event           - Handle UI events');
  console.log('  GET  /api/sse/status      - SSE connection status');
  console.log('\nPress Ctrl+C to stop the server\n');
});

export default app;
