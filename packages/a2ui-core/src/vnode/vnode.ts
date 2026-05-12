/**
 * A2UI 虚拟节点 (VNode) 模块
 * 负责表示和管理 UI 组件的虚拟 DOM 树
 */

import type { SurfaceUpdateMessage, BeginRenderingMessage } from '../parser';

/**
 * VNode 节点类型枚举
 */
export enum VNodeType {
  /** 容器类型：Column, Row, List 等 */
  CONTAINER = 'container',
  /** 文本类型：Text, Label 等 */
  TEXT = 'text',
  /** 原生组件类型：Button, Input 等 */
  NATIVE = 'native',
}

/**
 * VNode 接口定义
 */
export interface VNode {
  /** 节点唯一标识 */
  id: string;
  /** 节点类型 */
  nodeType: VNodeType;
  /** 组件名称 */
  componentName: string;
  /** 组件属性 */
  props: Record<string, any>;
  /** 子节点 ID 列表 */
  children: string[];
  /** 父节点 ID */
  parentId: string | null;
  /** 所属 Surface ID */
  surfaceId: string;
  /** 协议原始数据 */
  protocol: string;
  /** 权重 */
  weight?: number;
  /** 样式 */
  styles?: Record<string, any>;
  /** 事件处理器映射 */
  eventHandlers: Record<string, string>;
  /** 数据绑定路径 */
  dataPath?: string;
}

/**
 * VNode 管理器接口
 */
export interface VNodeManager {
  /** 添加节点 */
  addNode: (node: VNode) => void;
  /** 获取节点 */
  getNode: (id: string) => VNode | undefined;
  /** 更新节点 */
  updateNode: (id: string, updates: Partial<VNode>) => void;
  /** 移除节点 */
  removeNode: (id: string) => void;
  /** 获取所有节点 */
  getAllNodes: () => Map<string, VNode>;
  /** 获取子节点 */
  getChildren: (parentId: string) => VNode[];
  /** 获取父节点 */
  getParent: (childId: string) => VNode | undefined;
  /** 按 Surface 获取节点 */
  getNodesBySurface: (surfaceId: string) => VNode[];
  /** 清空所有节点 */
  clear: () => void;
}

/**
 * 根据组件数据判断节点类型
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
 */
function extractChildIds(props: Record<string, any>): string[] {
  const children: string[] = [];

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
 * 将 Component 转换为 VNode
 */
export function componentToVNode(
  component: { id: string; component: Record<string, any>; weight?: number },
  surfaceId: string
): VNode {
  const componentName = Object.keys(component.component)[0];
  const props = Object.values(component.component)[0];

  return {
    id: component.id,
    nodeType: determineNodeType(component.component),
    componentName,
    props,
    children: extractChildIds(props),
    parentId: null,
    surfaceId,
    protocol: JSON.stringify(component),
    weight: component.weight,
    eventHandlers: extractEventHandlersFromProps(props),
    styles: props.styles,
    dataPath: props.path,
  };
}

/**
 * 将 VNode 转换为 Component
 */
export function vnodeToComponent(vnode: VNode): {
  id: string;
  component: Record<string, any>;
  weight?: number;
} {
  return {
    id: vnode.id,
    component: {
      [vnode.componentName]: vnode.props,
    },
    weight: vnode.weight,
  };
}

/**
 * 从组件数组创建 VNode 映射
 */
export function createVNodeMap(
  components: Array<{ id: string; component: Record<string, any>; weight?: number }>,
  surfaceId: string
): Map<string, VNode> {
  const vnodeMap = new Map<string, VNode>();

  for (const component of components) {
    const vnode = componentToVNode(component, surfaceId);
    vnodeMap.set(vnode.id, vnode);
  }

  return vnodeMap;
}

/**
 * 创建 VNode 管理器
 */
export function createVNodeManager(): VNodeManager {
  const nodeMap = new Map<string, VNode>();

  return {
    addNode: (node: VNode) => {
      nodeMap.set(node.id, node);
    },

    getNode: (id: string) => {
      return nodeMap.get(id);
    },

    updateNode: (id: string, updates: Partial<VNode>) => {
      const node = nodeMap.get(id);
      if (node) {
        nodeMap.set(id, { ...node, ...updates });
      }
    },

    removeNode: (id: string) => {
      nodeMap.delete(id);
    },

    getAllNodes: () => {
      return new Map(nodeMap);
    },

    getChildren: (parentId: string) => {
      const children: VNode[] = [];
      for (const node of nodeMap.values()) {
        if (node.parentId === parentId) {
          children.push(node);
        }
      }
      return children;
    },

    getParent: (childId: string) => {
      const node = nodeMap.get(childId);
      if (node && node.parentId) {
        return nodeMap.get(node.parentId);
      }
      return undefined;
    },

    getNodesBySurface: (surfaceId: string) => {
      const nodes: VNode[] = [];
      for (const node of nodeMap.values()) {
        if (node.surfaceId === surfaceId) {
          nodes.push(node);
        }
      }
      return nodes;
    },

    clear: () => {
      nodeMap.clear();
    },
  };
}

/**
 * VNode 构建器接口
 */
export interface VNodeBuilder {
  buildFromSurfaceUpdate: (
    message: SurfaceUpdateMessage,
    manager: VNodeManager
  ) => void;
}

/**
 * 创建 VNode 构建器
 */
export function createVNodeBuilder(): VNodeBuilder {
  return {
    buildFromSurfaceUpdate: (message, manager) => {
      const { surfaceId, components } = message;

      for (const component of components) {
        const vnode = componentToVNode(component, surfaceId);
        manager.addNode(vnode);
      }
    },
  };
}
