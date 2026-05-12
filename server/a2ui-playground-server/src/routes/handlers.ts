/**
 * API 路由处理器
 */

import { Context } from 'koa';
import type { A2UIAgent } from '../agent';
import type { ProtocolGenerator } from '../generator';
import type { SSEManager } from '../sse';

/**
 * 聊天请求接口
 */
interface ChatRequest {
  message: string;
  surfaceId?: string;
}

/**
 * 创建路由处理器
 */
export function createRouter(
  agent: A2UIAgent,
  protocolGenerator: ProtocolGenerator,
  sseManager: SSEManager
) {
  /**
   * 健康检查接口
   */
  async function healthCheck(ctx: Context) {
    ctx.body = {
      status: 'ok',
      timestamp: Date.now(),
      connections: sseManager.getConnectionCount(),
    };
  }

  /**
   * 聊天接口 (非流式)
   */
  async function chat(ctx: Context) {
    try {
      const { message, surfaceId }: ChatRequest = ctx.request.body;

      if (!message) {
        ctx.status = 400;
        ctx.body = { error: 'Message is required' };
        return;
      }

      console.log('[API] Chat request:', { message, surfaceId });

      // 生成 UI 响应
      const response = await agent.generateUIResponse(message, { surfaceId });

      // 解析协议
      const result = protocolGenerator.generate(response);

      if (!result.success) {
        ctx.status = 500;
        ctx.body = {
          error: 'Failed to generate protocol',
          details: result.errors,
        };
        return;
      }

      ctx.body = {
        messages: result.messages,
        protocol: protocolGenerator.serialize(result.messages),
        warnings: result.warnings,
      };
    } catch (error) {
      console.error('[API] Chat error:', error);
      ctx.status = 500;
      ctx.body = {
        error: 'Internal server error',
        message: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * 流式聊天接口 (SSE)
   */
  async function chatStream(ctx: Context) {
    try {
      const { message, surfaceId }: ChatRequest = ctx.request.body;

      if (!message) {
        ctx.status = 400;
        ctx.body = { error: 'Message is required' };
        return;
      }

      console.log('[API] Stream chat request:', { message, surfaceId });

      // 创建 SSE 连接
      const clientId = `client_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      const connection = sseManager.createConnection(ctx, clientId);
      await connection.init();

      // 流式生成响应
      let fullResponse = '';
      
      await agent.chatStream(
        [{ role: 'user', content: `Generate UI for: ${message}` }],
        (chunk) => {
          fullResponse += chunk;
          connection.sendMessage(chunk);
        }
      );

      // 记录 AI 生成的原始响应
      console.log('[API] AI raw response:', fullResponse.substring(0, 500) + '...');

      // 解析并发送最终协议
      const result = protocolGenerator.generate(fullResponse);
      
      console.log('[API] Parse result:', {
        success: result.success,
        messageCount: result.messages.length,
        errors: result.errors,
        warnings: result.warnings,
      });
      
      if (result.success) {
        connection.sendA2UIMessage(protocolGenerator.serialize(result.messages));
      } else {
        connection.sendError('Failed to generate protocol', result.errors);
      }

      // 发送完成消息
      connection.sendEvent('completed', {
        success: result.success,
        messageCount: result.messages.length,
        warnings: result.warnings,
      });

      // 保持连接一段时间
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      connection.close();
      sseManager.removeConnection(clientId);
    } catch (error) {
      console.error('[API] Stream chat error:', error);
      
      if (ctx.res.writable) {
        ctx.res.write(`event: error\ndata: ${JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' })}\n\n`);
        ctx.res.end();
      }
    }
  }

  /**
   * 事件处理接口
   */
  async function handleEvent(ctx: Context) {
    try {
      const { surfaceId, actionName, context } = ctx.request.body;

      if (!surfaceId || !actionName) {
        ctx.status = 400;
        ctx.body = { error: 'surfaceId and actionName are required' };
        return;
      }

      console.log('[API] Event request:', { surfaceId, actionName, context });

      // 生成 UI 响应
      const response = await agent.generateUIResponse(`Handle event: ${actionName}`, {
        surfaceId,
        event: { actionName, context },
      });

      // 解析协议
      const result = protocolGenerator.generate(response);

      if (!result.success) {
        ctx.status = 500;
        ctx.body = {
          error: 'Failed to generate protocol',
          details: result.errors,
        };
        return;
      }

      ctx.body = {
        messages: result.messages,
        protocol: protocolGenerator.serialize(result.messages),
        warnings: result.warnings,
      };
    } catch (error) {
      console.error('[API] Event error:', error);
      ctx.status = 500;
      ctx.body = {
        error: 'Internal server error',
        message: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * 获取 SSE 连接状态
   */
  async function getSSEStatus(ctx: Context) {
    ctx.body = {
      connections: sseManager.getConnectionCount(),
      clientIds: sseManager.getClientIds(),
    };
  }

  return {
    healthCheck,
    chat,
    chatStream,
    handleEvent,
    getSSEStatus,
  };
}
