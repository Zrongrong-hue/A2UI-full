import React, { useState, useEffect, useCallback } from 'react';
import { a2uiClient, type ChatRequest, type EventRequest, fixProtocolFormat } from './api/A2UIServerClient';
import { A2UIRenderer } from 'a2ui-react';
import { parseA2UIJSONL, createVNodeManager, createTreeBuilder } from 'a2ui-core';

/**
 * A2UI Playground 主页面
 * 集成后端 Server 的示例应用
 */
const PlaygroundPage: React.FC = () => {
  // 状态管理
  const [inputMessage, setInputMessage] = useState('');
  const [messages, setMessages] = useState<Array<{ role: string; content: string }>>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [serverStatus, setServerStatus] = useState<'connected' | 'disconnected' | 'checking'>('checking');
  const [renderRoot, setRenderRoot] = useState<any>(null);
  const [renderNodeMap, setRenderNodeMap] = useState<Map<string, any>>(new Map());
  const [error, setError] = useState<string | null>(null);

  // 检查服务器连接
  const checkServerHealth = useCallback(async () => {
    try {
      const status = await a2uiClient.healthCheck();
      setServerStatus('connected');
      console.log('Server health:', status);
    } catch (err) {
      setServerStatus('disconnected');
      console.error('Server disconnected:', err);
    }
  }, []);

  // 定期检查服务器状态
  useEffect(() => {
    checkServerHealth();
    const interval = setInterval(checkServerHealth, 30000); // 每 30 秒检查一次
    return () => clearInterval(interval);
  }, [checkServerHealth]);

  // 发送聊天消息
  const handleSendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return;

    setIsLoading(true);
    setError(null);

    try {
      // 添加用户消息
      const userMessage = { role: 'user' as const, content: inputMessage };
      setMessages(prev => [...prev, userMessage]);

      // 发送请求到服务器
      const request: ChatRequest = {
        message: inputMessage,
        surfaceId: 'main',
      };

      const response = await a2uiClient.chat(request);

      // 修复 AI 生成的错误格式
      const fixedProtocol = fixProtocolFormat(response.protocol);
      console.log('[PlaygroundPage] Fixed protocol:', fixedProtocol.substring(0, 500) + '...');

      // 解析 A2UI 协议
      const jsonlMessages = parseA2UIJSONL(fixedProtocol);
      const vnodeManager = createVNodeManager();
      const treeBuilder = createTreeBuilder();

      // 构建渲染树
      for (const msg of jsonlMessages) {
        if (msg.type === 'surfaceUpdate') {
          treeBuilder.buildFromSurfaceUpdate(msg, vnodeManager);
        }
      }

      const beginRenderingMsg = jsonlMessages.find(m => m.type === 'beginRendering');
      if (beginRenderingMsg) {
        // 验证根节点是否存在
        const allNodes = vnodeManager.getAllNodes();
        const rootNode = vnodeManager.getNode(beginRenderingMsg.root);
        
        if (!rootNode) {
          const availableNodeIds = Array.from(allNodes.keys());
          const errorMsg = `根节点 "${beginRenderingMsg.root}" 不存在。可用的组件 ID: ${availableNodeIds.join(', ') || '无'}`;
          console.error('[PlaygroundPage]', errorMsg);
          setError(errorMsg);
        } else {
          const result = treeBuilder.buildTree(vnodeManager, beginRenderingMsg);
          
          if (result.success && result.root) {
            setRenderRoot(result.root);
            setRenderNodeMap(result.nodeMap);
          } else {
            console.error('[PlaygroundPage] Build tree failed:', result);
            console.error('[PlaygroundPage] Errors:', result.errors);
            setError(`构建树失败：${result.errors.map(e => e.message).join(', ')}`);
          }
        }
      } else {
        setError('未找到 beginRendering 消息');
      }

      // 添加助手响应
      const assistantMessage = { 
        role: 'assistant' as const, 
        content: 'UI 已更新',
      };
      setMessages(prev => [...prev, assistantMessage]);

      setInputMessage('');
    } catch (err) {
      console.error('Chat error:', err);
      setError(err instanceof Error ? err.message : '发送失败');
    } finally {
      setIsLoading(false);
    }
  };

  // 处理事件
  const handleAction = useCallback(async (actionName: string, context?: any[]) => {
    console.log('Action triggered:', actionName, context);

    try {
      const request: EventRequest = {
        surfaceId: 'main',
        actionName,
        context,
      };

      const response = await a2uiClient.handleEvent(request);

      // 修复 AI 生成的错误格式
      const fixedProtocol = fixProtocolFormat(response.protocol);

      // 解析并更新 UI
      const jsonlMessages = parseA2UIJSONL(fixedProtocol);
      const vnodeManager = createVNodeManager();
      const treeBuilder = createTreeBuilder();

      for (const msg of jsonlMessages) {
        if (msg.type === 'surfaceUpdate') {
          treeBuilder.buildFromSurfaceUpdate(msg, vnodeManager);
        }
      }

      const beginRenderingMsg = jsonlMessages.find(m => m.type === 'beginRendering');
      if (beginRenderingMsg) {
        const result = treeBuilder.buildTree(vnodeManager, beginRenderingMsg);
        
        if (result.success && result.root) {
          setRenderRoot(result.root);
          setRenderNodeMap(result.nodeMap);
        }
      }
    } catch (err) {
      console.error('Event error:', err);
    }
  }, []);

  // 流式聊天示例
  const handleStreamChat = async () => {
    if (!inputMessage.trim() || isLoading) return;

    setIsLoading(true);
    setError(null);

    try {
      const userMessage = { role: 'user' as const, content: inputMessage };
      setMessages(prev => [...prev, userMessage]);

      await a2uiClient.chatStream(
        { message: inputMessage, surfaceId: 'main' },
        {
          onConnected: (data) => {
            console.log('Stream connected:', data);
          },
          onMessage: (data) => {
            console.log('Stream message:', data);
          },
          onProtocol: (protocol) => {
            console.log('=== Received protocol (raw) ===');
            console.log('Protocol type:', typeof protocol);
            console.log('Protocol length:', protocol?.length);
            console.log('=== End protocol ===');
            
            if (!protocol || protocol.trim().length === 0) {
              console.error('⚠️ WARNING: Protocol is empty!');
              return;
            }
            
            // 修复 AI 生成的错误格式
            const fixedProtocol = fixProtocolFormat(protocol);
            console.log('[PlaygroundPage] Fixed protocol:', fixedProtocol.substring(0, 500) + '...');
            
            // 解析并渲染
            const jsonlMessages = parseA2UIJSONL(fixedProtocol);
            console.log('Parsed messages:', jsonlMessages);
            console.log('Parsed messages count:', jsonlMessages.length);
            
            const vnodeManager = createVNodeManager();
            const treeBuilder = createTreeBuilder();

            for (const msg of jsonlMessages) {
              if (msg.type === 'surfaceUpdate') {
                console.log('Building from surfaceUpdate:', msg);
                console.log('  → parentId:', msg.parentId);
                console.log('  → components count:', msg.components.length);
                const result = treeBuilder.buildFromSurfaceUpdate(msg, vnodeManager);
                console.log('  → Built nodes:', result.size);
              }
            }
            
            // 检查所有节点
            const allNodes = vnodeManager.getAllNodes();
            console.log('=== All nodes in vnodeManager ===');
            console.log('Total nodes:', allNodes.size);
            allNodes.forEach((node, id) => {
              console.log(`  ${id}: parentId=${node.parentId}, children=${node.children.length}`);
            });

            const beginRenderingMsg = jsonlMessages.find(m => m.type === 'beginRendering');
            console.log('BeginRendering message:', beginRenderingMsg);
            
            if (beginRenderingMsg) {
              const result = treeBuilder.buildTree(vnodeManager, beginRenderingMsg);
              console.log('Build tree result:', result);
              
              if (result.success && result.root) {
                console.log('Setting render root:', result.root);
                console.log('Setting node map:', result.nodeMap);
                setRenderRoot(result.root);
                setRenderNodeMap(result.nodeMap);
              } else {
                console.error('Build tree failed:', result);
                console.error('Errors:', result.errors);
                console.error('Node map:', result.nodeMap);
              }
            } else {
              console.error('No beginRendering message found');
            }
          },
          onComplete: (data) => {
            console.log('Stream completed:', data);
            setIsLoading(false);
          },
          onError: (err) => {
            console.error('Stream error:', err);
            setError(err);
            setIsLoading(false);
          },
        }
      );

      setInputMessage('');
    } catch (err) {
      console.error('Stream chat error:', err);
      setError(err instanceof Error ? err.message : '流式请求失败');
      setIsLoading(false);
    }
  };

  return (
    <div style={{ 
      display: 'flex', 
      flexDirection: 'column', 
      height: '100vh',
      fontFamily: 'system-ui, -apple-system, sans-serif',
    }}>
      {/* 头部 */}
      <header style={{
        padding: '16px',
        backgroundColor: '#1a1a1a',
        color: '#fff',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
      }}>
        <h1 style={{ margin: 0, fontSize: '24px' }}>🎮 A2UI Playground</h1>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span style={{ 
            fontSize: '14px',
            color: serverStatus === 'connected' ? '#4ade80' : serverStatus === 'disconnected' ? '#f87171' : '#fbbf24',
          }}>
            {serverStatus === 'connected' ? '● Server Connected' : 
             serverStatus === 'disconnected' ? '● Server Disconnected' : 
             '● Checking...'}
          </span>
          <button 
            onClick={checkServerHealth}
            style={{
              padding: '8px 16px',
              backgroundColor: '#3b82f6',
              color: '#fff',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
            }}
          >
            Refresh
          </button>
        </div>
      </header>

      {/* 主体内容 */}
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        {/* 左侧聊天面板 */}
        <div style={{ 
          width: '400px', 
          display: 'flex', 
          flexDirection: 'column',
          borderRight: '1px solid #e5e5e5',
        }}>
          {/* 消息列表 */}
          <div style={{ flex: 1, overflow: 'auto', padding: '16px' }}>
            {messages.map((msg, index) => (
              <div
                key={index}
                style={{
                  marginBottom: '12px',
                  padding: '12px',
                  borderRadius: '8px',
                  backgroundColor: msg.role === 'user' ? '#3b82f6' : '#f3f4f6',
                  color: msg.role === 'user' ? '#fff' : '#1f2937',
                }}
              >
                <div style={{ fontSize: '12px', marginBottom: '4px', opacity: 0.7 }}>
                  {msg.role === 'user' ? '👤 You' : '🤖 Assistant'}
                </div>
                <div>{msg.content}</div>
              </div>
            ))}
            {isLoading && (
              <div style={{ padding: '12px', color: '#6b7280' }}>
                Thinking...
              </div>
            )}
            {error && (
              <div style={{ 
                padding: '12px', 
                backgroundColor: '#fee2e2', 
                color: '#dc2626',
                borderRadius: '8px',
              }}>
                {error}
              </div>
            )}
          </div>

          {/* 输入框 */}
          <div style={{ padding: '16px', borderTop: '1px solid #e5e5e5' }}>
            <textarea
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              placeholder="描述你想要的 UI..."
              rows={3}
              style={{
                width: '100%',
                padding: '12px',
                border: '1px solid #d1d5db',
                borderRadius: '8px',
                resize: 'none',
                fontSize: '14px',
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSendMessage();
                }
              }}
            />
            <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
              <button
                onClick={handleSendMessage}
                disabled={isLoading || !inputMessage.trim()}
                style={{
                  flex: 1,
                  padding: '10px',
                  backgroundColor: isLoading ? '#9ca3af' : '#3b82f6',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: isLoading ? 'not-allowed' : 'pointer',
                }}
              >
                Send
              </button>
              <button
                onClick={handleStreamChat}
                disabled={isLoading || !inputMessage.trim()}
                style={{
                  flex: 1,
                  padding: '10px',
                  backgroundColor: isLoading ? '#9ca3af' : '#10b981',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: isLoading ? 'not-allowed' : 'pointer',
                }}
              >
                Stream
              </button>
            </div>
          </div>
        </div>

        {/* 右侧 UI 预览面板 */}
        <div style={{ flex: 1, overflow: 'auto', padding: '24px', backgroundColor: '#f9fafb' }}>
          <div style={{
            backgroundColor: '#fff',
            borderRadius: '8px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
            minHeight: '100%',
            padding: '24px',
          }}>
            <h2 style={{ marginTop: 0, marginBottom: '24px', color: '#1f2937' }}>
              UI Preview
            </h2>
            
            {error ? (
              <div style={{ 
                padding: '24px',
                backgroundColor: '#fee2e2',
                border: '1px solid #fca5a5',
                borderRadius: '8px',
                color: '#dc2626',
              }}>
                <h3 style={{ marginTop: 0, marginBottom: '12px', fontSize: '18px' }}>
                  ⚠️ UI 渲染失败
                </h3>
                <p style={{ marginBottom: '16px', fontSize: '14px' }}>
                  {error}
                </p>
                <details style={{ fontSize: '13px' }}>
                  <summary style={{ cursor: 'pointer', marginBottom: '8px' }}>
                    📖 查看解决方案
                  </summary>
                  <div style={{ marginTop: '12px', lineHeight: 1.6 }}>
                    <p><strong>可能的原因：</strong></p>
                    <ul>
                      <li>AI 生成的协议中，根节点 ID 与组件定义不匹配</li>
                      <li>组件引用的子节点 ID 不存在</li>
                      <li>协议格式不正确</li>
                    </ul>
                    <p><strong>建议：</strong></p>
                    <ul>
                      <li>尝试重新发送请求</li>
                      <li>使用更明确的提示词，如："创建一个登录页面，根组件 ID 使用 'root'"</li>
                      <li>查看控制台日志了解详细的协议内容</li>
                    </ul>
                  </div>
                </details>
              </div>
            ) : renderRoot ? (
              <A2UIRenderer
                root={renderRoot}
                nodeMap={renderNodeMap}
                onAction={handleAction}
                debug={true}
              />
            ) : (
              <div style={{ 
                textAlign: 'center', 
                color: '#6b7280',
                padding: '48px',
              }}>
                <p style={{ fontSize: '18px', marginBottom: '8px' }}>🎨</p>
                <p>在左侧输入描述，生成 UI</p>
                <p style={{ fontSize: '14px', marginTop: '16px' }}>
                  例如："创建一个包含标题和按钮的欢迎页面"
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PlaygroundPage;
