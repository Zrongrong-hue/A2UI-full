/**
 * A2UIAgent 单元测试
 */

import { createA2UIAgent } from '../agent/A2UIAgent';
import { createConfigManager } from '../config';

// Mock OpenAI SDK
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

describe('A2UIAgent', () => {
  let mockOpenAI: jest.Mocked<any>;
  let configManager: ReturnType<typeof createConfigManager>;

  beforeEach(() => {
    jest.clearAllMocks();
    
    // 设置配置
    process.env.DASHSCOPE_API_KEY = 'test-api-key';
    process.env.DASHSCOPE_BASE_URL = 'https://test.dashscope.com/v1';
    process.env.DEFAULT_MODEL = 'qwen-turbo';
    
    configManager = createConfigManager();
    mockOpenAI = new (OpenAI as any)();
  });

  describe('Agent 创建', () => {
    test('应该成功创建 A2UIAgent', () => {
      const agent = createA2UIAgent(configManager);
      
      expect(agent).toBeDefined();
      expect(agent.chat).toBeDefined();
      expect(agent.chatStream).toBeDefined();
      expect(agent.generateUIResponse).toBeDefined();
    });

    test('应该使用配置中的 API Key', () => {
      const agent = createA2UIAgent(configManager);
      
      expect(agent).toBeDefined();
      // 验证 OpenAI 客户端使用了正确的配置
      expect(OpenAI).toHaveBeenCalledWith(
        expect.objectContaining({
          apiKey: 'test-api-key',
          baseURL: 'https://test.dashscope.com/v1',
        })
      );
    });
  });

  describe('聊天功能', () => {
    test('应该成功处理聊天请求', async () => {
      const mockResponse = {
        choices: [
          {
            message: {
              content: '{"type": "surfaceUpdate"}\n{"type": "beginRendering"}',
            },
          },
        ],
      };

      mockOpenAI.chat.completions.create.mockResolvedValue(mockResponse);

      const agent = createA2UIAgent(configManager);
      const messages = [
        { role: 'user' as const, content: '创建一个页面' },
      ];

      const result = await agent.chat(messages);

      expect(result).toBe('{"type": "surfaceUpdate"}\n{"type": "beginRendering"}');
      expect(mockOpenAI.chat.completions.create).toHaveBeenCalledWith(
        expect.objectContaining({
          messages: expect.arrayContaining([
            expect.objectContaining({
              role: 'system',
            }),
            expect.objectContaining({
              role: 'user',
              content: '创建一个页面',
            }),
          ]),
          model: 'qwen-turbo',
        })
      );
    });

    test('应该处理空响应', async () => {
      const mockResponse = {
        choices: [
          {
            message: {
              content: '',
            },
          },
        ],
      };

      mockOpenAI.chat.completions.create.mockResolvedValue(mockResponse);

      const agent = createA2UIAgent(configManager);
      const messages = [
        { role: 'user' as const, content: '测试' },
      ];

      const result = await agent.chat(messages);

      expect(result).toBe('');
    });

    test('应该处理 API 错误', async () => {
      mockOpenAI.chat.completions.create.mockRejectedValue(
        new Error('API Error')
      );

      const agent = createA2UIAgent(configManager);
      const messages = [
        { role: 'user' as const, content: '测试' },
      ];

      await expect(agent.chat(messages)).rejects.toThrow('API Error');
    });
  });

  describe('流式聊天', () => {
    test('应该成功处理流式请求', async () => {
      const mockStream = [
        { choices: [{ delta: { content: '{"type":' } }] },
        { choices: [{ delta: { content: ' "surfaceUpdate"}\n' } }] },
        { choices: [{ delta: { content: '{"type": "beginRendering"}' } }] },
      ];

      mockOpenAI.chat.completions.create.mockResolvedValue({
        [Symbol.asyncIterator]: async function* () {
          for (const chunk of mockStream) {
            yield chunk;
          }
        },
      });

      const agent = createA2UIAgent(configManager);
      const messages = [
        { role: 'user' as const, content: '创建页面' },
      ];

      const chunks: string[] = [];
      const result = await agent.chatStream(messages, (chunk) => {
        chunks.push(chunk);
      });

      expect(chunks.length).toBeGreaterThan(0);
      expect(result).toContain('surfaceUpdate');
    });

    test('应该调用 onChunk 回调', async () => {
      const mockChunk = {
        choices: [
          {
            delta: {
              content: 'test content',
            },
          },
        ],
      };

      mockOpenAI.chat.completions.create.mockResolvedValue({
        [Symbol.asyncIterator]: async function* () {
          yield mockChunk;
        },
      });

      const agent = createA2UIAgent(configManager);
      const messages = [
        { role: 'user' as const, content: '测试' },
      ];

      const onChunk = jest.fn();
      await agent.chatStream(messages, onChunk);

      expect(onChunk).toHaveBeenCalled();
    });
  });

  describe('UI 响应生成', () => {
    test('应该生成有效的 UI 响应', async () => {
      const mockProtocol = `{"surfaceUpdate": {"surfaceId": "main", "components": []}}
{"beginRendering": {"surfaceId": "main", "root": "root"}}`;

      mockOpenAI.chat.completions.create.mockResolvedValue({
        choices: [
          {
            message: {
              content: mockProtocol,
            },
          },
        ],
      });

      const agent = createA2UIAgent(configManager);
      const request = {
        message: '创建一个欢迎页面',
        surfaceId: 'main',
      };

      const result = await agent.generateUIResponse(request);

      expect(result).toContain('surfaceUpdate');
      expect(result).toContain('beginRendering');
    });

    test('应该包含系统提示词', async () => {
      mockOpenAI.chat.completions.create.mockResolvedValue({
        choices: [
          {
            message: {
              content: 'response',
            },
          },
        ],
      });

      const agent = createA2UIAgent(configManager);
      const request = {
        message: '测试',
        surfaceId: 'test',
      };

      await agent.generateUIResponse(request);

      expect(mockOpenAI.chat.completions.create).toHaveBeenCalledWith(
        expect.objectContaining({
          messages: expect.arrayContaining([
            expect.objectContaining({
              role: 'system',
              content: expect.stringContaining('A2UI'),
            }),
          ]),
        })
      );
    });
  });

  describe('配置选项', () => {
    test('应该支持自定义模型参数', async () => {
      mockOpenAI.chat.completions.create.mockResolvedValue({
        choices: [
          {
            message: {
              content: 'response',
            },
          },
        ],
      });

      const customConfig = {
        model: 'custom-model',
        temperature: 0.8,
        maxTokens: 2048,
      };

      const agent = createA2UIAgent(configManager, customConfig);
      const messages = [
        { role: 'user' as const, content: '测试' },
      ];

      await agent.chat(messages);

      expect(mockOpenAI.chat.completions.create).toHaveBeenCalledWith(
        expect.objectContaining({
          model: 'custom-model',
          temperature: 0.8,
          max_tokens: 2048,
        })
      );
    });
  });
});
