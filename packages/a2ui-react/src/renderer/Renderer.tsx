/**
 * A2UI React - 核心渲染器
 * 将 RenderTreeNode 转换为 React 组件
 */

import React from 'react';
import type { RenderTreeNode } from 'a2ui-core';
import { ComponentRegistry } from '../registry';
import { extractExplicitList, extractEventHandlers, mergeStyles } from './utils';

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

  // 准备 props，过滤掉 A2UI 特有的属性
  const A2UI_INTERNAL_PROPS = new Set([
    'isPassword',      // TextField 的内部属性
    'usageHint',       // Text 组件的使用提示
    'textFieldType',   // TextField 类型
    'explicitList',    // 子节点列表（已单独处理）
    'child',           // 单个子节点引用（已单独处理）
  ]);
  
  const props: Record<string, any> = {
    key: node.id,
  };
  
  // 只添加非 A2UI 内部属性到 props
  for (const [key, value] of Object.entries(node.props)) {
    if (!A2UI_INTERNAL_PROPS.has(key)) {
      props[key] = value;
    }
  }
  
  if (debug) {
    console.log('[A2UI Renderer] Original node.props for', node.id, ':', JSON.stringify(node.props, null, 2));
    console.log('[A2UI Renderer] Filtered props for', node.id, ':', JSON.stringify({ ...props, key: undefined }, null, 2));
  }

  // 合并样式
  if (node.styles) {
    props.style = mergeStyles(node.styles, props.style);
  }

  // 提取并设置事件处理器
  const eventHandlers = extractEventHandlers(node.props);
  Object.assign(props, eventHandlers);

  // 处理子节点
  const explicitList = extractExplicitList(node.props);
  
  if (debug) {
    console.log('[A2UI Renderer] Processing children for node:', node.id, {
      componentName: node.componentName,
      hasExplicitList: !!explicitList,
      explicitListLength: explicitList?.length,
      hasNodeChildren: !!node.children && node.children.length > 0,
      hasChildProp: !!node.props.child,
      childPropValue: node.props.child
    });
  }
  
  if (explicitList && explicitList.length > 0) {
    // 使用 explicitList (来自 A2UI 协议)
    if (debug) {
      console.log('[A2UI Renderer] Using explicitList for node:', node.id);
    }
    props.children = explicitList.map((childId: string) => {
      if (typeof childId === 'string') {
        // 内联 resolveNodeReference 的逻辑
        // 检查是否已经处理过
        if (allNodes.has(childId)) {
          return allNodes.get(childId);
        }

        // 获取节点
        const childNode = nodeMap.get(childId);
        if (!childNode) {
          console.warn(`[A2UI Renderer] Node ${childId} not found in nodeMap`);
          return null;
        }

        // 递归渲染节点
        const rendered = renderTreeNode(childNode, nodeMap, registry, allNodes, config);
        allNodes.set(childId, rendered);
        
        return rendered;
      }
      return childId;
    });
  } else if (node.props.child && typeof node.props.child === 'string') {
    // 处理单个 child 引用（用于 Button 等组件）- 优先于 node.children
    const childId = node.props.child;
    if (debug) {
      console.log('[A2UI Renderer] Using child prop for node:', node.id, 'childId:', childId);
    }
    
    if (allNodes.has(childId)) {
      props.children = allNodes.get(childId);
    } else {
      const childNode = nodeMap.get(childId);
      if (childNode) {
        const rendered = renderTreeNode(childNode, nodeMap, registry, allNodes, config);
        allNodes.set(childId, rendered);
        props.children = rendered;
      } else {
        console.warn(`[A2UI Renderer] Child node ${childId} not found`);
        props.children = null;
      }
    }
    
    // 重要：删除原始的 child 属性，避免组件同时收到 child 和 children
    delete props.child;
  } else if (node.children && node.children.length > 0) {
    // 使用 RenderTreeNode 中的 children
    if (debug) {
      console.log('[A2UI Renderer] Using node.children for node:', node.id);
    }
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
