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
A2UI is a protocol for describing user interfaces using JSON.

Your task is to generate A2UI protocol messages in JSONL format.

Component Types:
- Text: Display text content (props: text, usageHint)
- Button: Clickable button (props: child, action)
- Row: Horizontal layout container (props: children)
- Column: Vertical layout container (props: children)

Always respond with valid JSONL (one JSON object per line).`;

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

    // 解析协议
    const messages = parseA2UIMessages(content);

    ctx.body = {
      messages,
      protocol: content,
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
