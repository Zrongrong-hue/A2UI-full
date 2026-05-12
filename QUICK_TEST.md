# 快速测试指南

## 测试修复效果

### 1. 启动开发服务器

```bash
# 在 web/a2ui-playground 目录
npm run dev
```

### 2. 测试场景

#### 场景 A：生成登录页面

在聊天框中输入：
```
创建一个登录页，包含用户名和密码的输入框
```

**预期结果：**
- ✅ 如果 AI 生成的协议正确，页面正常显示
- ✅ 如果 AI 生成的协议有误（根节点不存在），显示友好的错误提示：
  - 红色警告框
  - 明确的错误信息："根节点 'xxx' 不存在。可用的组件 ID: ..."
  - 可展开的解决方案提示

#### 场景 B：验证错误处理

故意请求一个复杂的页面，观察错误处理：
```
创建一个包含标题、按钮、输入框、列表、卡片的复杂页面
```

**预期结果：**
- ✅ 即使协议有问题，也能看到详细的错误诊断
- ✅ 控制台显示完整的调试信息

### 3. 检查控制台日志

打开浏览器开发者工具，查看：

#### 成功情况
```
[TreeBuilder] Building VNodes from surfaceUpdate: ...
[TreeBuilder] Created VNode: ...
[PlaygroundPage] Setting render root: ...
```

#### 失败情况
```
[PlaygroundPage] 根节点 "loginColumn" 不存在。可用的组件 ID: root, login-card, login-column, ...
[TreeBuilder] Root node with id loginColumn not found. Available node IDs: ...
```

### 4. 验证改进点

#### 改进前 ❌
- 只显示：`Build tree failed`
- 没有可用组件 ID 列表
- UI 显示空白

#### 改进后 ✅
- 明确显示缺失的根节点 ID
- 列出所有可用的组件 ID
- UI 显示友好的错误提示
- 提供解决方案建议

## 常见问题

### Q: 如果还是看不到 UI 怎么办？

A: 检查以下几点：
1. 查看控制台错误信息
2. 确认 AI 生成的协议中 `beginRendering.root` 是否在组件列表中
3. 使用更明确的提示词，如："创建一个登录页面，根组件 ID 使用 'root'"

### Q: 如何查看完整的协议内容？

A: 在控制台搜索 `Protocol content`，可以看到完整的 JSONL 协议

### Q: 如何验证组件 ID 是否匹配？

A: 控制台会输出：
```
Available node IDs: root, login-card, login-column, ...
```
检查 `beginRendering.root` 是否在这个列表中

## 调试技巧

### 1. 使用明确的提示词

好的提示词示例：
```
创建一个登录页面，要求：
1. 使用 Column 作为根组件（id: "root"）
2. 包含一个 Card 组件包裹登录表单
3. 包含标题 "欢迎登录"
4. 包含用户名和密码输入框
5. 包含登录按钮
6. 确保所有组件的 ID 都是唯一的
7. beginRendering 的 root 字段必须指向 "root" 组件
```

### 2. 查看协议验证信息

在 PlaygroundPage.tsx 中，我们添加了详细的日志：
```typescript
console.log('[PlaygroundPage] Available node IDs:', availableNodeIds);
console.log('[PlaygroundPage] Root node:', rootNode);
```

### 3. 使用示例协议

参考 `packages/a2ui-core/LOGIN_PAGE_EXAMPLE.md` 中的完整示例

## 验证清单

- [ ] 错误信息清晰易懂
- [ ] 列出所有可用的组件 ID
- [ ] UI 显示友好的错误提示
- [ ] 提供解决方案建议
- [ ] 控制台输出详细日志
- [ ] 协议验证逻辑正常工作

## 下一步

如果测试通过，可以：
1. 优化 AI 提示词，生成更准确的协议
2. 在服务器端添加协议验证
3. 添加更多的示例模板
4. 实现协议自动修复功能
