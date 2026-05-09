/**
 * A2UI React - 渲染器工具函数
 */

import type { RenderTreeNode } from 'a2ui-core';

/**
 * 从组件属性中提取显式子节点列表
 * @param props - 组件属性
 * @returns 子节点数组
 */
export function extractExplicitList(props: Record<string, any>): React.ReactNode[] | undefined {
  if (!props.children) {
    return undefined;
  }

  // 处理 explicitList
  if (props.children.explicitList && Array.isArray(props.children.explicitList)) {
    return props.children.explicitList;
  }

  // 处理单个 child
  if (typeof props.child === 'string') {
    return [props.child];
  }

  // 处理 children 数组
  if (Array.isArray(props.children)) {
    return props.children;
  }

  return undefined;
}

/**
 * 提取事件处理器
 * @param props - 组件属性
 * @returns 事件处理器映射
 */
export function extractEventHandlers(props: Record<string, any>): Record<string, Function> {
  const handlers: Record<string, Function> = {};

  // 处理 action
  if (props.action && typeof props.action === 'object') {
    handlers.onClick = () => {
      const event = new CustomEvent('a2ui-action', {
        detail: {
          actionName: props.action.name,
          context: props.action.context,
        },
        bubbles: true,
      });
      window.dispatchEvent(event);
    };
  }

  // 处理其他事件属性
  const eventKeys = Object.keys(props).filter(
    (key) => key.startsWith('on') && typeof props[key] === 'function'
  );

  for (const key of eventKeys) {
    handlers[key] = props[key];
  }

  return handlers;
}

/**
 * 合并样式
 * @param protocolStyles - 协议中的样式
 * @param propsStyles - 属性中的样式
 * @returns 合并后的样式
 */
export function mergeStyles(
  protocolStyles?: Record<string, any>,
  propsStyles?: React.CSSProperties
): React.CSSProperties {
  const merged: React.CSSProperties = { ...protocolStyles };

  if (propsStyles) {
    Object.assign(merged, propsStyles);
  }

  return merged;
}

/**
 * 将 React 节点 ID 映射到实际组件
 * @param nodeId - 节点 ID
 * @param nodeMap - 节点映射
 * @param registry - 组件注册表
 * @param allNodes - 所有已处理的节点缓存
 * @returns React 节点或 null
 */
export function resolveNodeReference(
  nodeId: string,
  nodeMap: Map<string, RenderTreeNode>,
  registry: any,
  allNodes: Map<string, React.ReactNode>
): React.ReactNode {
  // 检查是否已经处理过
  if (allNodes.has(nodeId)) {
    return allNodes.get(nodeId);
  }

  // 获取节点
  const node = nodeMap.get(nodeId);
  if (!node) {
    console.warn(`Node ${nodeId} not found in nodeMap`);
    return null;
  }

  // 递归渲染节点
  const rendered = renderTreeNode(node, nodeMap, registry, allNodes);
  allNodes.set(nodeId, rendered);
  
  return rendered;
}
