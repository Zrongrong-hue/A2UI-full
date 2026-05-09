# A2UI React 使用指南

## 概述

`a2ui-react` 是一个基于 React 的 A2UI 协议渲染引擎，它将 A2UI 协议描述的 UI 结构转换为可交互的 React 组件。

## 快速开始

### 1. 基本使用

```tsx
import React from 'react';
import { A2UIRenderer } from 'a2ui-react';
import { parseA2UIJSONL, createVNodeManager, createTreeBuilder } from 'a2ui-core';

// A2UI JSONL 消息
const jsonlString = `
{"surfaceUpdate": {"surfaceId": "main", "components": [
  {"id": "root", "component": {"Column": {"children": {"explicitList": ["title", "btn"]}}}},
  {"id": "title", "component": {"Text": {"text": {"literalString": "Hello A2UI!"}, "usageHint": "heading"}}},
  {"id": "btn", "component": {"Button": {"child": "btn-text", "action": {"name": "click"}}}},
  {"id": "btn-text", "component": {"Text": {"text": {"literalString": "Click Me"}}}}
]}}
{"beginRendering": {"surfaceId": "main", "root": "root"}}
`;

// 解析并构建渲染树
const messages = parseA2UIJSONL(jsonlString);
const vnodeManager = createVNodeManager();
const treeBuilder = createTreeBuilder();

treeBuilder.buildFromSurfaceUpdate(messages[0], vnodeManager);
const treeResult = treeBuilder.buildTree(vnodeManager, messages[1]);

if (treeResult.success && treeResult.root) {
  // 渲染 UI
  return (
    <A2UIRenderer
      root={treeResult.root}
      nodeMap={treeResult.nodeMap}
      onAction={(actionName, context) => {
        console.log('Action:', actionName, context);
      }}
    />
  );
}
```

### 2. 使用 Provider 包装

```tsx
import { A2UIProvider, A2UIRenderer, useAction } from 'a2ui-react';

function MyApp() {
  const handleAction = useCallback((actionName, context) => {
    console.log('Global action handler:', actionName, context);
  }, []);

  return (
    <A2UIProvider onAction={handleAction}>
      <A2UIRenderer root={rootNode} nodeMap={nodeMap} />
    </A2UIProvider>
  );
}

// 在子组件中使用动作处理器
function ChildComponent() {
  const triggerAction = useAction();
  
  return (
    <button onClick={() => triggerAction('submit', [{ key: 'data', valueString: 'test' }])}>
      Submit
    </button>
  );
}
```

### 3. 自定义组件注册

```tsx
import { A2UIRenderer, createComponentRegistry } from 'a2ui-react';

// 创建自定义组件
const CustomCard = ({ children, title }) => (
  <div style={{ border: '1px solid #ccc', padding: '16px', borderRadius: '8px' }}>
    <h3>{title}</h3>
    {children}
  </div>
);

// 创建注册表并注册自定义组件
const registry = createComponentRegistry();
registry.register('Card', CustomCard);
registry.register('CustomText', Text);

// 使用自定义注册表
<A2UIRenderer
  root={rootNode}
  nodeMap={nodeMap}
  registry={registry}
/>
```

## API 参考

### A2UIRenderer

主渲染组件，负责将 A2UI 渲染树转换为 React 组件。

**属性:**
- `root?: RenderTreeNode` - 渲染树根节点
- `nodeMap?: Map<string, RenderTreeNode>` - 节点映射
- `registry?: ComponentRegistry` - 自定义组件注册表
- `onAction?: (actionName, context) => void` - 动作处理器
- `surfaceId?: string` - Surface ID
- `debug?: boolean` - 调试模式
- `loadingFallback?: React.ReactNode` - 加载中占位
- `errorFallback?: React.ReactNode` - 错误占位
- `style?: React.CSSProperties` - 容器样式

**示例:**
```tsx
<A2UIRenderer
  root={root}
  nodeMap={nodeMap}
  onAction={(action, context) => handleAction(action, context)}
  debug={true}
  loadingFallback={<Spinner />}
  errorFallback={<ErrorMessage />}
/>
```

### A2UIProvider

提供 A2UI 上下文的 Provider 组件。

**属性:**
- `registry?: ComponentRegistry` - 组件注册表
- `surfaceId?: string` - Surface ID
- `onAction?: (actionName, context) => void` - 动作处理器
- `nodeMap?: Map<string, RenderTreeNode>` - 节点映射

**示例:**
```tsx
<A2UIProvider
  registry={customRegistry}
  onAction={handleGlobalAction}
>
  <App />
</A2UIProvider>
```

### Hooks

#### useA2UI

获取完整的 A2UI 上下文。

```tsx
const { registry, surfaceId, onAction, nodeMap } = useA2UI();
```

#### useRegistry

获取组件注册表。

```tsx
const registry = useRegistry();
const Component = registry.getComponent('CustomComponent');
```

#### useAction

获取动作处理器函数。

```tsx
const triggerAction = useAction();
triggerAction('submit', [{ key: 'value', valueString: 'test' }]);
```

#### useSurfaceId

获取当前 Surface ID。

```tsx
const surfaceId = useSurfaceId();
```

### 基础组件

#### Text

文本组件。

```tsx
<Text text="Hello" usageHint="heading" />
<Text usageHint="subtitle">Subtitle</Text>
```

#### Button

按钮组件。

```tsx
<Button action={{ name: 'click', context: [] }}>
  <Text text="Click Me" />
</Button>
```

#### Row

水平容器组件。

```tsx
<Row align="center" justify="between" gap="16px">
  <Text text="Left" />
  <Text text="Right" />
</Row>
```

#### Column

垂直容器组件。

```tsx
<Column align="center" gap="8px">
  <Text text="Top" />
  <Text text="Bottom" />
</Column>
```

### ComponentRegistry

组件注册表管理类。

**方法:**
- `getComponent(name: string)` - 获取组件
- `register(name: string, component: Component)` - 注册组件
- `registerAll(components: ComponentMap)` - 批量注册
- `unregister(name: string)` - 取消注册
- `isRegistered(name: string)` - 检查是否已注册
- `getRegisteredComponents()` - 获取所有已注册组件名称

**示例:**
```tsx
const registry = createComponentRegistry();

// 注册单个组件
registry.register('MyCard', CardComponent);

// 批量注册
registry.registerAll({
  CustomText: Text,
  CustomButton: Button,
});

// 检查
if (registry.isRegistered('MyCard')) {
  const Component = registry.getComponent('MyCard');
}
```

## 高级用法

### 1. 动态更新 UI

```tsx
function DynamicUI() {
  const [root, setRoot] = useState(null);
  const [nodeMap, setNodeMap] = useState(new Map());

  useEffect(() => {
    // 模拟接收新的 A2UI 消息
    const updateUI = async () => {
      const response = await fetch('/api/ui-update');
      const jsonl = await response.text();
      
      const messages = parseA2UIJSONL(jsonl);
      const vnodeManager = createVNodeManager();
      const treeBuilder = createTreeBuilder();
      
      treeBuilder.buildFromSurfaceUpdate(messages[0], vnodeManager);
      const result = treeBuilder.buildTree(vnodeManager, messages[1]);
      
      if (result.success) {
        setRoot(result.root);
        setNodeMap(result.nodeMap);
      }
    };

    updateUI();
  }, []);

  return <A2UIRenderer root={root} nodeMap={nodeMap} />;
}
```

### 2. 事件处理和状态管理

```tsx
function InteractiveUI() {
  const [count, setCount] = useState(0);

  const handleAction = useCallback((actionName, context) => {
    switch (actionName) {
      case 'increment':
        setCount(prev => prev + 1);
        break;
      case 'decrement':
        setCount(prev => prev - 1);
        break;
      case 'reset':
        setCount(0);
        break;
    }
  }, []);

  return (
    <A2UIRenderer
      root={root}
      nodeMap={nodeMap}
      onAction={handleAction}
    />
  );
}
```

### 3. 调试模式

```tsx
<A2UIRenderer
  root={root}
  nodeMap={nodeMap}
  debug={true}
  onAction={(action, context) => {
    console.log('[Debug] Action triggered:', { action, context });
  }}
/>
```

## 最佳实践

1. **复用 Provider**: 在应用顶层使用 A2UIProvider，避免重复创建
2. **错误处理**: 始终提供 errorFallback 以处理渲染错误
3. **性能优化**: 使用 useMemo 缓存 registry 和其他重对象
4. **类型安全**: 使用 TypeScript 获得完整的类型提示
5. **组件命名**: 使用有意义的组件名称便于调试

## 常见问题

**Q: 如何处理未知的组件类型？**  
A: 渲染器会自动渲染一个红色的错误边框组件，并在控制台警告。你可以注册自定义组件或使用默认组件映射。

**Q: 如何实现跨组件通信？**  
A: 使用 onAction 处理器和全局事件系统。所有动作都会触发 `a2ui-action` 事件。

**Q: 支持热更新吗？**  
A: 支持。只需更新 root 和 nodeMap props，渲染器会自动重新渲染。

**Q: 如何调试渲染问题？**  
A: 启用 debug 模式，查看控制台的详细日志。

## 示例项目

查看 `web/a2ui-playground` 项目获取完整的使用示例。
