/**
 * SSEManager 单元测试
 */

import { createSSEManager } from '../sse/SSEManager';

// Mock Koa Context
function createMockContext() {
  const mockRes = {
    write: jest.fn(),
    end: jest.fn(),
  };

  return {
    set: jest.fn(),
    res: mockRes,
  } as any;
}

describe('SSEManager', () => {
  let sseManager: ReturnType<typeof createSSEManager>;

  beforeEach(() => {
    sseManager = createSSEManager();
  });

  afterEach(() => {
    // 清理所有连接
    sseManager.closeAll();
  });

  describe('连接管理', () => {
    test('应该成功创建新连接', () => {
      const mockCtx = createMockContext();
      const clientId = 'test-client-1';

      const connection = sseManager.createConnection(clientId, mockCtx);

      expect(connection).toBeDefined();
    });

    test('应该为同一客户端返回相同的连接', () => {
      const mockCtx = createMockContext();
      const clientId = 'test-client-1';

      const connection1 = sseManager.createConnection(clientId, mockCtx);
      const connection2 = sseManager.getConnection(clientId);

      expect(connection1).toBe(connection2);
    });

    test('应该返回不存在的连接为 undefined', () => {
      const connection = sseManager.getConnection('non-existent');
      expect(connection).toBeUndefined();
    });
  });

  describe('连接数量', () => {
    test('应该正确统计连接数', () => {
      expect(sseManager.getConnectionCount()).toBe(0);

      const mockCtx = createMockContext();
      sseManager.createConnection('client-1', mockCtx);
      expect(sseManager.getConnectionCount()).toBe(1);

      sseManager.createConnection('client-2', mockCtx);
      expect(sseManager.getConnectionCount()).toBe(2);
    });
  });

  describe('发送事件', () => {
    test('应该发送带事件名的消息', () => {
      const mockCtx = createMockContext();
      const connection = sseManager.createConnection('client-1', mockCtx);

      connection.sendEvent('custom-event', { data: 'test' });

      expect(mockCtx.res.write).toHaveBeenCalledWith(
        expect.stringContaining('event: custom-event')
      );
    });

    test('应该发送不带事件名的消息', () => {
      const mockCtx = createMockContext();
      const connection = sseManager.createConnection('client-1', mockCtx);

      connection.sendMessage('test message');

      expect(mockCtx.res.write).toHaveBeenCalledWith(
        expect.stringContaining('event: message')
      );
    });

    test('应该发送心跳', () => {
      const mockCtx = createMockContext();
      const connection = sseManager.createConnection('client-1', mockCtx);

      connection.sendPing();

      expect(mockCtx.res.write).toHaveBeenCalled();
    });
  });

  describe('连接关闭', () => {
    test('应该正确关闭单个连接', () => {
      const mockCtx = createMockContext();
      const connection = sseManager.createConnection('client-1', mockCtx);

      expect(connection.isConnected()).toBe(true);

      connection.close();

      expect(connection.isConnected()).toBe(false);
    });

    test('应该关闭所有连接', () => {
      const mockCtx = createMockContext();
      sseManager.createConnection('client-1', mockCtx);
      sseManager.createConnection('client-2', mockCtx);

      sseManager.closeAll();

      expect(sseManager.getConnectionCount()).toBe(0);
    });
  });

  describe('客户端 ID 管理', () => {
    test('应该返回所有客户端 ID', () => {
      const mockCtx = createMockContext();
      sseManager.createConnection('client-1', mockCtx);
      sseManager.createConnection('client-2', mockCtx);

      const clientIds = sseManager.getClientIds();

      expect(clientIds).toContain('client-1');
      expect(clientIds).toContain('client-2');
      expect(clientIds).toHaveLength(2);
    });

    test('空管理器应该返回空数组', () => {
      const clientIds = sseManager.getClientIds();
      expect(clientIds).toEqual([]);
    });
  });

  describe('连接状态', () => {
    test('应该跟踪连接状态', () => {
      const mockCtx = createMockContext();
      const connection = sseManager.createConnection('client-1', mockCtx);

      expect(connection.isConnected()).toBe(true);

      connection.close();

      expect(connection.isConnected()).toBe(false);
    });
  });
});
