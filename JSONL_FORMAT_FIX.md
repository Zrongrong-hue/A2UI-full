# JSONL 格式强化提示词

## 问题描述

AI 生成的协议格式错误，将多个消息包装在一个 JSON 对象中，而不是 JSONL 格式（每行一个 JSON 对象）。

### 错误示例

```json
{
  "surfaceUpdate": {...},
  "dataModelUpdate": {...},
  "beginRendering": {...}
}
```

### 正确格式

```json
{"surfaceUpdate":{...}}
{"dataModelUpdate":{...}}
{"beginRendering":{...}}
```

## 解决方案

增强系统提示词，明确强调 JSONL 格式要求：

### 1. 添加 JSONL 格式说明

```
## CRITICAL FORMAT RULES:

### JSONL Format (MUST FOLLOW)
- Each message MUST be on a separate line
- Each line MUST be a complete, valid JSON object
- Do NOT wrap messages in an array
- Do NOT add commas between lines
- Do NOT use markdown code blocks (no ```json)

Example of CORRECT format:
{"surfaceUpdate":{...}}
{"dataModelUpdate":{...}}
{"beginRendering":{...}}

Example of WRONG format:
{
  "surfaceUpdate":{...},
  "dataModelUpdate":{...},
  "beginRendering":{...}
}
```

### 2. 添加最终检查清单

```
## Final Checklist Before Responding:
✓ Each message is on a separate line
✓ Each line is valid JSON (no trailing commas)
✓ No markdown code blocks
✓ No array wrapper
✓ beginRendering.root exists in surfaceUpdate.components

Remember: JSONL format means ONE JSON object PER LINE!
```

## 修改文件

`server/a2ui-playground-server/src/agent/A2UIAgent.ts`

### 关键改动

1. **新增 JSONL 格式说明部分**
   - 明确什么是正确的 JSONL 格式
   - 展示错误示例作为对比
   - 强调不要用 markdown 代码块

2. **重组提示词结构**
   - 将 "IMPORTANT RULES" 改为 "CRITICAL FORMAT RULES"
   - 将 JSONL 格式放在最前面强调
   - 添加检查清单帮助 AI 自我验证

3. **强化记忆点**
   - 最后一句强调："JSONL format means ONE JSON object PER LINE!"
   - 使用 ✓ 符号的检查清单
   - 多次重复关键要求

## 测试步骤

### 1. 重启服务器
```bash
cd server/a2ui-playground-server
npm start
```

### 2. 刷新浏览器
按 `F5` 或 `Ctrl+R` 刷新页面

### 3. 测试登录页面
在聊天框输入：
```
创建一个登录页，包含用户名和密码的输入框
```

点击 **Stream** 按钮

### 4. 验证协议格式

#### 查看控制台日志

搜索 `Protocol content`，应该看到：

**✅ 正确的 JSONL 格式：**
```json
{"surfaceUpdate":{"surfaceId":"main","components":[...]}}
{"dataModelUpdate":{"surfaceId":"main","contents":[...]}}
{"beginRendering":{"surfaceId":"main","root":"root"}}
```

**❌ 错误的 JSON 格式：**
```json
{
  "surfaceUpdate":{...},
  "dataModelUpdate":{...},
  "beginRendering":{...}
}
```

#### 验证 UI 渲染

- ✅ UI 正常显示登录表单
- ✅ 无 JSON 解析错误
- ✅ 无 "根节点不存在" 错误

## 技术细节

### 为什么 AI 会生成错误的格式？

1. **训练数据影响** - AI 通常看到的是完整的 JSON 对象
2. **格式混淆** - AI 可能不理解 JSONL 和 JSON 的区别
3. **缺少示例** - 没有看到正确的 JSONL 示例

### 解决方案设计原则

1. **明确对比** - 展示正确和错误的示例
2. **多次强调** - 在不同位置重复关键要求
3. **检查清单** - 帮助 AI 自我验证
4. **简洁记忆** - 最后一句简洁的总结

### JSONL vs JSON

| 特性 | JSON | JSONL |
|------|------|-------|
| 格式 | 单个大对象 | 多行，每行一个对象 |
| 数组 | 需要 `[...]` | 不需要 |
| 逗号 | 对象间需要 | 不需要 |
| 解析 | `JSON.parse()` | 逐行 `JSON.parse()` |
| 流式处理 | 困难 | 容易 |

## 预期效果

### 改进前 ❌
```
AI 生成：
{
  "surfaceUpdate": {...},
  "dataModelUpdate": {...},
  "beginRendering": {...}
}

结果：
- JSON 解析失败
- 无法识别消息边界
- UI 无法渲染
```

### 改进后 ✅
```
AI 生成：
{"surfaceUpdate":{...}}
{"dataModelUpdate":{...}}
{"beginRendering":{...}}

结果：
- JSON 解析成功
- 消息边界清晰
- UI 正常渲染
```

## 相关文档

- [SSE 协议传输修复](./SSE_PROTOCOL_FIX.md)
- [AI 提示词优化](./server/a2ui-playground-server/AGENT_PROMPT_OPTIMIZATION.md)
- [完整修复指南](./COMPLETE_FIX_GUIDE.md)

## 总结

本次优化通过增强系统提示词，明确强调 JSONL 格式要求，帮助 AI 生成正确的协议格式。

**关键改进：**
- ✅ 明确的 JSONL 格式说明
- ✅ 正确和错误示例对比
- ✅ 最终检查清单
- ✅ 多次重复关键要求

**预期结果：**
- ✅ AI 生成正确的 JSONL 格式
- ✅ 协议解析成功
- ✅ UI 正常渲染

**下一步：**
重启服务器并测试 AI 生成的协议格式！
