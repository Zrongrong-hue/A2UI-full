/**
 * Server 配置管理模块
 * 支持多种 LLM 提供商 (OpenAI, Qwen 等)
 */

export interface ServerConfig {
  /** 服务器端口 */
  port: number;
  /** 服务器主机 */
  host: string;
  /** LLM API 密钥 (通用) */
  llmApiKey: string;
  /** LLM API 基础 URL (通用) */
  llmBaseUrl?: string;
  /** LLM 提供商 */
  llmProvider: string;
  /** 默认模型 */
  defaultModel: string;
  /** 是否启用 CORS */
  enableCors: boolean;
  /** 是否启用调试日志 */
  debug: boolean;
  /** SSE 连接超时时间 (毫秒) */
  sseTimeout: number;
  /** OpenAI API Key */
  openaiApiKey?: string;
  /** OpenAI Base URL */
  openaiBaseUrl?: string;
  /** DashScope API Key */
  dashscopeApiKey?: string;
  /** DashScope Base URL */
  dashscopeBaseUrl?: string;
}

/**
 * 获取默认配置（每次调用都会重新读取环境变量）
 */
function getDefaultConfig(): ServerConfig {
  return {
    port: process.env.PORT ? parseInt(process.env.PORT, 10) : 3001,
    host: process.env.HOST || 'localhost',
    // 优先使用 DashScope (Qwen) API Key，如果没有则使用 OpenAI
    llmApiKey: process.env.DASHSCOPE_API_KEY || process.env.OPENAI_API_KEY || '',
    llmBaseUrl: process.env.DASHSCOPE_BASE_URL || process.env.OPENAI_BASE_URL,
    llmProvider: process.env.LLM_PROVIDER || 'dashscope',
    defaultModel: process.env.DEFAULT_MODEL || 'qwen-turbo',
    enableCors: true,
    debug: process.env.DEBUG === 'true',
    sseTimeout: 5 * 60 * 1000, // 5 分钟
    // OpenAI 配置
    openaiApiKey: process.env.OPENAI_API_KEY,
    openaiBaseUrl: process.env.OPENAI_BASE_URL,
    // DashScope 配置
    dashscopeApiKey: process.env.DASHSCOPE_API_KEY,
    dashscopeBaseUrl: process.env.DASHSCOPE_BASE_URL,
  };
}

/**
 * 配置管理类
 */
export class ConfigManager {
  private config: ServerConfig;

  constructor(customConfig?: Partial<ServerConfig>) {
    this.config = {
      ...getDefaultConfig(),
      ...customConfig,
    };

    this.validateInternal();
  }

  /**
   * 内部验证配置（构造函数使用）
   */
  private validateInternal(): void {
    if (!this.config.llmApiKey) {
      console.warn('Warning: LLM API Key is not set. Please configure DASHSCOPE_API_KEY or OPENAI_API_KEY.');
      console.warn('A2UI Agent will not work properly without a valid API key.');
    }
  }

  /**
   * 获取配置
   */
  getConfig(): ServerConfig {
    return { ...this.config };
  }

  /**
   * 获取特定配置项
   */
  get<K extends keyof ServerConfig>(key: K): ServerConfig[K] {
    return this.config[key];
  }

  /**
   * 获取所有配置
   */
  getAll(): ServerConfig {
    return { ...this.config };
  }

  /**
   * 更新单个配置项
   */
  set<K extends keyof ServerConfig>(key: K, value: ServerConfig[K]): void {
    (this.config[key] as ServerConfig[K]) = value;
  }

  /**
   * 批量更新配置
   */
  setMultiple(updates: Partial<ServerConfig>): void {
    this.config = {
      ...this.config,
      ...updates,
    };
  }

  /**
   * 验证必需配置
   */
  validate(requiredKeys: Array<keyof ServerConfig>): void {
    for (const key of requiredKeys) {
      if (this.config[key] === undefined || this.config[key] === null) {
        throw new Error(`Missing required configuration: ${String(key)}`);
      }
    }
  }

  /**
   * 更新配置
   */
  update(updates: Partial<ServerConfig>): void {
    this.config = {
      ...this.config,
      ...updates,
    };
  }

  /**
   * 检查是否配置了 LLM API 密钥
   */
  hasLLMKey(): boolean {
    return !!this.config.llmApiKey && this.config.llmApiKey.length > 0;
  }

  /**
   * 获取 LLM 配置 (兼容 OpenAI SDK)
   */
  getLLMConfig() {
    return {
      apiKey: this.config.llmApiKey,
      baseURL: this.config.llmBaseUrl,
      provider: this.config.llmProvider,
    };
  }

  /**
   * 获取 OpenAI 配置 (向后兼容)
   */
  getOpenAIConfig() {
    return this.getLLMConfig();
  }
}

/**
 * 创建配置管理器实例
 */
export function createConfigManager(customConfig?: Partial<ServerConfig>): ConfigManager {
  return new ConfigManager(customConfig);
}
