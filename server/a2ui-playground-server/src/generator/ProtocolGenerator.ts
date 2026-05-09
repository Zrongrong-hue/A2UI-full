/**
 * A2UI 协议生成器
 * 将 LLM 响应解析为有效的 A2UI 协议消息
 */

import type { SurfaceUpdateMessage, BeginRenderingMessage, A2UIMessage } from 'a2ui-core';

/**
 * 协议生成器配置
 */
export interface ProtocolGeneratorConfig {
  /** 是否严格模式 */
  strict?: boolean;
  /** 是否自动修复 */
  autoFix?: boolean;
  /** 默认 Surface ID */
  defaultSurfaceId?: string;
}

/**
 * 协议生成结果
 */
export interface GenerateResult {
  /** 是否成功 */
  success: boolean;
  /** 解析的消息列表 */
  messages: A2UIMessage[];
  /** 错误信息 */
  errors: string[];
  /** 警告信息 */
  warnings: string[];
}

/**
 * A2UI 协议生成器类
 */
export class ProtocolGenerator {
  private config: ProtocolGeneratorConfig;

  constructor(config?: ProtocolGeneratorConfig) {
    this.config = {
      strict: false,
      autoFix: true,
      defaultSurfaceId: 'main',
      ...config,
    };
  }

  /**
   * 从 LLM 响应生成协议消息
   * @param response - LLM 响应文本
   * @returns 生成结果
   */
  generate(response: string): GenerateResult {
    const errors: string[] = [];
    const warnings: string[] = [];
    const messages: A2UIMessage[] = [];

    try {
      // 清理响应文本
      const cleanedResponse = this.cleanResponse(response);

      // 按行分割 (JSONL 格式)
      const lines = cleanedResponse.split('\n').filter(line => line.trim() !== '');

      // 解析每一行
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i].trim();
        
        try {
          const message = JSON.parse(line);
          
          // 验证消息格式
          if (this.validateMessage(message, warnings)) {
            messages.push(message as A2UIMessage);
          }
        } catch (parseError) {
          const error = `Failed to parse line ${i + 1}: ${parseError}`;
          if (this.config.strict) {
            errors.push(error);
          } else {
            warnings.push(error);
          }
        }
      }

      // 如果没有解析出任何消息，尝试整体解析
      if (messages.length === 0 && !this.config.strict) {
        try {
          const singleMessage = JSON.parse(cleanedResponse);
          if (this.validateMessage(singleMessage, warnings)) {
            messages.push(singleMessage as A2UIMessage);
          }
        } catch (e) {
          // 忽略
        }
      }

      return {
        success: errors.length === 0 && messages.length > 0,
        messages,
        errors,
        warnings,
      };
    } catch (error) {
      return {
        success: false,
        messages: [],
        errors: [`Failed to generate protocol: ${error}`],
        warnings: [],
      };
    }
  }

  /**
   * 清理响应文本
   */
  private cleanResponse(response: string): string {
    let cleaned = response.trim();

    // 移除 markdown 代码块标记
    cleaned = cleaned.replace(/```json\s*/g, '');
    cleaned = cleaned.replace(/```\s*/g, '');

    // 移除开头和结尾的空白
    cleaned = cleaned.trim();

    // 如果 autoFix 启用，尝试修复常见问题
    if (this.config.autoFix) {
      cleaned = this.autoFixJSON(cleaned);
    }

    return cleaned;
  }

  /**
   * 自动修复 JSON 常见问题
   */
  private autoFixJSON(json: string): string {
    let fixed = json;

    // 修复缺失的逗号
    fixed = fixed.replace(/}\s*{/g, '},{');
    fixed = fixed.replace(/]\s*\[/g, '],[');

    // 修复引号
    fixed = fixed.replace(/'/g, '"');

    // 移除尾部逗号
    fixed = fixed.replace(/,\s*}/g, '}');
    fixed = fixed.replace(/,\s*]/g, ']');

    return fixed;
  }

  /**
   * 验证消息格式
   */
  private validateMessage(message: any, warnings: string[]): boolean {
    // 检查是否有 type 字段
    if (!message.type) {
      // 尝试推断类型
      if (message.surfaceUpdate) {
        message.type = 'surfaceUpdate';
        warnings.push('Inferred message type: surfaceUpdate');
      } else if (message.beginRendering) {
        message.type = 'beginRendering';
        warnings.push('Inferred message type: beginRendering');
      } else if (message.dataModelUpdate) {
        message.type = 'dataModelUpdate';
        warnings.push('Inferred message type: dataModelUpdate');
      } else if (message.deleteSurface) {
        message.type = 'deleteSurface';
        warnings.push('Inferred message type: deleteSurface');
      } else {
        warnings.push(`Unknown message type: ${JSON.stringify(message)}`);
        return false;
      }
    }

    // 验证不同类型消息的必需字段
    switch (message.type) {
      case 'surfaceUpdate':
        if (!message.surfaceId || !message.components) {
          warnings.push(`Invalid surfaceUpdate message: missing required fields`);
          return false;
        }
        break;

      case 'beginRendering':
        if (!message.surfaceId || !message.root) {
          warnings.push(`Invalid beginRendering message: missing required fields`);
          return false;
        }
        break;

      case 'dataModelUpdate':
        if (!message.surfaceId || !message.dataModel) {
          warnings.push(`Invalid dataModelUpdate message: missing required fields`);
          return false;
        }
        break;

      case 'deleteSurface':
        if (!message.surfaceId) {
          warnings.push(`Invalid deleteSurface message: missing surfaceId`);
          return false;
        }
        break;
    }

    return true;
  }

  /**
   * 生成 surfaceUpdate 消息
   */
  createSurfaceUpdate(
    surfaceId: string,
    components: any[]
  ): SurfaceUpdateMessage {
    return {
      type: 'surfaceUpdate',
      surfaceId,
      components,
    };
  }

  /**
   * 生成 beginRendering 消息
   */
  createBeginRendering(
    surfaceId: string,
    rootId: string
  ): BeginRenderingMessage {
    return {
      type: 'beginRendering',
      surfaceId,
      root: rootId,
    };
  }

  /**
   * 序列化消息为 JSONL
   */
  serialize(messages: A2UIMessage[]): string {
    return messages.map(msg => JSON.stringify(msg)).join('\n');
  }

  /**
   * 更新配置
   */
  updateConfig(updates: ProtocolGeneratorConfig): void {
    this.config = {
      ...this.config,
      ...updates,
    };
  }
}

/**
 * 创建协议生成器实例
 */
export function createProtocolGenerator(config?: ProtocolGeneratorConfig): ProtocolGenerator {
  return new ProtocolGenerator(config);
}
