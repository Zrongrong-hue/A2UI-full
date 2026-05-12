import React, { useState } from 'react';
import ChatInterface from './components/ChatInterface';
import UIPreview from './components/UIPreview';
import { sendEvent } from './lib/api-client';
import type { A2UIMessage } from 'a2ui-core';
import './App.css';

function App() {
  const [protocolMessages, setProtocolMessages] = useState<A2UIMessage[]>([]);
  const [activeSurfaceId, setActiveSurfaceId] = useState<string>('main');

  const handleProtocolUpdate = (messages: A2UIMessage[]) => {
    console.log('[App] Protocol updated:', messages);
    setProtocolMessages((prev) => [...prev, ...messages]);
    
    // 更新 active surface ID
    for (const msg of messages) {
      if ('surfaceId' in msg) {
        setActiveSurfaceId(msg.surfaceId as string);
      }
    }
  };

  const handleSendMessage = async (message: string) => {
    console.log('[App] Sending message:', message);
    // 这里可以添加额外的消息处理逻辑
  };

  const handleEvent = async (surfaceId: string, actionName: string, context?: any[]) => {
    console.log('[App] Event triggered:', { surfaceId, actionName, context });
    
    try {
      const response = await sendEvent({
        surfaceId,
        actionName,
        context,
      });
      
      console.log('[App] Event response:', response);
      
      // 更新协议消息
      if (response.messages) {
        setProtocolMessages((prev) => [...prev, ...response.messages]);
      }
    } catch (error) {
      console.error('[App] Event error:', error);
    }
  };

  const handleClearChat = () => {
    setProtocolMessages([]);
    setActiveSurfaceId('main');
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>🚀 A2UI Playground</h1>
        <p className="app-subtitle">基于 A2UI 协议的智能 UI 生成平台</p>
        <button onClick={handleClearChat} className="clear-button">
          ️ 清空对话
        </button>
      </header>

      <main className="app-main">
        <div className="left-panel">
          <ChatInterface
            onProtocolUpdate={handleProtocolUpdate}
            onSendMessage={handleSendMessage}
          />
        </div>

        <div className="right-panel">
          <UIPreview
            messages={protocolMessages}
            onEvent={handleEvent}
          />
        </div>
      </main>

      <footer className="app-footer">
        <p>
          Powered by A2UI Protocol | 
          <a href="https://github.com" target="_blank" rel="noopener noreferrer">
            GitHub
          </a>
        </p>
      </footer>
    </div>
  );
}

export default App;
