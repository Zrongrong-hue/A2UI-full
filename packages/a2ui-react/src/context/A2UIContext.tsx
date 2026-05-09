/**
 * A2UI React - 上下文管理
 */

import React, { createContext, useContext, useCallback, useMemo } from 'react';
import { ComponentRegistry, createComponentRegistry } from '../registry';
import type { RenderTreeNode } from 'a2ui-core';

/**
 * A2UI 上下文接口
 */
interface A2UIContextValue {
  /** 组件注册表 */
  registry: ComponentRegistry;
  /** 当前 Surface ID */
  surfaceId: string | null;
  /** 事件处理器 */
  onAction: (actionName: string, context?: any[]) => void;
  /** 渲染树节点映射 */
  nodeMap: Map<string, RenderTreeNode> | null;
}

/**
 * 创建上下文
 */
const A2UIContext = createContext<A2UIContextValue | null>(null);

/**
 * A2UI Provider 属性接口
 */
export interface A2UIProviderProps {
  /** 子节点 */
  children: React.ReactNode;
  /** 自定义组件注册表 (可选) */
  registry?: ComponentRegistry;
  /** 初始 Surface ID (可选) */
  surfaceId?: string;
  /** 动作处理器 (可选) */
  onAction?: (actionName: string, context?: any[]) => void;
  /** 节点映射 (可选) */
  nodeMap?: Map<string, RenderTreeNode>;
}

/**
 * A2UI Provider
 * 提供 A2UI 渲染所需的上下文
 */
export const A2UIProvider: React.FC<A2UIProviderProps> = ({
  children,
  registry,
  surfaceId = null,
  onAction = () => {},
  nodeMap = null,
}) => {
  // 创建或使用现有的组件注册表
  const registryInstance = useMemo(() => {
    return registry || createComponentRegistry();
  }, [registry]);

  // 创建上下文值
  const contextValue = useMemo<A2UIContextValue>(
    () => ({
      registry: registryInstance,
      surfaceId,
      onAction,
      nodeMap,
    }),
    [registryInstance, surfaceId, onAction, nodeMap]
  );

  return (
    <A2UIContext.Provider value={contextValue}>
      {children}
    </A2UIContext.Provider>
  );
};

A2UIProvider.displayName = 'A2UI.Provider';

/**
 * 使用 A2UI 上下文
 * @returns A2UI 上下文值
 * @throws Error 如果在 A2UIProvider 外部使用
 */
export function useA2UI(): A2UIContextValue {
  const context = useContext(A2UIContext);
  
  if (!context) {
    throw new Error('useA2UI must be used within an A2UIProvider');
  }
  
  return context;
}

/**
 * 使用组件注册表
 * @returns 组件注册表实例
 */
export function useRegistry(): ComponentRegistry {
  const { registry } = useA2UI();
  return registry;
}

/**
 * 使用动作处理器
 * @returns 动作处理器函数
 */
export function useAction(): (actionName: string, context?: any[]) => void {
  const { onAction } = useA2UI();
  
  return useCallback(
    (actionName: string, context?: any[]) => {
      onAction(actionName, context);
    },
    [onAction]
  );
}

/**
 * 使用 Surface ID
 * @returns 当前 Surface ID
 */
export function useSurfaceId(): string | null {
  const { surfaceId } = useA2UI();
  return surfaceId;
}
