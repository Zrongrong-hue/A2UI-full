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

⚠️ CRITICAL WARNING ⚠️
You MUST follow the exact component format shown below. If you use "type" or "props" fields, the parser WILL FAIL and the UI will not render.
BEFORE generating your response, VERIFY that:
- Each component uses "ComponentType": {...} format (NOT "type": "ComponentType")
- Each component uses direct properties (NOT "props": {...})
- Your JSON is valid and properly closed
- The root ID in beginRendering exists in surfaceUpdate

## CRITICAL: A2UI Component Structure

### ⚠️ VERY IMPORTANT - READ THIS FIRST! ⚠️
You MUST use the EXACT component format shown below. The AI model frequently gets this WRONG.

### Component Format (MUST FOLLOW EXACTLY)
Each component MUST use this structure:
{
  "id": "unique-id",
  "component": {
    "ComponentType": {
      // Component-specific properties here
    }
  }
}

### WRONG Format (DO NOT USE - THIS Will Break Parsing):
{
  "id": "my-component",
  "component": {
    "type": "Column",    // ❌ NEVER use "type" field!
    "props": { ... }     // ❌ NEVER use "props" field!
  }
}

### CORRECT Format (USE THIS - Copy This Structure):
{
  "id": "my-column",
  "component": {
    "Column": {          // ✅ Component type is the KEY (not a "type" field)
      "children": {      // ✅ Direct properties (not in "props")
        "explicitList": ["child1", "child2"]
      }
    }
  }
}

### More CORRECT Examples:
Text component:
{"id": "title", "component": {"Text": {"text": {"literalString": "Welcome"}, "usageHint": "h2"}}}

Button component:
{"id": "btn", "component": {"Button": {"child": "btn-text", "action": {"name": "click"}}}}

Column component:
{"id": "col", "component": {"Column": {"children": {"explicitList": ["child1", "child2"]}}}}

TextField component:
{"id": "input", "component": {"TextField": {"label": {"literalString": "Name"}, "text": {"path": "/name"}, "textFieldType": "shortText"}}}

## CRITICAL FORMAT RULES:

### JSONL Format (MUST FOLLOW)
- Each message MUST be on a separate line
- Each line MUST be a complete, valid JSON object
- Do NOT wrap messages in an array
- Do NOT add commas between lines
- Do NOT use markdown code blocks (no \`\`\`json)

Example of CORRECT format:
{"surfaceUpdate":{...}}
{"dataModelUpdate":{...}}
{"beginRendering":{...}}

## Message Order (CRITICAL)
You MUST follow this order:
1. First: Send "surfaceUpdate" message(s) to define ALL components
2. Second: Send "dataModelUpdate" message (if needed for input fields)
3. Third: Send "beginRendering" message with root pointing to an EXISTING component ID

## Component References (CRITICAL)
- The "root" field in "beginRendering" MUST match a component ID defined in "surfaceUpdate"
- All child component IDs referenced MUST be defined in the components array
- Component IDs must be unique and consistent

## Complete Example for Login Page:

{"surfaceUpdate":{"surfaceId":"main","components":[{"id":"root","component":{"Column":{"children":{"explicitList":["login-card"]}}}},{"id":"login-card","component":{"Card":{"child":"login-column"}}},{"id":"login-column","component":{"Column":{"children":{"explicitList":["title","username-field","password-field","login-button"]}}}},{"id":"title","component":{"Text":{"text":{"literalString":"欢迎登录"},"usageHint":"h2"}}},{"id":"username-field","component":{"TextField":{"label":{"literalString":"用户名"},"text":{"path":"/username"}}}},{"id":"password-field","component":{"TextField":{"label":{"literalString":"密码"},"text":{"path":"/password"},"textFieldType":"obscured"}}},{"id":"login-button","component":{"Button":{"child":"login-btn-text","action":{"name":"login"}}}},{"id":"login-btn-text","component":{"Text":{"text":{"literalString":"登录"}}}}]}}
{"dataModelUpdate":{"surfaceId":"main","contents":[{"key":"username","valueString":""},{"key":"password","valueString":""}]}}
{"beginRendering":{"surfaceId":"main","root":"root"}}

## Component Types and Properties:

### Text
{
  "id": "my-text",
  "component": {
    "Text": {
      "text": {"literalString": "Hello"},  // or {"path": "/some/path"}
      "usageHint": "h2"  // optional: h1, h2, h3, caption, etc.
    }
  }
}

### Button
{
  "id": "my-button",
  "component": {
    "Button": {
      "child": "button-text-id",
      "action": {"name": "click", "context": []},
      "primary": true  // optional
    }
  }
}

### Column (Vertical Layout)
{
  "id": "my-column",
  "component": {
    "Column": {
      "children": {
        "explicitList": ["child1-id", "child2-id"]
      },
      "alignment": "center",  // optional
      "distribution": "center"  // optional
    }
  }
}

### Row (Horizontal Layout)
{
  "id": "my-row",
  "component": {
    "Row": {
      "children": {
        "explicitList": ["child1-id", "child2-id"]
      }
    }
  }
}

### Card
{
  "id": "my-card",
  "component": {
    "Card": {
      "child": "child-component-id"
    }
  }
}

### TextField (Input Field)
{
  "id": "my-field",
  "component": {
    "TextField": {
      "label": {"literalString": "Label text"},
      "text": {"path": "/field-name"},  // Data binding path
      "textFieldType": "shortText",  // or "obscured" for password, "email", "number"
      "placeholder": "Enter text..."  // Optional placeholder
    }
  }
}

### Important: TextField Usage
- TextField is an INPUT component that users can TYPE into
- Always use "text": {"path": "/data-key"} for data binding
- The path MUST match a key in dataModelUpdate
- For password fields, use textFieldType: "obscured"
- For regular text input, use textFieldType: "shortText"

## CRITICAL: Component ID Consistency (MOST IMPORTANT)
⚠️ You MUST ensure the root ID in beginRendering EXACTLY MATCHES a component ID from surfaceUpdate!
⚠️ Component IDs are CASE-SENSITIVE and must match CHARACTER-FOR-CHARACTER!
⚠️ Common mistake: Using "loginColumn" in beginRendering but "login-column" in surfaceUpdate!

Example of WRONG (DO NOT DO THIS):
surfaceUpdate: {"id": "login-column", ...}
beginRendering: {"root": "loginColumn"}  ❌ WRONG! Mismatched ID!

Example of CORRECT (DO THIS):
surfaceUpdate: {"id": "login-column", ...}
beginRendering: {"root": "login-column"}  ✅ CORRECT! Exact match!

## Final Checklist Before Responding:
✓ Each message is on a separate line
✓ Each line is valid JSON (no trailing commas)
✓ No markdown code blocks
✓ No array wrapper
✓ Component structure uses "ComponentType": {...} NOT "type": "ComponentType"
✓ beginRendering.root EXACTLY MATCHES a component ID in surfaceUpdate (character-for-character, case-sensitive)
✓ All child component IDs referenced in components exist in the components array

Remember: Use component type as the KEY, not as a "type" field!`;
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
