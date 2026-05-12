# 重启服务器应用改进

## 🔄 重启步骤

### 方法 1: 手动重启（推荐）

#### 1. 停止当前服务器
在终端中按 `Ctrl+C` 停止正在运行的服务器

#### 2. 重新启动服务器
```bash
cd server/a2ui-playground-server
npm start
```

#### 3. 验证启动成功
看到以下日志表示启动成功：
```
[A2UI Server] Server running on http://localhost:3001
[A2UI Server] SSE endpoint ready at /sse
[A2UI Server] Chat endpoint ready at /api/chat
```

### 方法 2: 使用脚本重启

创建重启脚本 `restart-server.bat` (Windows) 或 `restart-server.sh` (Mac/Linux)：

**Windows (restart-server.bat):**
```batch
@echo off
echo Stopping server...
taskkill /F /IM node.exe
echo Starting server...
cd /d "%~dp0server\a2ui-playground-server"
npm start
```

**Mac/Linux (restart-server.sh):**
```bash
#!/bin/bash
echo "Stopping server..."
pkill -f "node.*a2ui-playground-server"
echo "Starting server..."
cd "$(dirname "$0")/server/a2ui-playground-server"
npm start
```

## ✅ 验证改进

### 1. 测试 AI 生成质量

在 Playground 中输入：
```
创建一个登录页，包含用户名和密码的输入框
```

### 2. 查看控制台输出

#### 预期的协议内容：
```json
{"surfaceUpdate":{"surfaceId":"main","components":[
  {"id":"root","component":{"Column":{...}}},
  {"id":"login-card","component":{"Card":{...}}},
  ...
]}}
{"dataModelUpdate":{"surfaceId":"main","contents":[...]}}
{"beginRendering":{"surfaceId":"main","root":"root"}}
```

#### 关键检查点：
- ✅ 先有 `surfaceUpdate` 消息
- ✅ 包含所有组件定义
- ✅ `beginRendering.root` 指向已存在的组件 ID（如 "root"）
- ✅ UI 正常渲染

### 3. 对比改进效果

#### 改进前 ❌
```json
{"beginRendering":{"surfaceId":"main","root":"loginColumn"}}
```
错误：`Root node with id loginColumn not found`

#### 改进后 ✅
```json
{"surfaceUpdate":{"surfaceId":"main","components":[...]}}
{"dataModelUpdate":{"surfaceId":"main","contents":[...]}}
{"beginRendering":{"surfaceId":"main","root":"root"}}
```
结果：UI 正常渲染

## 🐛 故障排查

### 问题 1: 服务器启动失败

**症状：**
```
Error: Port 3001 is already in use
```

**解决方案：**
```bash
# Windows
netstat -ano | findstr :3001
taskkill /PID <PID> /F

# Mac/Linux
lsof -i :3001
kill -9 <PID>
```

### 问题 2: AI 仍生成错误协议

**症状：**
控制台仍显示 `Root node with id xxx not found`

**可能原因：**
1. 服务器未重启，仍使用旧的提示词
2. 网络连接问题，请求发送到旧服务器

**解决方案：**
1. 确认服务器已重启
2. 清除浏览器缓存
3. 刷新页面
4. 查看服务器日志确认提示词已更新

### 问题 3: 前端无法连接服务器

**症状：**
```
Server Disconnected
```

**解决方案：**
1. 确认服务器在 3001 端口运行
2. 检查防火墙设置
3. 重启前端开发服务器

## 📊 性能监控

### 服务器日志

启动后应该看到：
```
[A2UIAgent] System prompt updated with enhanced rules
[A2UIAgent] Added login page example
[A2UI Server] Initialized with improved AI guidance
```

### 前端日志

在浏览器控制台应该看到：
```
[PlaygroundPage] Server Connected
[A2UI Renderer] Tree rendering completed
```

## 🎯 成功标志

修复成功的标志：

- ✅ 服务器日志显示新的提示词
- ✅ AI 生成完整的协议（surfaceUpdate + dataModelUpdate + beginRendering）
- ✅ UI 正常渲染，无错误
- ✅ 控制台无 React 警告
- ✅ 错误信息清晰易懂（如果出现错误）

## 📝 维护建议

### 定期更新
- 每月检查 AI 生成质量
- 根据用户反馈优化提示词
- 更新示例模板

### 监控指标
- AI 生成协议的成功率
- 常见错误类型统计
- 用户满意度反馈

## 📖 相关文档

- [完整修复指南](./COMPLETE_FIX_GUIDE.md)
- [AI 提示词优化](./server/a2ui-playground-server/AGENT_PROMPT_OPTIMIZATION.md)
- [快速测试指南](./QUICK_TEST.md)

---

**提示：** 重启服务器后，刷新浏览器页面以确保使用最新的前端代码！
