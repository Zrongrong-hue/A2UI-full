/**
 * A2UI React - 核心渲染器
 * 将 RenderTreeNode 转换为 React 组件
 */

import React from 'react';
import type { RenderTreeNode } from 'a2ui-core';
import { ComponentRegistry } from '../registry';
import { extractExplicitList, extractEventHandlers, mergeStyles, resolveNodeReference } from './utils';

/**
 * 渲染器配置接口
 */
export interface RendererConfig {
  /** 是否启用调试模式 */
  debug?: boolean;
  /** 是否自动处理事件 */
  autoHandleEvents?: boolean;
}

/**
 * 渲染单个树节点
 * @param node - 渲染树节点
 * @param nodeMap - 节点映射
 * @param registry - 组件注册表
 * @param allNodes - 已处理节点缓存
 * @param config - 渲染器配置
 * @returns React 节点
 */
export function renderTreeNode(
  node: RenderTreeNode,
  nodeMap: Map<string, RenderTreeNode>,
  registry: ComponentRegistry,
  allNodes: Map<string, React.ReactNode>,
  config: RendererConfig = {}
): React.ReactNode {
  const { debug = false } = config;

  if (debug) {
    console.log('[A2UI Renderer] Rendering node:', node.id, node.componentName);
  }

  // 获取组件
  const Component = registry.getComponent(node.componentName);

  if (!Component) {
    console.warn(`[A2UI Renderer] Component "${node.componentName}" not found. Rendering fallback.`);
    return React.createElement(
      'div',
      {
        key: node.id,
        style: { border: '1px dashed red', padding: '8px', margin: '4px' },
      },
      `Unknown: ${node.componentName}`
    );
  }

  // 准备 props
  const props: Record<string, any> = {
    key: node.id,
    ...node.props,
  };

  // 合并样式
  if (node.styles) {
    props.style = mergeStyles(node.styles, props.style);
  }

  // 提取并设置事件处理器
  const eventHandlers = extractEventHandlers(node.props);
  Object.assign(props, eventHandlers);

  // 处理子节点
  const explicitList = extractExplicitList(node.props);
  
  if (explicitList && explicitList.length > 0) {
    // 使用 explicitList (来自 A2UI 协议)
    props.children = explicitList.map((childId: string) => {
      if (typeof childId === 'string') {
        return resolveNodeReference(childId, nodeMap, registry, allNodes);
      }
      return childId;
    });
  } else if (node.children && node.children.length > 0) {
    // 使用 RenderTreeNode 中的 children
    props.children = node.children.map((childNode) =>
      renderTreeNode(childNode, nodeMap, registry, allNodes, config)
    );
  }

  // 渲染组件
  try {
    return React.createElement(Component, props);
  } catch (error) {
    console.error(`[A2UI Renderer] Error rendering node ${node.id}:`, error);
    
    // 错误降级处理
    return React.createElement(
      'div',
      {
        key: node.id,
        style: { border: '1px dashed orange', padding: '8px', margin: '4px' },
      },
      `Error rendering: ${node.componentName}`
    );
  }
}

/**
 * 渲染完整的渲染树
 * @param root - 根节点
 * @param nodeMap - 节点映射
 * @param registry - 组件注册表
 * @param config - 渲染器配置
 * @returns React 元素
 */
export function renderTree(
  root: RenderTreeNode,
  nodeMap: Map<string, RenderTreeNode>,
  registry: ComponentRegistry,
  config: RendererConfig = {}
): React.ReactElement {
  const { debug = false } = config;

  if (debug) {
    console.log('[A2UI Renderer] Starting tree rendering from root:', root.id);
    console.log('[A2UI Renderer] Total nodes in tree:', nodeMap.size);
  }

  // 缓存已处理的节点
  const allNodes = new Map<string, React.ReactNode>();

  // 渲染根节点
  const renderedRoot = renderTreeNode(root, nodeMap, registry, allNodes, config);

  if (debug) {
    console.log('[A2UI Renderer] Tree rendering completed');
  }

  return renderedRoot as React.ReactElement;
}

/**
 * 从 beginRendering 消息渲染 UI
 * @param rootId - 根节点 ID
 * @param nodeMap - 节点映射
 * @param registry - 组件注册表
 * @param config - 渲染器配置
 * @returns React 元素或 null
 */
export function renderFromRootId(
  rootId: string,
  nodeMap: Map<string, RenderTreeNode>,
  registry: ComponentRegistry,
  config: RendererConfig = {}
): React.ReactNode {
  const root = nodeMap.get(rootId);

  if (!root) {
    console.error(`[A2UI Renderer] Root node "${rootId}" not found`);
    return null;
  }

  return renderTree(root, nodeMap, registry, config);
}
