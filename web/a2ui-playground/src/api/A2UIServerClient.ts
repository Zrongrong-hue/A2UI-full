/**
 * A2UI Server API 客户端
 * 用于与 A2UI Playground Server 交互
 */

export interface ChatRequest {
  message: string;
  surfaceId?: string;
}

export interface ChatResponse {
  messages: any[];
  protocol: string;
  warnings: string[];
}

/**
 * 修复 AI 生成的错误组件格式
 * 将 {"type": "X", "props": {...}} 转换为 {"X": {...}}
 */
export function fixComponentFormat(component: any): any {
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
export function fixProtocolFormat(protocol: string): string {
  try {
    const lines = protocol.trim().split('\n');
    const fixedLines = lines.map(line => {
      try {
        const obj = JSON.parse(line);
        
        // 处理 surfaceUpdate 消息
        if (obj.surfaceUpdate && obj.surfaceUpdate.components) {
          obj.surfaceUpdate.components = obj.surfaceUpdate.components.map(fixComponentFormat);
        }
        
        return JSON.stringify(obj);
      } catch {
        return line; // 解析失败的行保持原样
      }
    });
    
    return fixedLines.join('\n');
  } catch {
    return protocol; // 整体解析失败则返回原始协议
  }
}

export interface EventRequest {
  surfaceId: string;
  actionName: string;
  context?: any[];
}

export interface SSEMessage {
  event: string;
  data: any;
}

export class A2UIServerClient {
  private baseUrl: string;
  private eventSource: EventSource | null = null;

  constructor(baseUrl: string = 'http://localhost:3001') {
    this.baseUrl = baseUrl;
  }

  /**
   * 健康检查
   */
  async healthCheck(): Promise<{ status: string; timestamp: number; connections: number }> {
    const response = await fetch(`${this.baseUrl}/health`);
    if (!response.ok) {
      throw new Error(`Health check failed: ${response.status}`);
    }
    return response.json();
  }

  /**
   * 聊天接口 (非流式)
   */
  async chat(request: ChatRequest): Promise<ChatResponse> {
    const response = await fetch(`${this.baseUrl}/api/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(request),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Chat request failed');
    }

    return response.json();
  }

  /**
   * 聊天接口 (SSE 流式)
   */
  async chatStream(
    request: ChatRequest,
    callbacks: {
      onMessage?: (data: any) => void;
      onProtocol?: (protocol: string) => void;
      onComplete?: (data: any) => void;
      onError?: (error: string) => void;
      onConnected?: (data: any) => void;
    }
  ): Promise<void> {
    return new Promise((resolve, reject) => {
      // 构建带查询参数的 URL
      const params = new URLSearchParams();
      params.append('message', request.message);
      if (request.surfaceId) {
        params.append('surfaceId', request.surfaceId);
      }
      
      const url = `${this.baseUrl}/api/chat/stream?${params.toString()}`;
      
      const eventSource = new EventSource(url);

      this.eventSource = eventSource;

      eventSource.addEventListener('connected', (event) => {
        const data = JSON.parse((event as any).data);
        callbacks.onConnected?.(data);
      });

      eventSource.addEventListener('message', (event) => {
        const data = JSON.parse((event as any).data);
        callbacks.onMessage?.(data);
      });

      // 累积所有的协议行
      let protocolBuffer: string[] = [];
      
      eventSource.addEventListener('a2ui-protocol', (event) => {
        // 直接获取原始数据，不需要 JSON.parse，因为后端发送的是原始 JSONL 字符串
        const protocol = (event as any).data;
        console.log('[SSE] Received a2ui-protocol event:', protocol.substring(0, 100) + '...');
        protocolBuffer.push(protocol);
      });
      
      // 修改 completed 事件，发送累积的完整协议
      eventSource.addEventListener('completed', (event) => {
        console.log('[SSE] Received completed event');
        const data = JSON.parse((event as any).data);
        console.log('[SSE] Completed data:', data);
        console.log('[SSE] Protocol buffer length:', protocolBuffer.length);
        // 发送完整的 JSONL 协议（所有行）
        if (protocolBuffer.length > 0) {
          const fullProtocol = protocolBuffer.join('\n');
          console.log('[SSE] Sending full protocol to callback, length:', fullProtocol.length);
          callbacks.onProtocol?.(fullProtocol);
        } else {
          console.warn('[SSE] Protocol buffer is empty!');
        }
        callbacks.onComplete?.(data);
        eventSource.close();
        resolve();
      });

      eventSource.addEventListener('error', (event) => {
        // 错误处理 - data 可能是 undefined
        const eventData = (event as any).data;
        if (eventData) {
          try {
            const data = JSON.parse(eventData);
            callbacks.onError?.(data.error || 'Unknown error');
            eventSource.close();
            reject(new Error(data.error || 'Unknown error'));
          } catch (e) {
            callbacks.onError?.(eventData);
            eventSource.close();
            reject(new Error(eventData));
          }
        } else {
          // EventSource 错误通常是连接问题
          callbacks.onError?.('Server connection error');
          eventSource.close();
          reject(new Error('Server connection error'));
        }
      });
    });
  }

  /**
   * 事件处理接口
   */
  async handleEvent(request: EventRequest): Promise<ChatResponse> {
    const response = await fetch(`${this.baseUrl}/api/event`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(request),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Event request failed');
    }

    return response.json();
  }

  /**
   * 获取 SSE 状态
   */
  async getSSEStatus(): Promise<{ connections: number; clientIds: string[] }> {
    const response = await fetch(`${this.baseUrl}/api/sse/status`);
    if (!response.ok) {
      throw new Error(`Get SSE status failed: ${response.status}`);
    }
    return response.json();
  }

  /**
   * 关闭 SSE 连接
   */
  closeStream(): void {
    if (this.eventSource) {
      this.eventSource.close();
      this.eventSource = null;
    }
  }
}

// 导出单例
export const a2uiClient = new A2UIServerClient();
