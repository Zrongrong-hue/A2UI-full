/**
 * A2UI 树构建器模块
 * 负责根据 A2UI 协议构建渲染树
 */

import type { VNode, VNodeManager } from '../vnode';
import { VNodeType } from '../vnode';
import type { BeginRenderingMessage, SurfaceUpdateMessage } from '../parser';

/**
 * 渲染树节点接口
 * 包含完整的父子关系信息
 */
export interface RenderTreeNode {
  /** 节点 ID */
  id: string;
  /** 组件类型名称 */
  componentName: string;
  /** 组件属性 */
  props: Record<string, any>;
  /** 子节点 */
  children: RenderTreeNode[];
  /** 父节点 ID */
  parentId: string | null;
  /** 节点类型 */
  nodeType: VNodeType;
  /** 所属 Surface ID */
  surfaceId: string;
  /** 协议数据 */
  protocol: string;
  /** 权重 */
  weight?: number;
  /** 样式 */
  styles?: Record<string, any>;
  /** 事件处理器 */
  eventHandlers: Record<string, string>;
  /** 数据绑定路径 */
  dataPath?: string;
}

/**
 * 渲染树构建结果
 */
export interface BuildTreeResult {
  /** 根节点 */
  root: RenderTreeNode | null;
  /** 所有节点映射 */
  nodeMap: Map<string, RenderTreeNode>;
  /** 错误信息 */
  errors: BuildError[];
  /** 是否成功构建 */
  success: boolean;
}

/**
 * 构建错误信息
 */
export interface BuildError {
  /** 错误类型 */
  type: 'MISSING_NODE' | 'CIRCULAR_REFERENCE' | 'INVALID_ROOT' | 'ORPHAN_NODE';
  /** 错误消息 */
  message: string;
  /** 相关节点 ID */
  nodeId?: string;
}

/**
 * 树构建器接口
 */
export interface TreeBuilder {
  /**
   * 构建渲染树
   * @param vnodeManager - VNode 管理器
   * @param beginRenderingMessage - beginRendering 消息
   * @returns 渲染树构建结果
   */
  buildTree: (
    vnodeManager: VNodeManager,
    beginRenderingMessage: BeginRenderingMessage
  ) => BuildTreeResult;

  /**
   * 从 surfaceUpdate 消息构建 VNode 并建立树
   * @param surfaceUpdateMessage - surfaceUpdate 消息
   * @param vnodeManager - VNode 管理器
   * @returns VNode 映射
   */
  buildFromSurfaceUpdate: (
    surfaceUpdateMessage: SurfaceUpdateMessage,
    vnodeManager: VNodeManager
  ) => Map<string, VNode>;

  /**
   * 更新树的父子关系
   * @param vnodeManager - VNode 管理器
   * @param rootId - 根节点 ID
   */
  updateParentChildRelations: (vnodeManager: VNodeManager, rootId: string) => void;

  /**
   * 将 RenderTreeNode 转换为 VNode
   * @param treeNode - 渲染树节点
   * @returns VNode
   */
  treeNodeToVNode: (treeNode: RenderTreeNode) => VNode;

  /**
   * 将 VNode 转换为 RenderTreeNode
   * @param vnode - VNode
   * @returns RenderTreeNode
   */
  vnodeToTreeNode: (vnode: VNode) => RenderTreeNode;
}

/**
 * 创建树构建器实例
 * @returns TreeBuilder 对象
 */
export function createTreeBuilder(): TreeBuilder {
  return {
    buildTree: (vnodeManager, beginRenderingMessage) => {
      return buildRenderTree(vnodeManager, beginRenderingMessage);
    },

    buildFromSurfaceUpdate: (surfaceUpdateMessage, vnodeManager) => {
      return buildVNodesFromSurfaceUpdate(surfaceUpdateMessage, vnodeManager);
    },

    updateParentChildRelations: (vnodeManager, rootId) => {
      updateParentChildRelationships(vnodeManager, rootId);
    },

    treeNodeToVNode: (treeNode) => {
      return renderTreeNodeToVNode(treeNode);
    },

    vnodeToTreeNode: (vnode) => {
      return vNodeToRenderTreeNode(vnode);
    },
  };
}

/**
 * 从 SurfaceUpdate 消息构建 VNodes
 * @param message - surfaceUpdate 消息
 * @param vnodeManager - VNode 管理器
 * @returns VNode 映射
 */
function buildVNodesFromSurfaceUpdate(
  message: SurfaceUpdateMessage,
  vnodeManager: VNodeManager
): Map<string, VNode> {
  const { surfaceId, components, parentId } = message;

  // 创建 VNode 映射
  const vnodeMap = new Map<string, VNode>();

  console.log('[TreeBuilder] Building VNodes from surfaceUpdate:', {
    surfaceId,
    componentsCount: components.length,
    parentId
  });

  // 将所有组件转换为 VNode 并添加到管理器
  for (const component of components) {
    // 组件数据可能是以下格式之一:
    // 1. { type: 'Column', props: {} }
    // 2. { Column: { children: {...} } }
    // 3. { Column: {} }
    
    let componentType: string;
    let componentProps: Record<string, any>;
    
    // 尝试格式 1: { type: 'Column', props: {} }
    if ((component.component as any).type) {
      componentType = (component.component as any).type;
      componentProps = (component.component as any).props || {};
    } else {
      // 尝试格式 2 和 3: { Column: {...} }
      componentType = Object.keys(component.component)[0];
      const rawProps = Object.values(component.component)[0];
      
      // 如果值本身包含 children 或其他属性，直接使用
      // 否则包装成 props 对象
      if (rawProps && typeof rawProps === 'object') {
        componentProps = rawProps;
      } else {
        componentProps = {};
      }
    }
    
    console.log('[TreeBuilder] Component props:', {
      id: component.id,
      type: componentType,
      hasProps: !!componentProps,
      propsKeys: Object.keys(componentProps),
      textProp: componentProps?.text,
      childProp: componentProps?.child
    });
    
    const vnode: VNode = {
      id: component.id,
      nodeType: determineNodeType(component.component),
      componentName: componentType,
      props: componentProps,
      children: extractChildIds(componentProps),
      parentId: parentId || null,
      surfaceId,
      protocol: JSON.stringify(component),
      weight: component.weight,
      eventHandlers: extractEventHandlersFromProps(componentProps),
      styles: componentProps.styles,
      dataPath: componentProps.path,
    };

    console.log('[TreeBuilder] Created VNode:', {
      id: vnode.id,
      children: vnode.children,
      parentId: vnode.parentId
    });

    vnodeManager.addNode(vnode);
    vnodeMap.set(vnode.id, vnode);
  }

  return vnodeMap;
}

/**
 * 构建渲染树
 * @param vnodeManager - VNode 管理器
 * @param beginRenderingMessage - beginRendering 消息
 * @returns 渲染树构建结果
 */
function buildRenderTree(
  vnodeManager: VNodeManager,
  beginRenderingMessage: BeginRenderingMessage
): BuildTreeResult {
  const errors: BuildError[] = [];
  const { surfaceId, root: rootId } = beginRenderingMessage;

  // 获取所有节点
  const allNodes = vnodeManager.getAllNodes();
  
  // 验证根节点是否存在
  const rootNode = vnodeManager.getNode(rootId);

  if (!rootNode) {
    const availableNodeIds = Array.from(allNodes.keys());
    errors.push({
      type: 'INVALID_ROOT',
      message: `Root node with id ${rootId} not found. Available node IDs: ${availableNodeIds.join(', ') || 'none'}`,
      nodeId: rootId,
    });

    // 尝试找到最接近的根节点候选
    const surfaceNodes = Array.from(allNodes.values()).filter(n => n.surfaceId === surfaceId);
    if (surfaceNodes.length > 0) {
      const potentialRoots = surfaceNodes.filter(n => n.parentId === null);
      if (potentialRoots.length > 0) {
        errors.push({
          type: 'MISSING_NODE',
          message: `Found ${potentialRoots.length} potential root node(s) for surface ${surfaceId}: ${potentialRoots.map(n => n.id).join(', ')}`,
        });
      }
    }

    return {
      root: null,
      nodeMap: new Map(),
      errors,
      success: false,
    };
  }

  // 验证所有引用的子节点是否存在
  const missingChildren = new Set<string>();
  for (const [nodeId, node] of allNodes) {
    if (node.surfaceId === surfaceId) {
      for (const childId of node.children) {
        if (!allNodes.has(childId)) {
          missingChildren.add(childId);
        }
      }
    }
  }

  if (missingChildren.size > 0) {
    errors.push({
      type: 'MISSING_NODE',
      message: `The following child nodes are referenced but not defined: ${Array.from(missingChildren).join(', ')}`,
    });
  }

  // 更新父子关系
  updateParentChildRelationships(vnodeManager, rootId);

  // 检查孤立节点
  checkOrphanNodes(vnodeManager, surfaceId, errors);

  // 构建渲染树
  const renderTreeNode = buildTreeNodeRecursive(rootId, vnodeManager, errors);

  // 构建节点映射
  const nodeMap = new Map<string, RenderTreeNode>();
  if (renderTreeNode) {
    collectAllNodes(renderTreeNode, nodeMap);
  }

  const success = errors.length === 0 && renderTreeNode !== null;

  return {
    root: renderTreeNode,
    nodeMap,
    errors,
    success,
  };
}

/**
 * 递归构建渲染树节点
 * @param nodeId - 节点 ID
 * @param vnodeManager - VNode 管理器
 * @param errors - 错误数组
 * @returns 渲染树节点
 */
function buildTreeNodeRecursive(
  nodeId: string,
  vnodeManager: VNodeManager,
  errors: BuildError[]
): RenderTreeNode | null {
  const vnode = vnodeManager.getNode(nodeId);

  if (!vnode) {
    errors.push({
      type: 'MISSING_NODE',
      message: `Node with id ${nodeId} not found`,
      nodeId,
    });
    return null;
  }

  // 检测循环引用
  if (hasCircularReference(nodeId, vnodeManager)) {
    errors.push({
      type: 'CIRCULAR_REFERENCE',
      message: `Circular reference detected involving node ${nodeId}`,
      nodeId,
    });
    return null;
  }

  console.log('[buildTreeNodeRecursive] Building node:', nodeId, 'with children:', vnode.children);

  // 创建渲染树节点
  const treeNode: RenderTreeNode = {
    id: vnode.id,
    componentName: vnode.componentName,
    props: vnode.props,
    children: [],
    parentId: vnode.parentId,
    nodeType: vnode.nodeType,
    surfaceId: vnode.surfaceId,
    protocol: vnode.protocol,
    weight: vnode.weight,
    styles: vnode.styles,
    eventHandlers: vnode.eventHandlers,
    dataPath: vnode.dataPath,
  };

  // 递归构建子节点
  console.log('[buildTreeNodeRecursive] Processing', vnode.children.length, 'children for node', nodeId);
  for (const childId of vnode.children) {
    console.log('[buildTreeNodeRecursive]   → Building child:', childId);
    const childNode = buildTreeNodeRecursive(childId, vnodeManager, errors);
    if (childNode) {
      console.log('[buildTreeNodeRecursive]   → Added child:', childId);
      treeNode.children.push(childNode);
    }
  }

  console.log('[buildTreeNodeRecursive] Completed node:', nodeId, 'with', treeNode.children.length, 'children');
  return treeNode;
}

/**
 * 更新父子关系
 * @param vnodeManager - VNode 管理器
 * @param rootId - 根节点 ID
 */
function updateParentChildRelationships(
  vnodeManager: VNodeManager,
  rootId: string
): void {
  // 使用 BFS 遍历树并设置父子关系
  const queue: string[] = [rootId];
  const visited = new Set<string>();

  console.log('[TreeBuilder] Starting parent-child relationship update, rootId:', rootId);
  console.log('[TreeBuilder] All nodes before update:');
  const allNodesBefore = vnodeManager.getAllNodes();
  allNodesBefore.forEach((node, id) => {
    console.log(`  ${id}: parentId=${node.parentId}, children=[${node.children.join(', ')}]`);
  });

  while (queue.length > 0) {
    const nodeId = queue.shift()!;

    if (visited.has(nodeId)) {
      continue;
    }

    visited.add(nodeId);

    const node = vnodeManager.getNode(nodeId);
    if (!node) {
      console.log('[TreeBuilder] Node not found:', nodeId);
      continue;
    }

    // 设置子节点的 parentId
    for (const childId of node.children) {
      const childNode = vnodeManager.getNode(childId);
      if (childNode && childNode.parentId !== nodeId) {
        vnodeManager.updateNode(childId, { parentId: nodeId });
        queue.push(childId);
      }
    }
    
    // 处理通过 parentId 关联的子节点
    const allNodes = vnodeManager.getAllNodes();
    const newChildren = [...node.children];
    for (const [otherNodeId, otherNode] of allNodes) {
      if (otherNode.parentId === nodeId && !visited.has(otherNodeId)) {
        // 收集所有需要添加的子节点
        if (!newChildren.includes(otherNodeId)) {
          newChildren.push(otherNodeId);
        }
        queue.push(otherNodeId);
      }
    }
    // 一次性更新 children 数组
    if (newChildren.length !== node.children.length) {
      vnodeManager.updateNode(nodeId, { children: newChildren });
      console.log('[TreeBuilder] Updated children for node', nodeId, ':', newChildren);
    }
  }
  
  console.log('[TreeBuilder] All nodes after update:');
  const allNodesAfter = vnodeManager.getAllNodes();
  allNodesAfter.forEach((node, id) => {
    console.log(`  ${id}: parentId=${node.parentId}, children=[${node.children.join(', ')}]`);
  });
}

/**
 * 检查孤立节点
 * @param vnodeManager - VNode 管理器
 * @param surfaceId - Surface ID
 * @param errors - 错误数组
 */
function checkOrphanNodes(
  vnodeManager: VNodeManager,
  surfaceId: string,
  errors: BuildError[]
): void {
  const allNodes = vnodeManager.getAllNodes();

  for (const [nodeId, node] of allNodes) {
    if (node.surfaceId === surfaceId && node.parentId === null) {
      // 检查是否是根节点
      const parentExists = node.children.some((childId) => {
        const child = vnodeManager.getNode(childId);
        return child && child.children.includes(nodeId);
      });

      if (!parentExists && nodeId !== getRootNodeId(vnodeManager, surfaceId)) {
        errors.push({
          type: 'ORPHAN_NODE',
          message: `Node ${nodeId} is an orphan (no parent found)`,
          nodeId,
        });
      }
    }
  }
}

/**
 * 获取 Surface 的根节点 ID
 * @param vnodeManager - VNode 管理器
 * @param surfaceId - Surface ID
 * @returns 根节点 ID
 */
function getRootNodeId(vnodeManager: VNodeManager, surfaceId: string): string | null {
  const nodes = vnodeManager.getNodesBySurface(surfaceId);
  for (const node of nodes) {
    if (node.parentId === null) {
      return node.id;
    }
  }
  return null;
}

/**
 * 检测循环引用
 * @param startNodeId - 起始节点 ID
 * @param vnodeManager - VNode 管理器
 * @returns 是否存在循环引用
 */
function hasCircularReference(startNodeId: string, vnodeManager: VNodeManager): boolean {
  const visited = new Set<string>();
  const stack: string[] = [startNodeId];

  while (stack.length > 0) {
    const nodeId = stack.pop()!;

    if (visited.has(nodeId)) {
      return true;
    }

    visited.add(nodeId);

    const node = vnodeManager.getNode(nodeId);
    if (node) {
      for (const childId of node.children) {
        stack.push(childId);
      }
    }
  }

  return false;
}

/**
 * 收集所有节点到映射中
 * @param node - 渲染树节点
 * @param nodeMap - 节点映射
 */
function collectAllNodes(
  node: RenderTreeNode,
  nodeMap: Map<string, RenderTreeNode>
): void {
  nodeMap.set(node.id, node);
  for (const child of node.children) {
    collectAllNodes(child, nodeMap);
  }
}

/**
 * 将 RenderTreeNode 转换为 VNode
 * @param treeNode - 渲染树节点
 * @returns VNode
 */
function renderTreeNodeToVNode(treeNode: RenderTreeNode): VNode {
  return {
    id: treeNode.id,
    nodeType: treeNode.nodeType,
    componentName: treeNode.componentName,
    props: treeNode.props,
    children: treeNode.children.map((child) => child.id),
    parentId: treeNode.parentId,
    surfaceId: treeNode.surfaceId,
    protocol: treeNode.protocol,
    weight: treeNode.weight,
    eventHandlers: treeNode.eventHandlers,
    styles: treeNode.styles,
    dataPath: treeNode.dataPath,
  };
}

/**
 * 将 VNode 转换为 RenderTreeNode
 * @param vnode - VNode
 * @returns RenderTreeNode
 */
function vNodeToRenderTreeNode(vnode: VNode): RenderTreeNode {
  return {
    id: vnode.id,
    componentName: vnode.componentName,
    props: vnode.props,
    children: [], // 需要后续填充
    parentId: vnode.parentId,
    nodeType: vnode.nodeType,
    surfaceId: vnode.surfaceId,
    protocol: vnode.protocol,
    weight: vnode.weight,
    styles: vnode.styles,
    eventHandlers: vnode.eventHandlers,
    dataPath: vnode.dataPath,
  };
}

/**
 * 确定节点类型
 * @param componentData - 组件数据
 * @returns 节点类型
 */
function determineNodeType(componentData: Record<string, any>): VNodeType {
  const componentType = Object.keys(componentData)[0];
  const containerTypes = ['Row', 'Column', 'List', 'Grid', 'Card', 'Stack'];

  if (containerTypes.includes(componentType)) {
    return VNodeType.CONTAINER;
  }

  const textTypes = ['Text', 'Label', 'Heading', 'Title'];
  if (textTypes.includes(componentType)) {
    return VNodeType.TEXT;
  }

  return VNodeType.NATIVE;
}

/**
 * 提取子节点 ID
 * @param props - 组件属性
 * @returns 子节点 ID 数组
 */
function extractChildIds(props: Record<string, any>): string[] {
  const children: string[] = [];

  if (!props) return children;

  // 处理 { explicitList: [...] } 格式
  if (props.children?.explicitList && Array.isArray(props.children.explicitList)) {
    children.push(...props.children.explicitList);
  }

  // 处理单个 child 字符串
  if (typeof props.child === 'string') {
    children.push(props.child);
  }

  // 处理 children 数组
  if (Array.isArray(props.children)) {
    // 过滤出字符串类型的子节点 ID
    for (const child of props.children) {
      if (typeof child === 'string') {
        children.push(child);
      } else if (child && typeof child === 'object' && child.id) {
        // 如果子节点是对象且有 id 字段
        children.push(child.id);
      }
    }
  }

  // 处理 children 是对象的情况 (可能是嵌套结构)
  if (props.children && typeof props.children === 'object' && !Array.isArray(props.children)) {
    // 尝试从对象中提取 children 数组
    const childrenObj = props.children;
    if (childrenObj.children && Array.isArray(childrenObj.children)) {
      for (const child of childrenObj.children) {
        if (typeof child === 'string') {
          children.push(child);
        } else if (child && typeof child === 'object' && child.id) {
          children.push(child.id);
        }
      }
    }
  }

  return children;
}

/**
 * 提取事件处理器
 * @param props - 组件属性
 * @returns 事件处理器映射
 */
function extractEventHandlersFromProps(props: Record<string, any>): Record<string, string> {
  const eventHandlers: Record<string, string> = {};

  if (props.action) {
    const actionName = props.action.name || 'default_action';
    eventHandlers[actionName] = JSON.stringify(props.action.context || {});
  }

  const eventKeys = Object.keys(props).filter(
    (key) => key.startsWith('on') && typeof props[key] === 'string'
  );

  for (const key of eventKeys) {
    eventHandlers[key] = props[key];
  }

  return eventHandlers;
}

/**
 * 辅助函数：遍历渲染树并执行回调
 * @param node - 根节点
 * @param callback - 回调函数
 */
export function traverseTree(
  node: RenderTreeNode,
  callback: (node: RenderTreeNode, depth: number) => void
): void {
  function traverseRecursive(currentNode: RenderTreeNode, depth: number): void {
    callback(currentNode, depth);
    for (const child of currentNode.children) {
      traverseRecursive(child, depth + 1);
    }
  }

  traverseRecursive(node, 0);
}

/**
 * 辅助函数：查找节点
 * @param root - 根节点
 * @param nodeId - 节点 ID
 * @returns 找到的节点或 null
 */
export function findNodeInTree(
  root: RenderTreeNode,
  nodeId: string
): RenderTreeNode | null {
  if (root.id === nodeId) {
    return root;
  }

  for (const child of root.children) {
    const found = findNodeInTree(child, nodeId);
    if (found) {
      return found;
    }
  }

  return null;
}

/**
 * 辅助函数：获取树的深度
 * @param root - 根节点
 * @returns 树的深度
 */
export function getTreeDepth(root: RenderTreeNode): number {
  if (root.children.length === 0) {
    return 1;
  }

  const childDepths = root.children.map((child) => getTreeDepth(child));
  return 1 + Math.max(...childDepths);
}

/**
 * 辅助函数：获取树中节点总数
 * @param root - 根节点
 * @returns 节点总数
 */
export function getNodeCount(root: RenderTreeNode): number {
  let count = 1;
  for (const child of root.children) {
    count += getNodeCount(child);
  }
  return count;
}
