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
      const eventSource = new EventSource(`${this.baseUrl}/api/chat/stream`, {
        headers: {
          'Content-Type': 'application/json',
        },
      } as any);

      this.eventSource = eventSource;

      eventSource.addEventListener('connected', (event) => {
        const data = JSON.parse((event as any).data);
        callbacks.onConnected?.(data);
      });

      eventSource.addEventListener('message', (event) => {
        const data = JSON.parse((event as any).data);
        callbacks.onMessage?.(data);
      });

      eventSource.addEventListener('a2ui-protocol', (event) => {
        const data = JSON.parse((event as any).data);
        callbacks.onProtocol?.(data.protocol);
      });

      eventSource.addEventListener('completed', (event) => {
        const data = JSON.parse((event as any).data);
        callbacks.onComplete?.(data);
        eventSource.close();
        resolve();
      });

      eventSource.addEventListener('error', (event) => {
        const data = JSON.parse((event as any).data);
        callbacks.onError?.(data.error);
        eventSource.close();
        reject(new Error(data.error));
      });

      // 发送请求
      // 注意：SSE 通常使用 GET，这里需要在服务器端处理
      setTimeout(() => {
        // SSE 连接已建立，服务器会开始推送
      }, 100);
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
