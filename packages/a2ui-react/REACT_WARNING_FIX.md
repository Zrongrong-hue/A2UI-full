# React DOM 警告修复

## 问题描述

在浏览器控制台中出现以下警告：

```
Warning: React does not recognize the `isPassword` prop on a DOM element.
```

## 原因分析

A2UI 协议中，TextField 组件会传递一些内部属性（如 `isPassword`、`usageHint`、`textFieldType` 等）给 React 组件。这些属性在 A2UI 组件内部使用时是有效的，但当组件最终渲染为 DOM 元素时，这些自定义属性会被传递给 DOM，导致 React 发出警告。

### 问题链路

```
A2UI 协议
  ↓
TextField { isPassword: true, usageHint: "input" }
  ↓
Text 组件接收所有 props
  ↓
React.createElement(span, { isPassword: true, usageHint: "input", ... })
  ↓
⚠️ React 警告：不识别 isPassword 属性
```

## 解决方案

在渲染器中过滤掉 A2UI 特有的内部属性，防止它们传递给 DOM 元素。

### 修改文件

`packages/a2ui-react/src/renderer/Renderer.tsx`

### 实现代码

```typescript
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
```

## 过滤的属性列表

| 属性 | 用途 | 为什么过滤 |
|------|------|-----------|
| `isPassword` | 标记密码输入框 | A2UI 内部使用，不需要传递给 DOM |
| `usageHint` | 提示文本使用场景 | Text 组件内部使用，已转换为对应的 HTML 标签 |
| `textFieldType` | 输入框类型 | TextField 内部使用 |
| `explicitList` | 子节点 ID 列表 | 已在渲染器中单独处理 |
| `child` | 单个子节点引用 | 已在渲染器中单独处理 |

## 效果对比

### 修复前 ❌
```javascript
// 传递给 DOM 的 props
{
  isPassword: true,
  usageHint: "input",
  text: "密码",
  style: {...}
}

// React 警告
Warning: React does not recognize the `isPassword` prop on a DOM element.
```

### 修复后 ✅
```javascript
// 传递给 DOM 的 props
{
  text: "密码",
  style: {...}
}

// 无警告，干净输出
```

## 注意事项

### 1. 组件内部属性
如果组件确实需要某个属性，但该属性不应该传递给 DOM，可以在组件内部处理：

```typescript
export const Text: React.FC<TextProps> = ({
  text,
  usageHint,  // 在组件内部使用
  styles,
  children,
  ...props     // 其他 props 传递给 DOM
}) => {
  // 使用 usageHint 确定标签
  const TagName = getTagName(usageHint);
  
  // props 中不再包含 usageHint
  return React.createElement(TagName, { style: baseStyles, ...props }, content);
};
```

### 2. 扩展过滤列表
如果未来添加了新的 A2UI 内部属性，记得更新 `A2UI_INTERNAL_PROPS` 集合：

```typescript
const A2UI_INTERNAL_PROPS = new Set([
  // ... 现有属性
  'newInternalProp',  // 新增的内部属性
]);
```

### 3. 调试模式
在调试模式下，可以查看过滤前后的 props 对比：

```javascript
[A2UI Renderer] Original node.props for passwordField: {
  "usageHint": "input",
  "isPassword": true,
  "text": "密码"
}

[A2UI Renderer] Filtered props for passwordField: {
  "text": "密码"
}
```

## 相关资源

- [React 官方文档 - DOM 属性](https://react.dev/reference/react-dom/components/common)
- [A2UI 协议规范](../../specification/v0_8/docs/a2ui_protocol.md)
- [渲染器实现](src/renderer/Renderer.tsx)

## 测试验证

### 步骤
1. 启动开发服务器
2. 创建一个包含 TextField 的登录页面
3. 打开浏览器开发者工具
4. 查看控制台是否有警告

### 预期结果
- ✅ 页面正常渲染
- ✅ 无 React 警告
- ✅ 输入框功能正常

## 未来优化

1. **类型安全**：使用 TypeScript 接口明确区分内部属性和 DOM 属性
2. **白名单机制**：只允许已知的安全属性传递给 DOM
3. **属性转换**：将 A2UI 属性转换为标准的 HTML 属性（如 `aria-*`）
