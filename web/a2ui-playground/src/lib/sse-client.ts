/**
 * SSE 客户端 - 用于连接服务器的流式事件
 */

export type SSEEventHandler = (event: string, data: any) => void;

export interface SSEClientConfig {
  url: string;
  onMessage?: SSEEventHandler;
  onError?: (error: Error) => void;
  onOpen?: () => void;
  onClose?: () => void;
}

export class SSEClient {
  private eventSource: EventSource | null = null;
  private config: SSEClientConfig;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 1000;
  private isManualClose = false;

  constructor(config: SSEClientConfig) {
    this.config = config;
  }

  /**
   * 连接到 SSE 流
   */
  connect(): void {
    if (this.eventSource) {
      this.disconnect();
    }

    this.isManualClose = false;
    this.eventSource = new EventSource(this.config.url);

    this.eventSource.onopen = () => {
      console.log('[SSE] Connected');
      this.reconnectAttempts = 0;
      this.config.onOpen?.();
    };

    this.eventSource.onerror = (error) => {
      console.error('[SSE] Error:', error);
      
      if (this.eventSource?.readyState === EventSource.CLOSED) {
        if (!this.isManualClose && this.reconnectAttempts < this.maxReconnectAttempts) {
          this.reconnectAttempts++;
          console.log(`[SSE] Reconnecting... (attempt ${this.reconnectAttempts}/${this.maxReconnectAttempts})`);
          setTimeout(() => this.connect(), this.reconnectDelay * this.reconnectAttempts);
        } else {
          this.config.onError?.(new Error('Connection closed'));
        }
      }
    };

    // 监听自定义事件
    this.eventSource.addEventListener('a2ui-protocol', (event) => {
      this.handleEvent('a2ui-protocol', event);
    });

    this.eventSource.addEventListener('completed', (event) => {
      this.handleEvent('completed', event);
    });

    this.eventSource.addEventListener('error', (event) => {
      this.handleEvent('error', event);
    });

    this.eventSource.addEventListener('message', (event) => {
      this.handleEvent('message', event);
    });
  }

  /**
   * 处理事件
   */
  private handleEvent(eventName: string, event: Event): void {
    const data = (event as MessageEvent).data;
    let parsedData;
    
    try {
      parsedData = JSON.parse(data);
    } catch (e) {
      parsedData = { content: data };
    }

    console.log(`[SSE] Received event: ${eventName}`, parsedData);
    this.config.onMessage?.(eventName, parsedData);
  }

  /**
   * 断开连接
   */
  disconnect(): void {
    this.isManualClose = true;
    if (this.eventSource) {
      this.eventSource.close();
      this.eventSource = null;
      console.log('[SSE] Disconnected');
      this.config.onClose?.();
    }
  }

  /**
   * 检查连接状态
   */
  isConnected(): boolean {
    return this.eventSource !== null && this.eventSource.readyState === EventSource.OPEN;
  }
}

/**
 * 创建 SSE 客户端实例
 */
export function createSSEClient(config: SSEClientConfig): SSEClient {
  return new SSEClient(config);
}
