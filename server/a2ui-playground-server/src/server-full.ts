/**
 * A2UI Playground Server - 完整版
 * 整合 ConfigManager, SSEManager, 和中间件
 */

import 'dotenv/config';
import Koa from 'koa';
import Router from 'koa-router';
import bodyParser from 'koa-body';
import cors from '@koa/cors';
import OpenAI from 'openai';
import { createConfigManager } from './config';
import { createSSEManager } from './sse';
import { createAuthMiddleware } from './middleware/auth';
import { createRateLimitMiddleware } from './middleware/rateLimit';
import { createRouter } from './routes/handlers';
import { createA2UIAgent } from './agent';
import { createProtocolGenerator } from './generator';

// 创建配置管理器
const configManager = createConfigManager({
  port: process.env.PORT ? parseInt(process.env.PORT, 10) : 3001,
  host: process.env.HOST || 'localhost',
  llmApiKey: process.env.DASHSCOPE_API_KEY || process.env.OPENAI_API_KEY || '',
  llmBaseUrl: process.env.DASHSCOPE_BASE_URL || process.env.OPENAI_BASE_URL,
  llmProvider: process.env.LLM_PROVIDER || 'dashscope',
  defaultModel: process.env.DEFAULT_MODEL || 'qwen-turbo',
  enableCors: true,
  debug: process.env.DEBUG === 'true',
  sseTimeout: 5 * 60 * 1000,
});

const config = configManager.getConfig();

// 创建 Koa 应用
const app = new Koa();
const router = new Router();

// 中间件配置
const authConfig = {
  apiKeys: process.env.API_KEYS?.split(',') || [],
  enabled: process.env.ENABLE_AUTH === 'true',
  excludePaths: ['/health', '/api/health'],
};

const rateLimitConfig = {
  windowMs: 60 * 1000, // 1 分钟
  maxRequests: 100, // 每分钟最多 100 个请求
  enabled: process.env.ENABLE_RATE_LIMIT === 'true',
  excludePaths: ['/health'],
};

// 使用中间件
if (config.enableCors) {
  app.use(cors());
}

app.use(bodyParser({ json: true, text: true }));

// 认证中间件
if (authConfig.enabled) {
  app.use(createAuthMiddleware(authConfig));
  console.log('[Server] Auth middleware enabled');
}

// 限流中间件
if (rateLimitConfig.enabled) {
  app.use(createRateLimitMiddleware(rateLimitConfig));
  console.log('[Server] Rate limit middleware enabled');
}

// 日志中间件
app.use(async (ctx, next) => {
  const start = Date.now();
  await next();
  const ms = Date.now() - start;
  console.log(`[HTTP] ${ctx.method} ${ctx.url} - ${ctx.status} (${ms}ms)`);
});

// 创建核心组件
const sseManager = createSSEManager(30000);
const agent = createA2UIAgent(configManager, {
  model: config.defaultModel,
  temperature: 0.7,
  maxTokens: 4096,
});
const protocolGenerator = createProtocolGenerator({
  autoFix: true,
  strict: false,
  defaultSurfaceId: 'main',
});

// 创建路由处理器
const handlers = createRouter(agent, protocolGenerator, sseManager);

// 注册路由
router.get('/health', handlers.healthCheck);
router.post('/api/chat', handlers.chat);
router.all('/api/chat/stream', handlers.chatStream);  // 支持 GET 和 POST
router.post('/api/event', handlers.handleEvent);
router.get('/api/sse/status', handlers.getSSEStatus);

app.use(router.routes());
app.use(router.allowedMethods());

// 错误处理
app.on('error', (err, ctx) => {
  console.error('[Server] Error:', err);
});

// 优雅关闭
const gracefulShutdown = (signal: string) => {
  console.log(`\n[Server] Received ${signal}, shutting down gracefully...`);
  
  sseManager.closeAll();
  
  setTimeout(() => {
    console.log('[Server] Forced shutdown');
    process.exit(1);
  }, 10000);
  
  process.exit(0);
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

// 启动服务器
const server = app.listen(config.port, () => {
  console.log(`
╔════════════════════════════════════════════════════════╗
║           A2UI Playground Server (Full)                ║
╠════════════════════════════════════════════════════════╣
║  URL:    http://${config.host}:${String(config.port).padStart(36 + config.host.length - 3)}║
║  Status: Running                                      ║
║  Provider: ${config.llmProvider.padEnd(29)}║
║  Model:  ${config.defaultModel.padEnd(36)}║
║  Debug:  ${String(config.debug).padEnd(30)}║
║  Auth:   ${String(authConfig.enabled).padEnd(30)}║
║  Rate Limit: ${String(rateLimitConfig.enabled).padEnd(24)}║
╚════════════════════════════════════════════════════════╝
  `);

  console.log('API Endpoints:');
  console.log('  GET  /health              - Health check');
  console.log('  POST /api/chat            - Chat (non-streaming)');
  console.log('  GET  /api/chat/stream     - Chat (SSE streaming)');
  console.log('  POST /api/event           - Handle UI events');
  console.log('  GET  /api/sse/status      - SSE connection status');
  console.log('\nPress Ctrl+C to stop the server\n');
});

// 处理服务器错误
server.on('error', (error) => {
  console.error('[Server] Server error:', error);
});

export default app;
export { app, server, sseManager, agent, protocolGenerator, configManager };
