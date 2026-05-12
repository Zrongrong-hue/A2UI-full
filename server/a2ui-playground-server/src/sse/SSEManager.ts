/**
 * SSE (Server-Sent Events) 流式传输模块
 */

import { Context } from 'koa';

/**
 * SSE 连接管理器
 */
export class SSEConnection {
  private context: Context;
  private clientId: string;
  private connected: boolean = true;
  private lastPingTime: number = Date.now();

  constructor(context: Context, clientId: string) {
    this.context = context;
    this.clientId = clientId;
  }

  /**
   * 初始化 SSE 连接
   */
  async init(): Promise<void> {
    this.context.set({
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
      'Access-Control-Allow-Origin': '*',
      'X-Accel-Buffering': 'no',
    });

    // 发送初始连接消息
    this.sendEvent('connected', { clientId: this.clientId, timestamp: Date.now() });
  }

  /**
   * 发送事件
   */
  sendEvent(event: string, data: any): void {
    if (!this.connected) {
      throw new Error('SSE connection is closed');
    }

    const eventData = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
    this.context.res.write(eventData);
  }

  /**
   * 发送消息
   */
  sendMessage(message: string): void {
    this.sendEvent('message', { content: message });
  }

  /**
   * 发送 A2UI 协议消息
   */
  sendA2UIMessage(protocol: string): void {
    // 直接发送协议字符串，让前端处理
    this.context.res.write(`event: a2ui-protocol\ndata: ${protocol}\n\n`);
  }

  /**
   * 发送错误
   */
  sendError(error: string, details?: any): void {
    this.sendEvent('error', { error, details, timestamp: Date.now() });
  }

  /**
   * 发送心跳
   */
  sendPing(): void {
    this.sendEvent('ping', { timestamp: Date.now() });
    this.lastPingTime = Date.now();
  }

  /**
   * 关闭连接
   */
  close(): void {
    if (this.connected) {
      this.connected = false;
      this.sendEvent('closed', { reason: 'server-close' });
      
      try {
        this.context.res.end();
      } catch (e) {
        // 忽略关闭错误
      }
    }
  }

  /**
   * 检查连接状态
   */
  isConnected(): boolean {
    return this.connected;
  }

  /**
   * 获取客户端 ID
   */
  getClientId(): string {
    return this.clientId;
  }

  /**
   * 获取最后心跳时间
   */
  getLastPingTime(): number {
    return this.lastPingTime;
  }
}

/**
 * SSE 管理器
 */
export class SSEManager {
  private connections: Map<string, SSEConnection> = new Map();
  private heartbeatInterval: NodeJS.Timeout | null = null;

  constructor(private heartbeatIntervalMs: number = 30000) {
    this.startHeartbeat();
  }

  /**
   * 创建新的 SSE 连接
   */
  createConnection(ctx: Context, clientId: string): SSEConnection {
    const connection = new SSEConnection(ctx, clientId);
    this.connections.set(clientId, connection);
    
    console.log(`[SSE] New connection: ${clientId}, total: ${this.connections.size}`);
    
    return connection;
  }

  /**
   * 获取连接
   */
  getConnection(clientId: string): SSEConnection | undefined {
    return this.connections.get(clientId);
  }

  /**
   * 移除连接
   */
  removeConnection(clientId: string): void {
    const connection = this.connections.get(clientId);
    if (connection) {
      connection.close();
      this.connections.delete(clientId);
      console.log(`[SSE] Connection removed: ${clientId}, total: ${this.connections.size}`);
    }
  }

  /**
   * 广播消息到所有连接
   */
  broadcast(event: string, data: any): void {
    const failedClients: string[] = [];

    for (const [clientId, connection] of this.connections) {
      try {
        if (connection.isConnected()) {
          connection.sendEvent(event, data);
        } else {
          failedClients.push(clientId);
        }
      } catch (error) {
        console.error(`[SSE] Failed to broadcast to ${clientId}:`, error);
        failedClients.push(clientId);
      }
    }

    // 清理失败的连接
    failedClients.forEach(clientId => this.removeConnection(clientId));
  }

  /**
   * 开始心跳
   */
  private startHeartbeat(): void {
    this.heartbeatInterval = setInterval(() => {
      const now = Date.now();
      const timeout = this.heartbeatIntervalMs * 3; // 3 倍间隔视为超时

      for (const [clientId, connection] of this.connections) {
        try {
          if (connection.isConnected()) {
            connection.sendPing();
            
            // 检查是否超时
            if (now - connection.getLastPingTime() > timeout) {
              console.log(`[SSE] Connection timeout: ${clientId}`);
              this.removeConnection(clientId);
            }
          }
        } catch (error) {
          console.error(`[SSE] Heartbeat error for ${clientId}:`, error);
          this.removeConnection(clientId);
        }
      }
    }, this.heartbeatIntervalMs);
  }

  /**
   * 停止心跳
   */
  stopHeartbeat(): void {
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
      this.heartbeatInterval = null;
    }
  }

  /**
   * 获取连接数
   */
  getConnectionCount(): number {
    return this.connections.size;
  }

  /**
   * 获取所有客户端 ID
   */
  getClientIds(): string[] {
    return Array.from(this.connections.keys());
  }

  /**
   * 关闭所有连接
   */
  closeAll(): void {
    this.stopHeartbeat();
    
    for (const clientId of this.connections.keys()) {
      this.removeConnection(clientId);
    }
    
    this.connections.clear();
    console.log('[SSE] All connections closed');
  }
}

/**
 * 创建 SSE 管理器实例
 */
export function createSSEManager(heartbeatIntervalMs?: number): SSEManager {
  return new SSEManager(heartbeatIntervalMs);
}
