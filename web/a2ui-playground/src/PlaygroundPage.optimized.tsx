import React, { useState, useEffect, useCallback, useRef } from 'react';

// 响应式断点
const BREAKPOINTS = {
  mobile: 640,
  tablet: 768,
  desktop: 1024,
};

// 主题配置
const themes = {
  light: {
    bg: '#ffffff',
    bgSecondary: '#f9fafb',
    text: '#1f2937',
    textSecondary: '#6b7280',
    border: '#e5e7eb',
    primary: '#3b82f6',
    success: '#10b981',
    error: '#ef4444',
    warning: '#f59e0b',
  },
  dark: {
    bg: '#1f2937',
    bgSecondary: '#111827',
    text: '#f9fafb',
    textSecondary: '#9ca3af',
    border: '#374151',
    primary: '#60a5fa',
    success: '#34d399',
    error: '#f87171',
    warning: '#fbbf24',
  },
};

// 加载动画组件
const LoadingSpinner: React.FC<{ size?: 'small' | 'medium' | 'large' }> = ({ size = 'medium' }) => {
  const sizeMap = {
    small: '20px',
    medium: '32px',
    large: '48px',
  };

  return (
    <div
      style={{
        display: 'inline-block',
        width: sizeMap[size],
        height: sizeMap[size],
        border: `3px solid ${themes.light.border}`,
        borderTop: `3px solid ${themes.light.primary}`,
        borderRadius: '50%',
        animation: 'spin 1s linear infinite',
      }}
    />
  );
};

// 骨架屏组件
const SkeletonLoader: React.FC<{ lines?: number }> = ({ lines = 3 }) => {
  return (
    <div style={{ animation: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite' }}>
      {Array.from({ length: lines }).map((_, i) => (
        <div
          key={i}
          style={{
            height: '16px',
            backgroundColor: themes.light.border,
            borderRadius: '4px',
            marginBottom: i === lines - 1 ? 0 : '8px',
            width: i === lines - 1 ? '60%' : '100%',
          }}
        />
      ))}
    </div>
  );
};

// 空状态组件
const EmptyState: React.FC = () => (
  <div
    style={{
      textAlign: 'center',
      padding: '48px 24px',
      color: themes.light.textSecondary,
    }}
  >
    <div style={{ fontSize: '48px', marginBottom: '16px' }}>🎨</div>
    <h3 style={{ margin: '0 0 8px', fontSize: '18px', color: themes.light.text }}>
      开始创建你的 UI
    </h3>
    <p style={{ margin: '0', fontSize: '14px' }}>
      在左侧输入描述，AI 将为你生成 UI
    </p>
    <div
      style={{
        marginTop: '24px',
        padding: '16px',
        backgroundColor: themes.light.bgSecondary,
        borderRadius: '8px',
        fontSize: '13px',
      }}
    >
      <p style={{ margin: '0 0 8px', fontWeight: 500 }}>试试这些示例：</p>
      <ul style={{ margin: 0, paddingLeft: '20px', textAlign: 'left' }}>
        <li>创建一个包含标题和按钮的欢迎页面</li>
        <li>设计一个用户信息卡片</li>
        <li>生成一个产品列表网格</li>
      </ul>
    </div>
  </div>
);

// 错误提示组件
const ErrorAlert: React.FC<{ message: string; onDismiss: () => void }> = ({
  message,
  onDismiss,
}) => (
  <div
    style={{
      padding: '12px 16px',
      backgroundColor: '#fef2f2',
      border: `1px solid ${themes.light.error}`,
      borderRadius: '8px',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '12px',
    }}
  >
    <span style={{ color: themes.light.error, fontSize: '14px' }}>
      ⚠️ {message}
    </span>
    <button
      onClick={onDismiss}
      style={{
        background: 'none',
        border: 'none',
        fontSize: '20px',
        cursor: 'pointer',
        color: themes.light.error,
        padding: '0 4px',
      }}
    >
      ×
    </button>
  </div>
);

/**
 * A2UI Playground 主页面 (优化版 - 独立运行)
 */
const PlaygroundPage: React.FC = () => {
  // 状态管理
  const [inputMessage, setInputMessage] = useState('');
  const [messages, setMessages] = useState<Array<{ role: string; content: string }>>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [serverStatus, setServerStatus] = useState<'connected' | 'disconnected' | 'checking'>('checking');
  const [error, setError] = useState<string | null>(null);
  const [isMobile, setIsMobile] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // 响应式检测
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < BREAKPOINTS.tablet);
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // 自动滚动到最新消息
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // 模拟发送消息（不依赖后端）
  const handleSendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return;

    setIsLoading(true);
    setError(null);

    try {
      const userMessage = { role: 'user' as const, content: inputMessage };
      setMessages(prev => [...prev, userMessage]);

      // 模拟 AI 响应延迟
      await new Promise(resolve => setTimeout(resolve, 1500));

      // 模拟 AI 响应
      const responses = [
        '我已经理解了你的需求，正在生成 UI...',
        '这是一个很棒的想法！我来帮你实现它。',
        '好的，我正在为你创建这个界面。',
        '明白了，让我为你生成相应的 UI 组件。',
      ];
      
      const randomResponse = responses[Math.floor(Math.random() * responses.length)];
      const assistantMessage = { role: 'assistant' as const, content: randomResponse };
      setMessages(prev => [...prev, assistantMessage]);

      setInputMessage('');
      
      if (isMobile) {
        setShowPreview(true);
      }
    } catch (err) {
      console.error('Chat error:', err);
      setError(err instanceof Error ? err.message : '发送失败');
    } finally {
      setIsLoading(false);
    }
  };

  // 模拟流式聊天
  const handleStreamChat = async () => {
    if (!inputMessage.trim() || isLoading) return;

    setIsLoading(true);
    setError(null);

    try {
      const userMessage = { role: 'user' as const, content: inputMessage };
      setMessages(prev => [...prev, userMessage]);

      // 模拟流式响应
      const streamMessages = [
        '好的，我正在处理你的请求',
        '正在分析你的需求...',
        'UI 生成中...',
        '完成了！',
      ];

      for (const msg of streamMessages) {
        await new Promise(resolve => setTimeout(resolve, 500));
        const assistantMessage = { role: 'assistant' as const, content: msg };
        setMessages(prev => [...prev, assistantMessage]);
      }

      setInputMessage('');
      if (isMobile) {
        setShowPreview(true);
      }
    } catch (err) {
      console.error('Stream chat error:', err);
      setError(err instanceof Error ? err.message : '流式请求失败');
      setIsLoading(false);
    }
  };

  // 切换主题
  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  // 清除历史
  const clearHistory = () => {
    setMessages([]);
    setError(null);
  };

  const currentTheme = themes[theme];

  // 响应式样式
  const containerStyle: React.CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    height: '100vh',
    fontFamily: 'system-ui, -apple-system, sans-serif',
    backgroundColor: currentTheme.bg,
    color: currentTheme.text,
  };

  const headerStyle: React.CSSProperties = {
    padding: isMobile ? '12px' : '16px',
    backgroundColor: theme === 'light' ? '#1a1a1a' : '#111827',
    color: '#fff',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '12px',
  };

  const mainContentStyle: React.CSSProperties = {
    display: 'flex',
    flex: 1,
    overflow: 'hidden',
    flexDirection: isMobile ? 'column' : 'row',
  };

  const chatPanelStyle: React.CSSProperties = {
    width: isMobile ? '100%' : '400px',
    display: 'flex',
    flexDirection: 'column',
    borderRight: isMobile ? 'none' : `1px solid ${currentTheme.border}`,
    borderBottom: isMobile ? `1px solid ${currentTheme.border}` : 'none',
    height: isMobile && showPreview ? 'auto' : '100%',
    maxHeight: isMobile && showPreview ? '40vh' : '100%',
    transition: 'all 0.3s ease',
  };

  const previewPanelStyle: React.CSSProperties = {
    flex: 1,
    overflow: 'auto',
    padding: isMobile ? '16px' : '24px',
    backgroundColor: currentTheme.bgSecondary,
    display: isMobile && !showPreview ? 'none' : 'block',
  };

  return (
    <div style={containerStyle}>
      {/* CSS 动画定义 */}
      <style>
        {`
          @keyframes spin {
            to { transform: rotate(360deg); }
          }
          @keyframes pulse {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.5; }
          }
          @media (max-width: 768px) {
            .responsive-button {
              padding: 8px 12px !important;
              font-size: 12px !important;
            }
          }
        `}
      </style>

      {/* 头部 */}
      <header style={headerStyle}>
        <h1 style={{ 
          margin: 0, 
          fontSize: isMobile ? '18px' : '24px',
          fontWeight: 600,
        }}>
          🎮 A2UI Playground
        </h1>
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: '12px',
          flexWrap: 'wrap',
        }}>
          <span style={{ 
            fontSize: isMobile ? '12px' : '14px',
            color: serverStatus === 'connected' ? '#4ade80' : serverStatus === 'disconnected' ? '#f87171' : '#fbbf24',
          }}>
            {serverStatus === 'connected' ? '● 已连接' : 
             serverStatus === 'disconnected' ? '● 未连接' : 
             '● 检查中...'}
          </span>
          <button 
            onClick={clearHistory}
            className="responsive-button"
            style={{
              padding: isMobile ? '6px 12px' : '8px 16px',
              backgroundColor: 'transparent',
              color: '#fff',
              border: '1px solid rgba(255,255,255,0.3)',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: isMobile ? '12px' : '14px',
            }}
          >
            🗑️ 清除
          </button>
          <button 
            onClick={toggleTheme}
            className="responsive-button"
            style={{
              padding: isMobile ? '6px 12px' : '8px 16px',
              backgroundColor: 'transparent',
              color: '#fff',
              border: '1px solid rgba(255,255,255,0.3)',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: isMobile ? '12px' : '14px',
            }}
          >
            {theme === 'light' ? '🌙' : '☀️'}
          </button>
          {isMobile && (
            <button 
              onClick={() => setShowPreview(!showPreview)}
              className="responsive-button"
              style={{
                padding: '6px 12px',
                backgroundColor: showPreview ? '#3b82f6' : 'transparent',
                color: '#fff',
                border: '1px solid rgba(255,255,255,0.3)',
                borderRadius: '4px',
                cursor: 'pointer',
                fontSize: '12px',
              }}
            >
              {showPreview ? '💬 对话' : '🎨 预览'}
            </button>
          )}
        </div>
      </header>

      {/* 主体内容 */}
      <div style={mainContentStyle}>
        {/* 聊天面板 */}
        <div style={chatPanelStyle}>
          {/* 消息列表 */}
          <div style={{ 
            flex: 1, 
            overflow: 'auto', 
            padding: isMobile ? '12px' : '16px',
          }}>
            {error && (
              <ErrorAlert message={error} onDismiss={() => setError(null)} />
            )}
            
            {messages.length === 0 && !isLoading && <EmptyState />}
            
            {messages.map((msg, index) => (
              <div
                key={index}
                style={{
                  marginBottom: '12px',
                  padding: '12px',
                  borderRadius: '8px',
                  backgroundColor: msg.role === 'user' ? currentTheme.primary : currentTheme.bgSecondary,
                  color: msg.role === 'user' ? '#fff' : currentTheme.text,
                  maxWidth: '85%',
                  alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
                  marginLeft: msg.role === 'user' ? 'auto' : '0',
                }}
              >
                <div style={{ fontSize: '11px', marginBottom: '4px', opacity: 0.7 }}>
                  {msg.role === 'user' ? '👤 你' : '🤖 AI'}
                </div>
                <div style={{ fontSize: '14px', lineHeight: 1.5 }}>{msg.content}</div>
              </div>
            ))}
            
            {isLoading && (
              <div style={{ 
                padding: '16px', 
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                color: currentTheme.textSecondary,
              }}>
                <LoadingSpinner size="small" />
                <span>AI 正在思考中...</span>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>

          {/* 输入区域 */}
          <div style={{ 
            padding: isMobile ? '12px' : '16px', 
            borderTop: `1px solid ${currentTheme.border}`,
            backgroundColor: currentTheme.bg,
          }}>
            <textarea
              ref={textareaRef}
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              placeholder="描述你想要的 UI..."
              rows={isMobile ? 2 : 3}
              style={{
                width: '100%',
                padding: '12px',
                border: `1px solid ${currentTheme.border}`,
                borderRadius: '8px',
                resize: 'none',
                fontSize: '14px',
                backgroundColor: currentTheme.bgSecondary,
                color: currentTheme.text,
                fontFamily: 'inherit',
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
                  backgroundColor: isLoading || !inputMessage.trim() 
                    ? currentTheme.textSecondary 
                    : currentTheme.primary,
                  color: '#fff',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: isLoading || !inputMessage.trim() ? 'not-allowed' : 'pointer',
                  fontSize: '14px',
                  fontWeight: 500,
                }}
              >
                {isLoading ? <LoadingSpinner size="small" /> : '发送'}
              </button>
              <button
                onClick={handleStreamChat}
                disabled={isLoading || !inputMessage.trim()}
                style={{
                  flex: 1,
                  padding: '10px',
                  backgroundColor: isLoading || !inputMessage.trim() 
                    ? currentTheme.textSecondary 
                    : currentTheme.success,
                  color: '#fff',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: isLoading || !inputMessage.trim() ? 'not-allowed' : 'pointer',
                  fontSize: '14px',
                  fontWeight: 500,
                }}
              >
                流式
              </button>
            </div>
          </div>
        </div>

        {/* UI 预览面板 */}
        <div style={previewPanelStyle}>
          <div
            style={{
              backgroundColor: currentTheme.bg,
              borderRadius: '8px',
              boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
              minHeight: '100%',
              padding: isMobile ? '16px' : '24px',
            }}
          >
            <h2 style={{ 
              marginTop: 0, 
              marginBottom: '24px', 
              fontSize: isMobile ? '16px' : '20px',
              color: currentTheme.text,
            }}>
              UI 预览
            </h2>
            
            {isLoading && !messages.length ? (
              <div style={{ padding: '24px' }}>
                <SkeletonLoader lines={5} />
              </div>
            ) : messages.length > 0 ? (
              <div style={{ 
                padding: '24px', 
                textAlign: 'center',
                color: currentTheme.textSecondary,
              }}>
                <div style={{ fontSize: '64px', marginBottom: '16px' }}>🎉</div>
                <p style={{ fontSize: '16px', marginBottom: '8px' }}>
                  UI 组件预览区域
                </p>
                <p style={{ fontSize: '14px', opacity: 0.7 }}>
                  连接后端服务后，将显示生成的 UI 组件
                </p>
                <div style={{ 
                  marginTop: '24px', 
                  padding: '16px',
                  backgroundColor: currentTheme.bgSecondary,
                  borderRadius: '8px',
                  textAlign: 'left',
                }}>
                  <h4 style={{ margin: '0 0 12px', fontSize: '14px' }}>当前功能：</h4>
                  <ul style={{ margin: 0, paddingLeft: '20px', fontSize: '13px' }}>
                    <li>响应式布局 - 自动适配不同屏幕</li>
                    <li>主题切换 - 亮色/暗色模式</li>
                    <li>加载动画 - 流畅的用户体验</li>
                    <li>错误处理 - 友好的提示信息</li>
                    <li>消息历史 - 完整的对话记录</li>
                  </ul>
                </div>
              </div>
            ) : (
              <EmptyState />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PlaygroundPage;
