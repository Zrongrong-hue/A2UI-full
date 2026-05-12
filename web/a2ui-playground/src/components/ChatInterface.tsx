import React, { useState, useRef, useEffect } from 'react';
import { sendChat, checkHealth } from '../lib/api-client';
import { createSSEClient } from '../lib/sse-client';
import type { A2UIMessage } from 'a2ui-core';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
  protocol?: A2UIMessage[];
}

export interface ChatInterfaceProps {
  onProtocolUpdate?: (protocol: A2UIMessage[]) => void;
  onSendMessage?: (message: string) => Promise<void>;
}

export const ChatInterface: React.FC<ChatInterfaceProps> = ({
  onProtocolUpdate,
  onSendMessage,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [serverStatus, setServerStatus] = useState<'connected' | 'disconnected' | 'checking'>('checking');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const sseClientRef = useRef<any>(null);

  // 检查服务器状态
  useEffect(() => {
    checkHealth()
      .then(() => setServerStatus('connected'))
      .catch(() => setServerStatus('disconnected'))
      .finally(() => {
        // 30 秒后再次检查
        setTimeout(() => setServerStatus('checking'), 30000);
      });
  }, []);

  // 自动滚动到底部
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // 清理 SSE 连接
  useEffect(() => {
    return () => {
      if (sseClientRef.current) {
        sseClientRef.current.disconnect();
      }
    };
  }, []);

  const addMessage = (role: 'user' | 'assistant', content: string, protocol?: A2UIMessage[]) => {
    const newMessage: ChatMessage = {
      id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      role,
      content,
      timestamp: Date.now(),
      protocol,
    };
    setMessages((prev) => [...prev, newMessage]);
  };

  const handleSendMessage = async () => {
    if (!inputValue.trim() || isLoading) return;

    const userMessage = inputValue.trim();
    setInputValue('');
    addMessage('user', userMessage);
    setIsLoading(true);

    try {
      // 调用自定义的 sendMessage 或者使用默认逻辑
      if (onSendMessage) {
        await onSendMessage(userMessage);
      } else {
        // 使用流式 SSE 连接
        const sseClient = createSSEClient({
          url: `/api/chat/stream?message=${encodeURIComponent(userMessage)}`,
          onOpen: () => {
            console.log('[Chat] SSE connected');
          },
          onMessage: (event, data) => {
            if (event === 'a2ui-protocol') {
              try {
                const protocol: A2UIMessage = JSON.parse(data.protocol || data);
                onProtocolUpdate?.([protocol]);
              } catch (e) {
                console.error('[Chat] Failed to parse protocol:', e);
              }
            } else if (event === 'completed') {
              console.log('[Chat] Generation completed');
              setIsLoading(false);
              sseClient.disconnect();
            } else if (event === 'error') {
              console.error('[Chat] Error:', data);
              addMessage('assistant', `Error: ${data.error}`);
              setIsLoading(false);
              sseClient.disconnect();
            }
          },
          onError: (error) => {
            console.error('[Chat] SSE error:', error);
            setIsLoading(false);
          },
          onClose: () => {
            console.log('[Chat] SSE closed');
          },
        });

        sseClientRef.current = sseClient;
        sseClient.connect();
      }
    } catch (error) {
      console.error('[Chat] Error:', error);
      addMessage('assistant', `Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const formatTime = (timestamp: number) => {
    return new Date(timestamp).toLocaleTimeString('zh-CN', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="chat-interface">
      {/* 头部状态栏 */}
      <div className="chat-header">
        <h2>A2UI Playground</h2>
        <div className={`status-indicator ${serverStatus}`}>
          <span className="status-dot"></span>
          <span className="status-text">
            {serverStatus === 'connected' && '服务器已连接'}
            {serverStatus === 'disconnected' && '服务器未连接'}
            {serverStatus === 'checking' && '检查中...'}
          </span>
        </div>
      </div>

      {/* 消息列表 */}
      <div className="messages-container">
        {messages.length === 0 ? (
          <div className="welcome-message">
            <h3>👋 欢迎来到 A2UI Playground</h3>
            <p>告诉我你想要创建什么样的界面，我会为你生成 A2UI 协议</p>
            <div className="example-requests">
              <button onClick={() => setInputValue('创建一个欢迎页面，包含标题和按钮')}>
                创建一个欢迎页面
              </button>
              <button onClick={() => setInputValue('生成一个产品列表，包含 3 个产品卡片')}>
                生成产品列表
              </button>
              <button onClick={() => setInputValue('创建一个登录表单')}>
                创建登录表单
              </button>
            </div>
          </div>
        ) : (
          messages.map((message) => (
            <div key={message.id} className={`message ${message.role}`}>
              <div className="message-avatar">
                {message.role === 'user' ? '👤' : '🤖'}
              </div>
              <div className="message-content">
                <div className="message-text">{message.content}</div>
                <div className="message-time">{formatTime(message.timestamp)}</div>
              </div>
            </div>
          ))
        )}
        
        {isLoading && (
          <div className="message assistant loading">
            <div className="message-avatar">🤖</div>
            <div className="message-content">
              <div className="loading-indicator">
                <span></span>
                <span></span>
                <span></span>
              </div>
              <div className="message-text">正在生成 UI...</div>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* 输入区域 */}
      <div className="input-container">
        <textarea
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="描述你想要的界面..."
          disabled={isLoading || serverStatus === 'disconnected'}
          rows={3}
        />
        <button
          onClick={handleSendMessage}
          disabled={!inputValue.trim() || isLoading || serverStatus === 'disconnected'}
          className="send-button"
        >
          发送
        </button>
      </div>
    </div>
  );
};

export default ChatInterface;
