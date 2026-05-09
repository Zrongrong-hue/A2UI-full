/**
 * A2UI 协议解析器模块
 * 负责解析 A2UI JSONL 消息
 */

/**
 * A2UI 消息类型
 */
export type A2UIMessageType = 'surfaceUpdate' | 'beginRendering' | 'endSurface';

/**
 * SurfaceUpdate 消息接口
 */
export interface SurfaceUpdateMessage {
  type: 'surfaceUpdate';
  surfaceId: string;
  components: Array<{
    id: string;
    component: Record<string, any>;
    weight?: number;
  }>;
  parentId?: string;
}

/**
 * BeginRendering 消息接口
 */
export interface BeginRenderingMessage {
  type: 'beginRendering';
  surfaceId: string;
  root: string;
}

/**
 * EndSurface 消息接口
 */
export interface EndSurfaceMessage {
  type: 'endSurface';
  surfaceId: string;
}

/**
 * A2UI 消息联合类型
 */
export type A2UIMessage = SurfaceUpdateMessage | BeginRenderingMessage | EndSurfaceMessage;

/**
 * 解析 A2UI JSONL 字符串
 * @param jsonlString - JSONL 格式的字符串
 * @returns 解析后的消息数组
 */
export function parseA2UIJSONL(jsonlString: string): A2UIMessage[] {
  const messages: A2UIMessage[] = [];
  const lines = jsonlString.trim().split('\n');

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;

    try {
      const parsed = JSON.parse(line);

      if (parsed.surfaceUpdate) {
        messages.push({
          type: 'surfaceUpdate',
          surfaceId: parsed.surfaceUpdate.surfaceId,
          components: parsed.surfaceUpdate.components,
          parentId: parsed.surfaceUpdate.parentId,
        });
      } else if (parsed.beginRendering) {
        messages.push({
          type: 'beginRendering',
          surfaceId: parsed.beginRendering.surfaceId,
          root: parsed.beginRendering.root,
        });
      } else if (parsed.endSurface) {
        messages.push({
          type: 'endSurface',
          surfaceId: parsed.endSurface.surfaceId,
        });
      }
    } catch (error) {
      console.error(`Failed to parse line ${i + 1}:`, line);
      console.error('Error:', error);
      // 跳过无法解析的行
    }
  }

  return messages;
}
