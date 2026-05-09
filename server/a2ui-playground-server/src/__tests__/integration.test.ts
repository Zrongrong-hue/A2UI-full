/**
 * API 集成测试
 * 测试完整的 API 端点功能
 */

import request from 'supertest';
import { createApp } from '../src/index';
import { createConfigManager } from '../src/config';

// Mock OpenAI
jest.mock('openai', () => {
  return {
    __esModule: true,
    default: jest.fn().mockImplementation(() => ({
      chat: {
        completions: {
          create: jest.fn(),
        },
      },
    })),
  };
});

import OpenAI from 'openai';

describe('API Integration Tests', () => {
  let app: ReturnType<typeof createApp>;
  let mockOpenAI: jest.Mocked<any>;

  beforeAll(() => {
    // 设置测试配置
    process.env.PORT = '3001';
    process.env.DASHSCOPE_API_KEY = 'test-key';
    process.env.DEBUG = 'true';

    app = createApp();
    mockOpenAI = new (OpenAI as any)();
  });

  describe('GET /health', () => {
    test('应该返回健康状态', async () => {
      const response = await request(app.callback())
        .get('/health')
        .expect(200);

      expect(response.body.status).toBe('ok');
      expect(response.body.timestamp).toBeDefined();
      expect(typeof response.body.timestamp).toBe('number');
    });

    test('应该包含连接数信息', async () => {
      const response = await request(app.callback())
        .get('/health')
        .expect(200);

      expect(response.body.connections).toBeDefined();
      expect(typeof response.body.connections).toBe('number');
    });
  });

  describe('POST /api/chat', () => {
    beforeEach(() => {
      jest.clearAllMocks();
    });

    test('应该成功处理聊天请求', async () => {
      const mockResponse = {
        choices: [
          {
            message: {
              content: `{"type": "surfaceUpdate", "surfaceId": "main", "components": []}
{"type": "beginRendering", "surfaceId": "main", "root": "root"}`,
            },
          },
        ],
      };

      mockOpenAI.chat.completions.create.mockResolvedValue(mockResponse);

      const requestData = {
        message: '创建一个页面',
        surfaceId: 'main',
      };

      const response = await request(app.callback())
        .post('/api/chat')
        .send(requestData)
        .expect(200);

      expect(response.body.messages).toBeDefined();
      expect(response.body.protocol).toBeDefined();
      expect(response.body.warnings).toBeDefined();
      expect(Array.isArray(response.body.warnings)).toBe(true);
    });

    test('应该拒绝空消息', async () => {
      const response = await request(app.callback())
        .post('/api/chat')
        .send({ message: '' })
        .expect(400);

      expect(response.body.error).toBeDefined();
    });

    test('应该拒绝缺少消息的请求', async () => {
      const response = await request(app.callback())
        .post('/api/chat')
        .send({ surfaceId: 'main' })
        .expect(400);

      expect(response.body.error).toBeDefined();
    });

    test('应该处理 LLM API 错误', async () => {
      mockOpenAI.chat.completions.create.mockRejectedValue(
        new Error('API Error')
      );

      const response = await request(app.callback())
        .post('/api/chat')
        .send({ message: '测试', surfaceId: 'main' })
        .expect(500);

      expect(response.body.error).toBeDefined();
    });
  });

  describe('POST /api/event', () => {
    beforeEach(() => {
      jest.clearAllMocks();
    });

    test('应该成功处理事件请求', async () => {
      const mockResponse = {
        choices: [
          {
            message: {
              content: `{"type": "surfaceUpdate", "surfaceId": "main", "components": []}`,
            },
          },
        ],
      };

      mockOpenAI.chat.completions.create.mockResolvedValue(mockResponse);

      const requestData = {
        surfaceId: 'main',
        actionName: 'click_button',
        context: [
          { key: 'buttonId', valueString: 'submit' },
        ],
      };

      const response = await request(app.callback())
        .post('/api/event')
        .send(requestData)
        .expect(200);

      expect(response.body.messages).toBeDefined();
      expect(response.body.protocol).toBeDefined();
    });

    test('应该拒绝缺少 surfaceId 的请求', async () => {
      const response = await request(app.callback())
        .post('/api/event')
        .send({ actionName: 'click' })
        .expect(400);

      expect(response.body.error).toBeDefined();
    });

    test('应该拒绝缺少 actionName 的请求', async () => {
      const response = await request(app.callback())
        .post('/api/event')
        .send({ surfaceId: 'main' })
        .expect(400);

      expect(response.body.error).toBeDefined();
    });
  });

  describe('GET /api/sse/status', () => {
    test('应该返回 SSE 连接状态', async () => {
      const response = await request(app.callback())
        .get('/api/sse/status')
        .expect(200);

      expect(response.body.connections).toBeDefined();
      expect(response.body.clientIds).toBeDefined();
      expect(Array.isArray(response.body.clientIds)).toBe(true);
    });

    test('空状态应该返回 0 连接', async () => {
      const response = await request(app.callback())
        .get('/api/sse/status')
        .expect(200);

      expect(response.body.connections).toBe(0);
      expect(response.body.clientIds).toEqual([]);
    });
  });

  describe('CORS 支持', () => {
    test('应该包含 CORS 头', async () => {
      const response = await request(app.callback())
        .get('/health')
        .expect(200);

      expect(response.headers['access-control-allow-origin']).toBeDefined();
    });

    test('应该处理 OPTIONS 预检请求', async () => {
      const response = await request(app.callback())
        .options('/api/chat')
        .set('Access-Control-Request-Method', 'POST')
        .expect(204);

      expect(response.headers['access-control-allow-origin']).toBeDefined();
    });
  });

  describe('错误处理', () => {
    test('应该处理 404 错误', async () => {
      const response = await request(app.callback())
        .get('/non-existent')
        .expect(404);

      expect(response.body.error).toBeDefined();
    });

    test('应该处理不支持的方法', async () => {
      const response = await request(app.callback())
        .put('/health')
        .expect(405);

      expect(response.body.error).toBeDefined();
    });
  });

  describe('请求日志', () => {
    test('应该记录请求日志', async () => {
      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();

      await request(app.callback())
        .get('/health')
        .expect(200);

      expect(consoleSpy).toHaveBeenCalledWith(
        expect.stringContaining('[HTTP]')
      );

      consoleSpy.mockRestore();
    });
  });

  describe('响应时间', () => {
    test('健康检查应该快速响应', async () => {
      const start = Date.now();

      await request(app.callback())
        .get('/health')
        .expect(200);

      const duration = Date.now() - start;

      // 健康检查应该在 100ms 内完成
      expect(duration).toBeLessThan(100);
    });
  });

  describe('并发请求', () => {
    test('应该处理多个并发请求', async () => {
      const requests = Array(5).fill(null).map(() =>
        request(app.callback())
          .get('/health')
          .expect(200)
      );

      const responses = await Promise.all(requests);

      expect(responses).toHaveLength(5);
      responses.forEach(response => {
        expect(response.body.status).toBe('ok');
      });
    });
  });
});
