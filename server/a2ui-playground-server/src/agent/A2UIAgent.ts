/**
 * A2UI Agent - 基于 LLM 的 UI 生成代理
 */

import OpenAI from 'openai';
import type { ChatCompletionMessageParam } from 'openai/resources';
import type { ConfigManager } from '../config';

/**
 * A2UI Agent 配置接口
 */
export interface A2UIAgentConfig {
  /** 模型名称 */
  model?: string;
  /** 温度参数 */
  temperature?: number;
  /** 最大 token 数 */
  maxTokens?: number;
  /** 系统提示词 */
  systemPrompt?: string;
}

/**
 * A2UI Agent 类
 * 负责与 LLM 交互，生成 A2UI 协议
 */
export class A2UIAgent {
  private client: OpenAI;
  private config: A2UIAgentConfig;
  private configManager: ConfigManager;

  constructor(configManager: ConfigManager, agentConfig?: A2UIAgentConfig) {
    this.configManager = configManager;
    this.config = {
      model: configManager.get('defaultModel'),
      temperature: 0.7,
      maxTokens: 4096,
      systemPrompt: this.getDefaultSystemPrompt(),
      ...agentConfig,
    };

    // 初始化 LLM 客户端 (兼容 OpenAI 和 Qwen)
    const llmConfig = configManager.getLLMConfig();
    this.client = new OpenAI({
      apiKey: llmConfig.apiKey,
      baseURL: llmConfig.baseURL,
    });
  }

  /**
   * 获取默认系统提示词
   */
  private getDefaultSystemPrompt(): string {
    return `You are an AI assistant that generates UI descriptions in A2UI format.
A2UI is a protocol for describing user interfaces using JSON.

Your task is to:
1. Understand the user's request for UI changes or creation
2. Generate appropriate A2UI protocol messages
3. Return the response in JSONL format (one JSON object per line)

A2UI Message Types:
- surfaceUpdate: Update UI components on a surface
- beginRendering: Start rendering with a root component
- dataModelUpdate: Update data bindings
- deleteSurface: Remove a surface

Component Types:
- Text: Display text content
- Button: Clickable button
- Row: Horizontal layout container
- Column: Vertical layout container

Always respond with valid A2UI protocol messages in JSONL format.`;
  }

  /**
   * 发送消息并获取响应
   * @param messages - 对话历史
   * @returns LLM 响应文本
   */
  async chat(messages: ChatCompletionMessageParam[]): Promise<string> {
    const systemMessage: ChatCompletionMessageParam = {
      role: 'system',
      content: this.config.systemPrompt!,
    };

    const allMessages = [systemMessage, ...messages];

    try {
      const response = await this.client.chat.completions.create({
        model: this.config.model!,
        messages: allMessages,
        temperature: this.config.temperature,
        max_tokens: this.config.maxTokens,
      });

      const content = response.choices[0]?.message?.content;
      
      if (!content) {
        throw new Error('Empty response from LLM');
      }

      return content;
    } catch (error) {
      console.error('A2UIAgent chat error:', error);
      throw error;
    }
  }

  /**
   * 流式对话
   * @param messages - 对话历史
   * @param onChunk - 数据块回调
   * @returns 完整响应
   */
  async chatStream(
    messages: ChatCompletionMessageParam[],
    onChunk: (chunk: string) => void
  ): Promise<string> {
    const systemMessage: ChatCompletionMessageParam = {
      role: 'system',
      content: this.config.systemPrompt!,
    };

    const allMessages = [systemMessage, ...messages];
    let fullResponse = '';

    try {
      const stream = await this.client.chat.completions.create({
        model: this.config.model!,
        messages: allMessages,
        temperature: this.config.temperature,
        max_tokens: this.config.maxTokens,
        stream: true,
      });

      for await (const chunk of stream) {
        const content = chunk.choices[0]?.delta?.content;
        if (content) {
          fullResponse += content;
          onChunk(content);
        }
      }

      return fullResponse;
    } catch (error) {
      console.error('A2UIAgent stream error:', error);
      throw error;
    }
  }

  /**
   * 生成 UI 响应
   * @param userRequest - 用户请求
   * @param context - 上下文信息
   * @returns A2UI 协议消息
   */
  async generateUIResponse(
    userRequest: string,
    context?: {
      surfaceId?: string;
      currentUI?: string;
      event?: { actionName: string; context?: any[] };
    }
  ): Promise<string> {
    const userMessage: ChatCompletionMessageParam = {
      role: 'user',
      content: this.buildUserPrompt(userRequest, context),
    };

    return this.chat([userMessage]);
  }

  /**
   * 构建用户提示词
   */
  private buildUserPrompt(
    request: string,
    context?: {
      surfaceId?: string;
      currentUI?: string;
      event?: { actionName: string; context?: any[] };
    }
  ): string {
    let prompt = `User request: ${request}\n\n`;

    if (context?.surfaceId) {
      prompt += `Target surface: ${context.surfaceId}\n`;
    }

    if (context?.currentUI) {
      prompt += `Current UI state:\n${context.currentUI}\n\n`;
    }

    if (context?.event) {
      prompt += `Triggered event: ${context.event.actionName}\n`;
      if (context.event.context) {
        prompt += `Event context: ${JSON.stringify(context.event.context)}\n`;
      }
      prompt += '\n';
    }

    prompt += 'Please generate A2UI protocol messages in JSONL format:';

    return prompt;
  }

  /**
   * 更新配置
   */
  updateConfig(updates: A2UIAgentConfig): void {
    this.config = {
      ...this.config,
      ...updates,
    };
  }

  /**
   * 获取当前配置
   */
  getConfig(): A2UIAgentConfig {
    return { ...this.config };
  }
}

/**
 * 创建 A2UI Agent 实例
 */
export function createA2UIAgent(
  configManager: ConfigManager,
  agentConfig?: A2UIAgentConfig
): A2UIAgent {
  return new A2UIAgent(configManager, agentConfig);
}
