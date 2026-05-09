# A2UI Core - VNode 和 TreeBuilder 使用指南

## 概述

`vnode` 和 `treebuilder` 是 a2ui-core 的两个核心模块，负责将 A2UI 协议转换为可渲染的树结构。

- **vnode 模块**: 管理虚拟节点映射，将 A2UI 组件转换为内部表示
- **treebuilder 模块**: 构建渲染树，建立父子关系，提供树遍历工具

## 快速开始

### 1. 基本使用

```typescript
import { 
  parseA2UIJSONL,
  createVNodeManager,
  createTreeBuilder,
  traverseTree
} from 'a2ui-core';

// A2UI JSONL 消息流
const jsonlString = `
{"surfaceUpdate": {"surfaceId": "main", "components": [
  {"id": "root", "component": {"Column": {"children": {"explicitList": ["text1"]}}}},
  {"id": "text1", "component": {"Text": {"text": {"literalString": "Hello"}}}}
]}}
{"beginRendering": {"surfaceId": "main", "root": "root"}}
`;

// 1. 解析消息
const messages = parseA2UIJSONL(jsonlString);
const surfaceUpdate = messages[0];
const beginRendering = messages[1];

// 2. 创建管理器
const vnodeManager = createVNodeManager();
const treeBuilder = createTreeBuilder();

// 3. 构建 VNodes
treeBuilder.buildFromSurfaceUpdate(surfaceUpdate, vnodeManager);

// 4. 构建渲染树
const treeResult = treeBuilder.buildTree(vnodeManager, beginRendering);

if (treeResult.success) {
  console.log('渲染树构建成功!');
  console.log('根节点:', treeResult.root);
}
```

### 2. VNode 模块详解

#### 创建 VNode

```typescript
import { componentToVNode, createVNodeMap } from 'a2ui-core';

const component = {
  id: 'my-button',
  component: {
    Button: {
      child: 'button-text',
      action: {
        name: 'click',
        context: [{ key: 'action', valueString: 'submit' }]
      }
    }
  }
};

// 转换单个组件
const vnode = componentToVNode(component, 'surface-1');
console.log(vnode.nodeType); // 'native'
console.log(vnode.eventHandlers); // { click: '...' }

// 批量转换
const vnodeMap = createVNodeMap([component], 'surface-1');
```

#### VNodeManager API

```typescript
const manager = createVNodeManager();

// 添加节点
manager.addNode(vnode);

// 获取节点
const node = manager.getNode('my-button');

// 更新节点
manager.updateNode('my-button', { parentId: 'parent-id' });

// 获取子节点
const children = manager.getChildren('parent-id');

// 获取父节点
const parent = manager.getParent('child-id');

// 按 Surface 获取节点
const surfaceNodes = manager.getNodesBySurface('surface-1');

// 移除节点
manager.removeNode('my-button');

// 清空所有节点
manager.clear();
```

### 3. TreeBuilder 模块详解

#### 构建渲染树

```typescript
import { createTreeBuilder } from 'a2ui-core';

const treeBuilder = createTreeBuilder();

// 从 SurfaceUpdate 构建 VNodes
treeBuilder.buildFromSurfaceUpdate(surfaceUpdateMessage, vnodeManager);

// 构建完整的渲染树
const result = treeBuilder.buildTree(vnodeManager, beginRenderingMessage);

if (result.success) {
  const rootNode = result.root;
  const nodeMap = result.nodeMap;
} else {
  console.error('构建失败:', result.errors);
}
```

#### 树遍历工具

```typescript
import { traverseTree, findNodeInTree, getTreeDepth, getNodeCount } from 'a2ui-core';

// 遍历树
traverseTree(rootNode, (node, depth) => {
  console.log(`深度 ${depth}: ${node.id} (${node.componentName})`);
});

// 查找节点
const targetNode = findNodeInTree(rootNode, 'target-id');

// 获取树深度
const depth = getTreeDepth(rootNode);

// 获取节点总数
const count = getNodeCount(rootNode);
```

### 4. 错误处理

```typescript
const result = treeBuilder.buildTree(vnodeManager, beginRenderingMessage);

if (!result.success) {
  for (const error of result.errors) {
    switch (error.type) {
      case 'MISSING_NODE':
        console.error(`节点不存在：${error.nodeId}`);
        break;
      case 'CIRCULAR_REFERENCE':
        console.error(`循环引用：${error.nodeId}`);
        break;
      case 'INVALID_ROOT':
        console.error(`根节点无效：${error.nodeId}`);
        break;
      case 'ORPHAN_NODE':
        console.error(`孤立节点：${error.nodeId}`);
        break;
    }
  }
}
```

### 5. 完整示例 - 多轮对话更新

```typescript
import { 
  parseA2UIJSONL,
  createVNodeManager,
  createTreeBuilder,
  VNodeType
} from 'a2ui-core';

class A2UIRenderer {
  private vnodeManager = createVNodeManager();
  private treeBuilder = createTreeBuilder();
  private currentSurface: string | null = null;

  // 处理新的 UI 更新
  processUpdate(jsonlString: string) {
    const messages = parseA2UIJSONL(jsonlString);
    
    for (const message of messages) {
      if (message.type === 'surfaceUpdate') {
        this.currentSurface = message.surfaceId;
        this.treeBuilder.buildFromSurfaceUpdate(message, this.vnodeManager);
      } else if (message.type === 'beginRendering') {
        const result = this.treeBuilder.buildTree(this.vnodeManager, message);
        
        if (result.success) {
          this.renderTree(result.root!);
        } else {
          this.handleErrors(result.errors);
        }
      }
    }
  }

  private renderTree(rootNode: any) {
    traverseTree(rootNode, (node, depth) => {
      const indent = '  '.repeat(depth);
      console.log(`${indent}${node.componentName}#${node.id}`);
      
      // 根据节点类型进行不同处理
      if (node.nodeType === VNodeType.TEXT) {
        console.log(`${indent}  文本：${node.props.text?.literalString}`);
      } else if (node.nodeType === VNodeType.CONTAINER) {
        console.log(`${indent}  容器，子节点数：${node.children.length}`);
      }
    });
  }

  private handleErrors(errors: any[]) {
    console.error('渲染错误:');
    errors.forEach(err => {
      console.error(`  - [${err.type}] ${err.message}`);
    });
  }

  // 获取指定节点
  getNode(nodeId: string) {
    return this.vnodeManager.getNode(nodeId);
  }

  // 清空当前 Surface
  clearSurface() {
    if (this.currentSurface) {
      const nodes = this.vnodeManager.getNodesBySurface(this.currentSurface);
      for (const node of nodes) {
        this.vnodeManager.removeNode(node.id);
      }
    }
  }
}

// 使用示例
const renderer = new A2UIRenderer();

// 第一轮对话 - 创建基础布局
renderer.processUpdate(`
{"surfaceUpdate": {"surfaceId": "main", "components": [
  {"id": "root", "component": {"Column": {"children": {"explicitList": ["title", "content"]}}}},
  {"id": "title", "component": {"Text": {"text": {"literalString": "Welcome"}, "usageHint": "heading"}}},
  {"id": "content", "component": {"Text": {"text": {"literalString": "Loading..."}}}}
]}}
{"beginRendering": {"surfaceId": "main", "root": "root"}}
`);

// 第二轮对话 - 更新内容
renderer.processUpdate(`
{"surfaceUpdate": {"surfaceId": "main", "components": [
  {"id": "content", "component": {"Text": {"text": {"literalString": "Content loaded!"}}}}
]}}
{"beginRendering": {"surfaceId": "main", "root": "root"}}
`);
```

## API 参考

### VNode 接口

```typescript
interface VNode {
  id: string;                    // 节点唯一标识
  nodeType: VNodeType;           // 节点类型 (container/text/native/custom)
  componentName: string;         // 组件类型名称
  props: Record<string, any>;    // 组件属性
  children: string[];            // 子节点 ID 列表
  parentId: string | null;       // 父节点 ID
  surfaceId: string;             // 所属 Surface ID
  protocol: string;              // 原始协议数据
  weight?: number;               // 权重
  dataPath?: string;             // 数据绑定路径
  eventHandlers: Record<string, string>; // 事件处理器
  styles?: Record<string, any>;  // 样式信息
}
```

### RenderTreeNode 接口

```typescript
interface RenderTreeNode {
  id: string;
  componentName: string;
  props: Record<string, any>;
  children: RenderTreeNode[];    // 完整的子节点树
  parentId: string | null;
  nodeType: string;
  surfaceId: string;
  protocol: string;
  weight?: number;
  styles?: Record<string, any>;
  eventHandlers: Record<string, string>;
  dataPath?: string;
}
```

## 最佳实践

1. **总是检查构建结果**: 使用 `treeResult.success` 和 `treeResult.errors` 来处理错误
2. **重用管理器**: 在同一个 Surface 的生命周期内重用 VNodeManager
3. **及时清理**: 使用 `clear()` 或 `removeNode()` 清理不需要的节点
4. **错误处理**: 实现完善的错误处理逻辑，特别是处理 MISSING_NODE 和 CIRCULAR_REFERENCE
5. **性能优化**: 对于大型树，使用遍历工具时注意深度限制

## 常见问题

**Q: 如何处理动态更新的组件？**  
A: 使用 `updateNode()` 方法更新现有节点，然后重新构建树。

**Q: 多个 Surface 如何管理？**  
A: 每个 Surface 有独立的 surfaceId，使用 `getNodesBySurface()` 可以获取指定 Surface 的节点。

**Q: 如何检测循环引用？**  
A: treebuilder 会自动检测并在 `buildTree` 结果中报告 CIRCULAR_REFERENCE 错误。
