# AI Agent 提示词优化

## 问题描述

之前的系统提示词过于简单，导致 AI 生成的协议经常出现以下问题：

1. ❌ 只生成 `beginRendering` 消息，没有定义任何组件
2. ❌ `beginRendering.root` 指向不存在的组件 ID
3. ❌ 组件引用关系混乱
4. ❌ 消息顺序错误

### 典型错误示例

```json
// ❌ 错误：只有 beginRendering，没有组件定义
{"beginRendering":{"surfaceId":"main","root":"loginColumn"}}
```

控制台错误：
```
Root node with id loginColumn not found. Available node IDs: none
```

## 解决方案

增强系统提示词，添加：
1. ✅ 明确的消息顺序规则
2. ✅ 组件引用约束说明
3. ✅ 完整的登录页面示例
4. ✅ 组件使用指南

## 优化内容

### 1. 明确消息顺序（CRITICAL）

```
### 1. Message Order (CRITICAL)
You MUST follow this order:
1. First: Send "surfaceUpdate" message(s) to define ALL components
2. Second: Send "dataModelUpdate" message (if needed for input fields)
3. Third: Send "beginRendering" message with root pointing to an EXISTING component ID
```

### 2. 组件引用约束（CRITICAL）

```
### 2. Component References (CRITICAL)
- The "root" field in "beginRendering" MUST match a component ID defined in "surfaceUpdate"
- All child component IDs referenced MUST be defined in the components array
- Component IDs must be unique and consistent
```

### 3. 完整示例

提供了一个完整的登录页面示例，展示正确的协议格式：

```json
{"surfaceUpdate":{"surfaceId":"main","components":[
  {"id":"root","component":{"Column":{"children":{"explicitList":["login-card"]}}}},
  {"id":"login-card","component":{"Card":{"child":"login-column"}}},
  {"id":"login-column","component":{"Column":{"children":{"explicitList":["title","username-field","password-field","login-button"]}}}},
  {"id":"title","component":{"Text":{"text":{"literalString":"欢迎登录"},"usageHint":"h2"}}},
  {"id":"username-field","component":{"TextField":{"label":{"literalString":"用户名"},"text":{"path":"/username"}}}},
  {"id":"password-field","component":{"TextField":{"label":{"literalString":"密码"},"text":{"path":"/password"},"textFieldType":"obscured"}}},
  {"id":"login-button","component":{"Button":{"child":"login-btn-text","action":{"name":"login"}}}},
  {"id":"login-btn-text","component":{"Text":{"text":{"literalString":"登录"}}}}
]}}
{"dataModelUpdate":{"surfaceId":"main","contents":[{"key":"username","valueString":""},{"key":"password","valueString":""}]}}
{"beginRendering":{"surfaceId":"main","root":"root"}}
```

### 4. 组件使用指南

```
## Component Types:
- Text: Display text (use "text" property with literalString or path)
- Button: Clickable button (requires "child" and "action")
- Row: Horizontal layout (use "children.explicitList" with component IDs)
- Column: Vertical layout (use "children.explicitList" with component IDs)
- Card: Card container (use "child" with component ID)
- TextField: Input field (use "label" and "text" properties)
```

## 效果对比

### 优化前 ❌

**AI 生成：**
```json
{"beginRendering":{"surfaceId":"main","root":"loginColumn"}}
```

**结果：**
- ❌ 没有组件定义
- ❌ 根节点不存在
- ❌ UI 无法渲染

### 优化后 ✅

**AI 生成：**
```json
{"surfaceUpdate":{"surfaceId":"main","components":[
  {"id":"root","component":{"Column":{...}}},
  {"id":"login-card","component":{"Card":{...}}},
  ...
]}}
{"dataModelUpdate":{"surfaceId":"main","contents":[...]}}
{"beginRendering":{"surfaceId":"main","root":"root"}}
```

**结果：**
- ✅ 完整的组件定义
- ✅ 正确的引用关系
- ✅ UI 正常渲染

## 修改文件

`server/a2ui-playground-server/src/agent/A2UIAgent.ts`

### 关键改动

1. **添加 IMPORTANT RULES 部分**
   - 强调消息顺序
   - 强调组件引用约束

2. **提供完整示例**
   - 包含所有必要的消息类型
   - 展示正确的组件层次结构
   - 展示数据绑定方式

3. **组件使用指南**
   - 简要说明每个组件的用法
   - 提供关键属性说明

## 测试验证

### 测试步骤

1. 重启服务器
2. 在 Playground 中输入："创建一个登录页，包含用户名和密码的输入框"
3. 查看控制台输出的协议
4. 验证 UI 是否正常渲染

### 预期控制台输出

```
[A2UIAgent] Generated protocol:
{"surfaceUpdate":{"surfaceId":"main","components":[...]}}
{"dataModelUpdate":{"surfaceId":"main","contents":[...]}}
{"beginRendering":{"surfaceId":"main","root":"root"}}
```

### 验证检查点

- [ ] AI 生成了 `surfaceUpdate` 消息
- [ ] `surfaceUpdate` 中包含所有组件定义
- [ ] `beginRendering.root` 指向已定义的组件 ID
- [ ] 所有子节点引用都存在
- [ ] UI 正常渲染

## 技术细节

### 为什么需要明确的提示词？

LLM（大型语言模型）本身不知道 A2UI 协议的具体规则。它需要：

1. **明确的顺序指导**：先定义组件，再开始渲染
2. **完整性约束**：所有引用的 ID 必须存在
3. **具体示例**：提供正确的模板供参考
4. **关键提醒**：在提示词末尾再次强调重点

### 提示词设计原则

1. **结构化**：使用标题、列表等清晰的结构
2. **重点突出**：使用大写、加粗强调关键规则
3. **示例驱动**：提供完整的、可运行的示例
4. **重复强调**：在开头和结尾都强调最重要的规则

## 未来优化

1. **动态示例**：根据用户请求提供针对性的示例
2. **协议验证**：在服务器端验证生成的协议
3. **错误修复**：自动修复常见的协议错误
4. **模板系统**：提供预定义的页面模板

## 相关资源

- [A2UI 协议规范](../../specification/v0_8/docs/a2ui_protocol.md)
- [登录页面示例](../../packages/a2ui-core/LOGIN_PAGE_EXAMPLE.md)
- [错误修复总结](../../packages/a2ui-core/ERROR_FIX_SUMMARY.md)
