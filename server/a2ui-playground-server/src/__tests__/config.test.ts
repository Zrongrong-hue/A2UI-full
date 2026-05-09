/**
 * Server 配置管理单元测试
 */

import { createConfigManager } from '../config';

// Mock process.env
const originalEnv = process.env;

describe('ConfigManager', () => {
  beforeEach(() => {
    // 重置环境变量
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  describe('创建配置管理器', () => {
    test('应该使用默认配置创建 ConfigManager', () => {
      const configManager = createConfigManager();
      
      expect(configManager).toBeDefined();
      expect(configManager.get('port')).toBe(3001);
      expect(configManager.get('host')).toBe('localhost');
    });

    test('应该从环境变量读取配置', () => {
      process.env.PORT = '4000';
      process.env.HOST = '0.0.0.0';
      
      const configManager = createConfigManager();
      
      expect(configManager.get('port')).toBe(4000);
      expect(configManager.get('host')).toBe('0.0.0.0');
    });

    test('应该支持自定义配置覆盖', () => {
      const customConfig = {
        port: 5000,
        host: '127.0.0.1',
      };
      
      const configManager = createConfigManager(customConfig);
      
      expect(configManager.get('port')).toBe(5000);
      expect(configManager.get('host')).toBe('127.0.0.1');
    });
  });

  describe('配置获取', () => {
    test('应该正确获取配置值', () => {
      const configManager = createConfigManager();
      
      expect(configManager.get('port')).toBeDefined();
      expect(configManager.get('host')).toBeDefined();
      expect(configManager.get('debug')).toBeDefined();
    });

    test('获取不存在的配置应该返回 undefined', () => {
      const configManager = createConfigManager();
      
      expect(configManager.get('nonExistent')).toBeUndefined();
    });

    test('应该支持获取所有配置', () => {
      const configManager = createConfigManager();
      const allConfig = configManager.getAll();
      
      expect(allConfig).toBeDefined();
      expect(typeof allConfig).toBe('object');
    });
  });

  describe('配置更新', () => {
    test('应该支持动态更新配置', () => {
      const configManager = createConfigManager();
      
      configManager.set('port', 6000);
      expect(configManager.get('port')).toBe(6000);
    });

    test('应该支持批量更新配置', () => {
      const configManager = createConfigManager();
      
      configManager.setMultiple({
        port: 7000,
        host: 'test.com',
      });
      
      expect(configManager.get('port')).toBe(7000);
      expect(configManager.get('host')).toBe('test.com');
    });
  });

  describe('配置验证', () => {
    test('应该验证必需配置', () => {
      const configManager = createConfigManager();
      
      expect(() => configManager.validate(['port', 'host'])).not.toThrow();
    });

    test('应该在缺少必需配置时抛出错误', () => {
      const configManager = createConfigManager();
      
      expect(() => configManager.validate(['nonExistent'])).toThrow();
    });
  });

  describe('LLM 配置', () => {
    test('应该正确读取 LLM Provider 配置', () => {
      process.env.LLM_PROVIDER = 'dashscope';
      process.env.DASHSCOPE_API_KEY = 'test-key';
      
      const configManager = createConfigManager();
      
      expect(configManager.get('llmProvider')).toBe('dashscope');
      expect(configManager.get('dashscopeApiKey')).toBe('test-key');
    });

    test('应该支持 OpenAI 配置', () => {
      process.env.OPENAI_API_KEY = 'openai-test-key';
      process.env.OPENAI_BASE_URL = 'https://api.openai.com/v1';
      
      const configManager = createConfigManager();
      
      expect(configManager.get('openaiApiKey')).toBe('openai-test-key');
      expect(configManager.get('openaiBaseUrl')).toBe('https://api.openai.com/v1');
    });
  });

  describe('CORS 配置', () => {
    test('应该正确读取 CORS 配置', () => {
      process.env.ENABLE_CORS = 'true';
      
      const configManager = createConfigManager();
      
      expect(configManager.get('enableCors')).toBe(true);
    });

    test('应该默认启用 CORS', () => {
      const configManager = createConfigManager();
      
      expect(configManager.get('enableCors')).toBe(true);
    });
  });

  describe('调试模式', () => {
    test('应该正确读取调试模式配置', () => {
      process.env.DEBUG = 'true';
      
      const configManager = createConfigManager();
      
      expect(configManager.get('debug')).toBe(true);
    });

    test('应该默认关闭调试模式', () => {
      const configManager = createConfigManager();
      
      expect(configManager.get('debug')).toBe(false);
    });
  });
});
