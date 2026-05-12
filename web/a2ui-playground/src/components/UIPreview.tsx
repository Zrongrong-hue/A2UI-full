import React, { useState, useEffect } from 'react';
import { A2UIRenderer } from 'a2ui-react';
import type { A2UIMessage, SurfaceUpdateMessage, BeginRenderingMessage } from 'a2ui-core';
import { createVNodeManager, createTreeBuilder } from 'a2ui-core';

export interface UIPreviewProps {
  messages: A2UIMessage[];
  onEvent?: (surfaceId: string, actionName: string, context?: any[]) => void;
}

export const UIPreview: React.FC<UIPreviewProps> = ({ messages, onEvent }) => {
  const [renderContent, setRenderContent] = useState<React.ReactNode>(null);
  const [error, setError] = useState<string | null>(null);
  const [surfaceId, setSurfaceId] = useState<string>('main');

  useEffect(() => {
    if (!messages || messages.length === 0) {
      setRenderContent(null);
      setError(null);
      return;
    }

    try {
      console.log('[UIPreview] Received messages:', JSON.stringify(messages, null, 2));
      
      // 处理 A2UI 消息并渲染
      const renderUI = async () => {
        setError(null);
        
        // 创建 VNode 管理器
        const vnodeManager = createVNodeManager();
        const treeBuilder = createTreeBuilder();

        console.log('[UIPreview] Total messages:', messages.length);

        // 分离不同类型的消息
        const surfaceUpdates: SurfaceUpdateMessage[] = [];
        let beginRendering: BeginRenderingMessage | null = null;

        for (let i = 0; i < messages.length; i++) {
          const msg = messages[i];
          console.log(`[UIPreview] Message ${i}:`, JSON.stringify(msg, null, 2));
          
          if ('surfaceUpdate' in msg) {
            surfaceUpdates.push(msg as unknown as SurfaceUpdateMessage);
          } else if ('beginRendering' in msg) {
            beginRendering = msg as unknown as BeginRenderingMessage;
          }
        }

        console.log('[UIPreview] Surface updates:', surfaceUpdates.length);
        console.log('[UIPreview] Begin rendering:', beginRendering ? 'yes' : 'no');

        // 构建 VNodes - 按顺序处理所有 surfaceUpdate 消息
        for (let i = 0; i < surfaceUpdates.length; i++) {
          const update = surfaceUpdates[i];
          console.log(`[UIPreview] Processing surfaceUpdate ${i}:`, JSON.stringify(update, null, 2));
          treeBuilder.buildFromSurfaceUpdate(update, vnodeManager);
        }

        console.log('[UIPreview] VNodes created:', vnodeManager.getAllNodes().size);
        vnodeManager.getAllNodes().forEach((node, id) => {
          console.log(`[UIPreview] VNode ${id}:`, {
            componentName: node.componentName,
            children: node.children,
            parentId: node.parentId,
            props: JSON.stringify(node.props).substring(0, 200)
          });
        });

        // 构建树并渲染
        if (beginRendering) {
          console.log('[UIPreview] Building tree with beginRendering:', beginRendering);
          const treeResult = treeBuilder.buildTree(vnodeManager, beginRendering);
          
          console.log('[UIPreview] Tree build result:', {
            success: treeResult.success,
            rootId: treeResult.root?.id,
            rootChildren: treeResult.root?.children?.length,
            nodeMapSize: treeResult.nodeMap.size,
            errors: treeResult.errors
          });
          
          if (!treeResult.success) {
            setError(`Failed to build tree: ${treeResult.errors.map(e => e.message).join(', ')}`);
            return;
          }

          if (treeResult.root) {
            setSurfaceId(beginRendering.surfaceId);
            
            // 打印渲染树
            const printTree = (node: any, depth: number = 0) => {
              const indent = '  '.repeat(depth);
              console.log(`${indent}${node.id} (${node.componentName}) - children: ${node.children?.length || 0}`);
              node.children?.forEach((child: any) => printTree(child, depth + 1));
            };
            console.log('[UIPreview] Render tree:');
            printTree(treeResult.root);
            
            // 使用 A2UIRenderer 渲染
            setRenderContent(
              <A2UIRenderer
                tree={treeResult.root}
                nodeMap={treeResult.nodeMap}
                onEvent={(actionName, context) => {
                  console.log('[UIPreview] Event triggered:', { actionName, context });
                  onEvent?.(beginRendering!.surfaceId, actionName, context);
                }}
              />
            );
          }
        } else {
          setError('No beginRendering message found');
        }
      };

      renderUI();
    } catch (err) {
      console.error('[UIPreview] Error:', err);
      setError(err instanceof Error ? err.message : 'Unknown error');
    }
  }, [messages, onEvent]);

  return (
    <div className="ui-preview">
      <div className="preview-header">
        <h3>UI 预览</h3>
        {surfaceId && (
          <span className="surface-id">Surface: {surfaceId}</span>
        )}
      </div>
      
      <div className="preview-content">
        {error ? (
          <div className="error-message">
            <span className="error-icon">❌</span>
            <span className="error-text">{error}</span>
          </div>
        ) : renderContent ? (
          <div className="rendered-ui">
            {renderContent}
          </div>
        ) : (
          <div className="empty-preview">
            <p>🎨 UI 预览区域</p>
            <p>在左侧输入描述，AI 将为你生成界面</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default UIPreview;
