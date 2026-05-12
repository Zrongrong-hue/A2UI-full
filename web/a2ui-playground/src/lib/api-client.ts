/**
 * API 客户端 - 用于与服务器非流式 API 通信
 */

const API_BASE_URL = '/api';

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

export interface EventResponse {
  messages: any[];
  protocol: string;
  warnings: string[];
}

export interface HealthStatus {
  status: string;
  timestamp: number;
  provider?: string;
  model?: string;
}

/**
 * 健康检查
 */
export async function checkHealth(): Promise<HealthStatus> {
  const response = await fetch(`${API_BASE_URL}/health`);
  if (!response.ok) {
    throw new Error('Health check failed');
  }
  return response.json();
}

/**
 * 发送聊天请求 (非流式)
 */
export async function sendChat(request: ChatRequest): Promise<ChatResponse> {
  const response = await fetch(`${API_BASE_URL}/chat`, {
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
 * 发送事件请求
 */
export async function sendEvent(request: EventRequest): Promise<EventResponse> {
  const response = await fetch(`${API_BASE_URL}/event`, {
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
 * 获取 SSE 连接状态
 */
export async function getSSEStatus(): Promise<{ connections: number; clientIds: string[] }> {
  const response = await fetch(`${API_BASE_URL}/sse/status`);
  if (!response.ok) {
    throw new Error('Failed to get SSE status');
  }
  return response.json();
}
