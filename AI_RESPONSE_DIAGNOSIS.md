# AI 响应诊断指南

## 问题现状

AI 生成的协议仍然只有 `beginRendering` 消息，缺少 `surfaceUpdate` 组件定义。

错误信息：
```
Root node with id loginColumn not found. Available node IDs: none
```

## 诊断步骤

### 1. 查看服务器日志

重启服务器后，再次测试生成登录页面，然后在服务器日志中搜索：

```
[API] AI raw response:
```

这将显示 AI 生成的原始响应内容（前 500 个字符）。

### 2. 查看解析结果

在服务器日志中搜索：

```
[API] Parse result:
```

这将显示协议解析的结果，包括：
- `success`: 是否解析成功
- `messageCount`: 解析出的消息数量
- `errors`: 错误列表
- `warnings`: 警告列表

### 3. 查看前端协议内容

在浏览器控制台中搜索 `Protocol content`，查看前端接收到的完整协议。

## 可能的问题及解决方案

### 问题 1: AI 生成 markdown 代码块

**症状：**
```
[API] AI raw response: ```json
{"surfaceUpdate":{...}}
```
```

**解决方案：**
ProtocolGenerator 的 `cleanResponse` 方法应该已经处理了 markdown 代码块。如果仍然有问题，检查清理逻辑。

### 问题 2: AI 生成的是单个 JSON 对象

**症状：**
```
[API] AI raw response: {
  "surfaceUpdate":{...},
  "beginRendering":{...}
}
```

**解决方案：**
这是格式错误。AI 应该生成 JSONL 格式（每行一个 JSON 对象）。检查系统提示词是否足够明确。

### 问题 3: AI 只生成 beginRendering

**症状：**
```
[API] AI raw response: {"beginRendering":{"surfaceId":"main","root":"loginColumn"}}
```

**原因：**
- AI 没有理解需要先生成组件定义
- 系统提示词不够明确
- AI 模型理解能力有限

**解决方案：**
1. 增强系统提示词，更强调消息顺序
2. 提供更详细的示例
3. 考虑使用更强的 AI 模型

### 问题 4: 解析失败

**症状：**
```
[API] Parse result: {
  success: false,
  messageCount: 0,
  errors: ["..."]
}
```

**原因：**
- JSON 格式不正确
- 包含非法字符
- 引号使用错误

**解决方案：**
1. 查看 `errors` 字段了解具体错误
2. 检查 ProtocolGenerator 的清理和修复逻辑
3. 增强 AI 提示词，强调 JSON 格式

## 调试技巧

### 技巧 1: 查看完整 AI 响应

如果响应被截断（只显示前 500 字符），可以临时修改日志：

```typescript
console.log('[API] AI raw response:', fullResponse);  // 显示完整响应
```

### 技巧 2: 手动测试解析

在服务器代码中临时添加测试：

```typescript
const testResponse = `{"surfaceUpdate":{...}}
{"beginRendering":{...}}`;

const result = protocolGenerator.generate(testResponse);
console.log('Test parse result:', result);
```

### 技巧 3: 检查协议序列化

在发送前查看序列化的协议：

```typescript
const serialized = protocolGenerator.serialize(result.messages);
console.log('Serialized protocol:', serialized);
```

## 预期正常输出

### AI 原始响应应该类似：

```
{"surfaceUpdate":{"surfaceId":"main","components":[...]}}
{"dataModelUpdate":{"surfaceId":"main","contents":[...]}}
{"beginRendering":{"surfaceId":"main","root":"root"}}
```

### 解析结果应该显示：

```
[API] Parse result: {
  success: true,
  messageCount: 3,
  errors: [],
  warnings: []
}
```

### 前端协议内容应该显示：

```
Protocol content:
{"surfaceUpdate":{"surfaceId":"main","components":[...]}}
{"dataModelUpdate":{"surfaceId":"main","contents":[...]}}
{"beginRendering":{"surfaceId":"main","root":"root"}}
```

## 下一步行动

1. **刷新浏览器** - 按 `F5` 或 `Ctrl+R`
2. **测试生成** - 输入"创建一个登录页，包含用户名和密码的输入框"
3. **点击 Stream** - 使用流式模式
4. **查看日志** - 检查服务器和浏览器控制台日志
5. **诊断问题** - 根据上述指南诊断具体问题

## 相关文档

- [JSONL 格式修复](./JSONL_FORMAT_FIX.md)
- [AI 提示词优化](./server/a2ui-playground-server/AGENT_PROMPT_OPTIMIZATION.md)
- [SSE 协议传输修复](./SSE_PROTOCOL_FIX.md)
- [完整修复指南](./COMPLETE_FIX_GUIDE.md)
