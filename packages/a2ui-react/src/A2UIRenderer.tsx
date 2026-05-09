/**
 * A2UI React - A2UIRenderer 组件
 * 高级渲染组件，整合 Provider、Registry 和 Renderer
 */

import React, { useMemo, useEffect, useCallback, useState } from 'react';
import type { RenderTreeNode, BeginRenderingMessage, SurfaceUpdateMessage } from 'a2ui-core';
import { createComponentRegistry, ComponentRegistry } from '../registry';
import { A2UIProvider } from '../context';
import { renderTree } from '../renderer';

/**
 * A2UIRenderer 属性接口
 */
export interface A2UIRendererProps {
  /** 渲染树根节点 */
  root?: RenderTreeNode;
  /** 节点映射 */
  nodeMap?: Map<string, RenderTreeNode>;
  /** 组件注册表 (可选) */
  registry?: ComponentRegistry;
  /** 动作处理器 (可选) */
  onAction?: (actionName: string, context?: any[]) => void;
  /** Surface ID (可选) */
  surfaceId?: string;
  /** 是否启用调试模式 */
  debug?: boolean;
  /** 加载中的占位内容 */
  loadingFallback?: React.ReactNode;
  /** 错误时的占位内容 */
  errorFallback?: React.ReactNode;
  /** 样式 */
  style?: React.CSSProperties;
  /** 子节点 (会被 root 覆盖) */
  children?: React.ReactNode;
}

/**
 * A2UI 渲染器组件
 * 
 * @example
 * ```tsx
 * // 基本使用
 * <A2UIRenderer root={rootNode} nodeMap={nodeMap} />
 * 
 * // 带动作处理器
 * <A2UIRenderer
 *   root={rootNode}
 *   nodeMap={nodeMap}
 *   onAction={(action, context) => console.log(action, context)}
 * />
 * 
 * // 自定义组件注册表
 * <A2UIRenderer
 *   root={rootNode}
 *   nodeMap={nodeMap}
 *   registry={customRegistry}
 * />
 * ```
 */
export const A2UIRenderer: React.FC<A2UIRendererProps> = ({
  root,
  nodeMap = new Map(),
  registry,
  onAction = () => {},
  surfaceId,
  debug = false,
  loadingFallback = <div>Loading...</div>,
  errorFallback = <div>Error rendering UI</div>,
  style,
  children,
}) => {
  // 创建或使用现有的组件注册表
  const registryInstance = useMemo(() => {
    return registry || createComponentRegistry();
  }, [registry]);

  // 错误状态
  const [error, setError] = useState<Error | null>(null);

  // 监听全局动作事件
  useEffect(() => {
    const handleGlobalAction = (event: Event) => {
      const customEvent = event as CustomEvent;
      const { actionName, context } = customEvent.detail;
      
      if (debug) {
        console.log('[A2UIRenderer] Global action event:', actionName, context);
      }
      
      onAction(actionName, context);
    };

    window.addEventListener('a2ui-action', handleGlobalAction);
    
    return () => {
      window.removeEventListener('a2ui-action', handleGlobalAction);
    };
  }, [onAction, debug]);

  // 渲染内容
  const renderContent = useCallback(() => {
    // 检查是否有根节点
    if (!root) {
      if (debug) {
        console.log('[A2UIRenderer] No root node provided, rendering children or fallback');
      }
      return children || loadingFallback;
    }

    // 检查节点映射
    if (!nodeMap || nodeMap.size === 0) {
      if (debug) {
        console.warn('[A2UIRenderer] Empty nodeMap, rendering fallback');
      }
      return loadingFallback;
    }

    try {
      if (debug) {
        console.log('[A2UIRenderer] Rendering tree with', nodeMap.size, 'nodes');
      }

      // 渲染树
      const rendered = renderTree(root, nodeMap, registryInstance, { debug });
      
      return rendered;
    } catch (err) {
      const error = err as Error;
      console.error('[A2UIRenderer] Rendering error:', error);
      setError(error);
      return errorFallback;
    }
  }, [root, nodeMap, registryInstance, children, loadingFallback, errorFallback, debug]);

  // 容器样式
  const containerStyle: React.CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    width: '100%',
    height: '100%',
    ...style,
  };

  return (
    <A2UIProvider
      registry={registryInstance}
      surfaceId={surfaceId || null}
      onAction={onAction}
      nodeMap={nodeMap}
    >
      <div style={containerStyle}>
        {renderContent()}
      </div>
    </A2UIProvider>
  );
};

A2UIRenderer.displayName = 'A2UI.Renderer';

export default A2UIRenderer;
