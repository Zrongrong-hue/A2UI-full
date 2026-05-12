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

/**
 * 修复 AI 生成的错误组件格式
 * 将 {"type": "X", "props": {...}} 转换为 {"X": {...}}
 */
function fixComponentFormat(component: any): any {
  if (!component || !component.component) {
    return component;
  }
  
  const comp = component.component;
  
  // 如果是错误格式：{"type": "X", "props": {...}}
  if (comp.type && typeof comp.type === 'string' && comp.props !== undefined) {
    const componentType = comp.type;
    const props = comp.props;
    
    // 转换为正确格式：{"X": {...}}
    return {
      ...component,
      component: {
        [componentType]: props
      }
    };
  }
  
  return component;
}

/**
 * 修复协议中的组件格式错误
 */
function fixProtocolFormat(protocol: string): string {
  try {
    const lines = protocol.trim().split('\n');
    const fixedLines = lines.map((line, index) => {
      // 清理行首尾的空白字符
      const trimmedLine = line.trim();
      
      try {
        const obj = JSON.parse(trimmedLine);
        
        // 处理 surfaceUpdate 消息
        if (obj.surfaceUpdate && obj.surfaceUpdate.components) {
          console.log(`[Fix] Line ${index + 1}: Found surfaceUpdate with ${obj.surfaceUpdate.components.length} components`);
          obj.surfaceUpdate.components = obj.surfaceUpdate.components.map((comp: any, compIndex: number) => {
            const fixed = fixComponentFormat(comp);
            if (fixed !== comp) {
              console.log(`[Fix] Component ${compIndex + 1}: Fixed format from "${comp.component?.type}" to "${Object.keys(fixed.component)[0]}"`);
            }
            return fixed;
          });
        }
        
        const result = JSON.stringify(obj);
        console.log(`[Fix] Line ${index + 1} fixed, length: ${result.length}`);
        return result;
      } catch (e) {
        console.error(`[Fix] Line ${index + 1} parse error:`, (e as Error).message);
        console.error(`[Fix] Line content (first 300 chars):`, trimmedLine.substring(0, 300));
        // 尝试修复常见的 JSON 错误
        return tryFixJSON(trimmedLine);
      }
    });
    
    const result = fixedLines.join('\n');
    console.log('[Fix] Protocol fixed successfully, total lines:', fixedLines.length);
    return result;
  } catch (e) {
    console.error('[Fix] Protocol fix failed:', (e as Error).message);
    return protocol; // 整体解析失败则返回原始协议
  }
}

/**
 * 尝试修复常见的 JSON 错误
 */
function tryFixJSON(line: string): string {
  // 如果已经是有效 JSON，直接返回
  try {
    JSON.parse(line);
    return line;
  } catch {
    // 尝试修复：移除末尾的逗号
    if (line.endsWith(',')) {
      const fixed = line.slice(0, -1);
      try {
        JSON.parse(fixed);
        console.log('[Fix] Removed trailing comma');
        return fixed;
      } catch {}
    }
    
    // 尝试修复：替换单引号为双引号（不完美，但可以尝试）
    const fixed = line.replace(/'/g, '"');
    try {
      JSON.parse(fixed);
      console.log('[Fix] Replaced single quotes with double quotes');
      return fixed;
    } catch {}
    
    // 无法修复，返回原始行
    console.log('[Fix] Cannot fix JSON, returning original');
    return line;
  }
}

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

⚠️ CRITICAL: Component Format - You MUST use this EXACT structure:
{"id": "my-id", "component": {"ComponentType": {properties}}}
- ComponentType is the KEY (e.g., "Column", "Text", "Button")
- Properties go directly inside the component object (NOT in a "props" field)
- DO NOT use "type" or "props" fields!

Required Message Format:
1. Surface Update: {"surfaceUpdate":{"surfaceId":"main","components":[{"id":"comp1","component":{"Column":{"children":["child1","child2"]}}}]}}
   - components: Array of component objects (REQUIRED - must include ALL components in ONE message)
   - Each component object must have: id, component (with ComponentType as key)
   - IMPORTANT: Include ALL child components in the SAME surfaceUpdate message
2. Begin Rendering: {"beginRendering":{"surfaceId":"main","root":"comp1"}}

Component ID Naming Convention (IMPORTANT):
- Use semantic, readable names: "welcomeTitle", "loginButton", "usernameInput"
- Format: [purpose][type] - e.g., "titleMain", "btnSubmit", "inputUsername"
- DO NOT use generic names like "text1", "btn1", "comp1"
- DO use meaningful names that describe the component's purpose

Button Text Convention (CRITICAL):
- When creating a Button, ALWAYS create a child Text component with the ACTUAL display text
- Example: 
  - Button: {"id": "submitBtn", "component": {"Button": {"child": "submitBtnText", "action": {"name": "submit"}}}}
  - Text: {"id": "submitBtnText", "component": {"Text": {"text": "提交"}}}  // ← Use ACTUAL text here!
- The Text component's "text" property should contain the REAL display text (e.g., "提交", "编辑", "删除")
- DO NOT use the component ID as the display text

Component Types (CORRECT FORMAT):
- Text: {"id": "t1", "component": {"Text": {"text": "Hello"}}}
- Button: {"id": "b1", "component": {"Button": {"child": "t1", "action": {"name": "click"}}}}
- Row: {"id": "r1", "component": {"Row": {"children": ["c1", "c2"]}}}
- Column: {"id": "c1", "component": {"Column": {"children": ["t1", "b1"]}}}
- List: {"id": "l1", "component": {"List": {"type": "vertical", "items": []}}}
- Card: {"id": "card1", "component": {"Card": {"title": "Title", "child": "content"}}}
- Grid: {"id": "g1", "component": {"Grid": {"columns": 2, "children": ["c1", "c2"]}}}
- Image: {"id": "img1", "component": {"Image": {"src": "url", "alt": "description"}}}
- TextField: {"id": "input1", "component": {"TextField": {"label": "Name", "text": {"path": "/name"}, "textFieldType": "shortText"}}}

CRITICAL RULES:
1. ALL components (including children, grandchildren) must be in ONE surfaceUpdate message
2. EVERY container component (Column, Row, Card, etc.) MUST declare its children in the "children" property
   - Example: {"id": "parentCol", "component": {"Column": {"children": ["child1", "child2"]}}}
   - The "children" array must contain the IDs of ALL direct child components
3. For Button with text, create BOTH the Button AND its Text child
   - Button: {"id": "btnSubmit", "component": {"Button": {"child": "btnSubmitText", "action": {"name": "submit"}}}}
   - Text: {"id": "btnSubmitText", "component": {"Text": {"text": "Submit"}}}
4. Define components from parent to children in the array
5. Use semantic component IDs that describe their purpose
6. IMPORTANT: If a component has children, those children MUST be defined in the same surfaceUpdate message
7. DOUBLE CHECK: Every component ID mentioned in a "children" array must exist as a component in the same message
8. MOST IMPORTANT: NEVER use "type" or "props" fields! Always use ComponentType as the key!

Example Response for "创建一个欢迎页面，包含标题和按钮":
{"surfaceUpdate":{"surfaceId":"main","components":[{"id":"welcomeColumn","component":{"type":"Column","props":{"children":["welcomeTitle","welcomeButton"]}}},{"id":"welcomeTitle","component":{"type":"Text","props":{"text":"Welcome to A2UI","usageHint":"heading"}}},{"id":"welcomeButton","component":{"type":"Button","props":{"child":"welcomeButtonText","action":{"name":"click","context":[]}}}},{"id":"welcomeButtonText","component":{"type":"Text","props":{"text":"Get Started"}}}]}}
{"beginRendering":{"surfaceId":"main","root":"welcomeColumn"}}

Example Response for "生成一个产品列表":
{"surfaceUpdate":{"surfaceId":"main","components":[{"id":"productListColumn","component":{"type":"Column","props":{"children":["productCard1","productCard2"]}}},{"id":"productCard1","component":{"type":"Card","props":{"title":"Product 1","cover":"https://example.com/img1.jpg","children":["product1Desc","product1BuyBtn"]}}},{"id":"product1Desc","component":{"type":"Text","props":{"text":"Description of Product 1"}}},{"id":"product1BuyBtn","component":{"type":"Button","props":{"child":"product1BuyBtnText","action":{"name":"buy","context":[]}}}},{"id":"product1BuyBtnText","component":{"type":"Text","props":{"text":"Buy Now"}}},{"id":"productCard2","component":{"type":"Card","props":{"title":"Product 2","cover":"https://example.com/img2.jpg","children":["product2Desc","product2BuyBtn"]}}},{"id":"product2Desc","component":{"type":"Text","props":{"text":"Description of Product 2"}}},{"id":"product2BuyBtn","component":{"type":"Button","props":{"child":"product2BuyBtnText","action":{"name":"buy","context":[]}}}},{"id":"product2BuyBtnText","component":{"type":"Text","props":{"text":"Buy Now"}}}]}}
{"beginRendering":{"surfaceId":"main","root":"productListColumn"}}

Example Response for "创建一个产品列表页，包含新增、修改、删除功能":
{"surfaceUpdate":{"surfaceId":"main","components":[{"id":"pageColumn","component":{"type":"Column","props":{"children":["pageHeader","actionRow","productTable"]}}},{"id":"pageHeader","component":{"type":"Text","props":{"text":"产品管理","usageHint":"heading"}}},{"id":"actionRow","component":{"type":"Row","props":{"children":["addButton"]}}},{"id":"addButton","component":{"type":"Button","props":{"child":"addBtnText","action":{"name":"add","context":[]}}}},{"id":"addBtnText","component":{"type":"Text","props":{"text":"新增产品"}}},{"id":"productTable","component":{"type":"Column","props":{"children":["tableHeader","productRow1","productRow2"]}}},{"id":"tableHeader","component":{"type":"Row","props":{"children":["headerId","headerName","headerActions"]}}},{"id":"headerId","component":{"type":"Text","props":{"text":"ID"}}},{"id":"headerName","component":{"type":"Text","props":{"text":"名称"}}},{"id":"headerActions","component":{"type":"Text","props":{"text":"操作"}}},{"id":"productRow1","component":{"type":"Row","props":{"children":["row1Id","row1Name","row1Actions"]}}},{"id":"row1Id","component":{"type":"Text","props":{"text":"1"}}},{"id":"row1Name","component":{"type":"Text","props":{"text":"产品 A"}}},{"id":"row1Actions","component":{"type":"Row","props":{"children":["editBtn1","deleteBtn1"]}}},{"id":"editBtn1","component":{"type":"Button","props":{"child":"editBtn1Text","action":{"name":"edit","context":[{"key":"id","valueString":"1"}]}}}},{"id":"editBtn1Text","component":{"type":"Text","props":{"text":"编辑"}}},{"id":"deleteBtn1","component":{"type":"Button","props":{"child":"deleteBtn1Text","action":{"name":"delete","context":[{"key":"id","valueString":"1"}]}}}},{"id":"deleteBtn1Text","component":{"type":"Text","props":{"text":"删除"}}},{"id":"productRow2","component":{"type":"Row","props":{"children":["row2Id","row2Name","row2Actions"]}}},{"id":"row2Id","component":{"type":"Text","props":{"text":"2"}}},{"id":"row2Name","component":{"type":"Text","props":{"text":"产品 B"}}},{"id":"row2Actions","component":{"type":"Row","props":{"children":["editBtn2","deleteBtn2"]}}},{"id":"editBtn2","component":{"type":"Button","props":{"child":"editBtn2Text","action":{"name":"edit","context":[{"key":"id","valueString":"2"}]}}}},{"id":"editBtn2Text","component":{"type":"Text","props":{"text":"编辑"}}},{"id":"deleteBtn2","component":{"type":"Button","props":{"child":"deleteBtn2Text","action":{"name":"delete","context":[{"key":"id","valueString":"2"}]}}}},{"id":"deleteBtn2Text","component":{"type":"Text","props":{"text":"删除"}}}]}}
{"beginRendering":{"surfaceId":"main","root":"pageColumn"}}

IMPORTANT:
- ALWAYS include ALL components in ONE surfaceUpdate message
- Each component in the array must have "id" and "component" fields
- Use "children" array to specify child component IDs
- ALWAYS use semantic, meaningful component IDs
- NEVER use generic names like "text1", "btn1", "comp1"
- ALWAYS respond with valid JSONL (one JSON object per line)
- Do NOT wrap the response in markdown code blocks
- Do NOT add any explanatory text, only JSONL lines
- NEVER leave "children" as empty array - ALWAYS list actual child component IDs`;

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

    // 修复 AI 生成的错误组件格式
    content = fixProtocolFormat(content);

    if (DEBUG) {
      console.log('[Stream Chat] Fixed protocol:', content.substring(0, 500) + '...');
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
