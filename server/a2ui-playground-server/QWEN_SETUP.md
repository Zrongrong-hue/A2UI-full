# Qwen (通义千问) 配置指南

本指南介绍如何配置和使用通义千问 (Qwen) 模型作为 A2UI 的 LLM 后端。

---

## 📋 目录

1. [获取 API Key](#获取-api-key)
2. [配置环境变量](#配置环境变量)
3. [支持的模型](#支持的模型)
4. [测试配置](#测试配置)
5. [故障排除](#故障排除)

---

## 获取 API Key

### 步骤 1: 访问阿里云 DashScope 控制台

访问：https://dashscope.console.aliyun.com/apiKey

### 步骤 2: 登录/注册账号

- 如果没有阿里云账号，需要先注册
- 使用阿里云账号登录 DashScope 控制台

### 步骤 3: 创建 API Key

1. 点击 "创建新的 API-KEY"
2. 输入描述信息 (例如：A2UI Project)
3. 点击确认创建
4. **重要**: 复制并安全保存 API Key (只显示一次)

### 步骤 4: 开通服务

确保已开通以下服务:
- 通义千问 (Qwen) 服务
- 模型服务 (Model Service)

---

## 配置环境变量

### 1. 编辑 .env 文件

在 `server/a2ui-playground-server/.env` 文件中配置:

```bash
# 服务器配置
PORT=3001
HOST=localhost

# === 通义千问 (Qwen) 配置 ===
# 将 your_qwen_api_key_here 替换为你的真实 API Key
DASHSCOPE_API_KEY=sk-your-actual-qwen-api-key-here

# LLM 提供商标识
LLM_PROVIDER=dashscope

# 默认模型 (推荐使用 qwen-turbo)
DEFAULT_MODEL=qwen-turbo

# DashScope API 基础 URL
DASHSCOPE_BASE_URL=https://dashscope.aliyuncs.com/compatible-mode/v1

# 调试模式
DEBUG=true

# CORS 配置
ENABLE_CORS=true
```

### 2. 重要配置说明

| 配置项 | 说明 | 默认值 |
|--------|------|--------|
| `DASHSCOPE_API_KEY` | 你的 Qwen API Key | 必需 |
| `LLM_PROVIDER` | LLM 提供商标识 | `dashscope` |
| `DEFAULT_MODEL` | 默认使用的模型 | `qwen-turbo` |
| `DASHSCOPE_BASE_URL` | DashScope API 端点 | `https://dashscope.aliyuncs.com/compatible-mode/v1` |

---

## 支持的模型

A2UI 支持以下 Qwen 模型:

### 推荐模型

| 模型 | 特点 | 适用场景 |
|------|------|----------|
| `qwen-turbo` | ⚡ 快速、经济 | 一般对话、快速响应 |
| `qwen-plus` | 🎯 平衡性能和成本 | 复杂任务、高质量输出 |
| `qwen-max` | 🚀 最强性能 | 高难度任务、专业领域 |

### 其他模型

- `qwen-long` - 长文本处理
- `qwen-vl-max` - 视觉理解
- `qwen-coder` - 代码生成

### 选择建议

对于 A2UI 项目:
- **开发测试**: 使用 `qwen-turbo` (快速、便宜)
- **生产环境**: 使用 `qwen-plus` 或 `qwen-max` (质量更好)

---

## 测试配置

### 方法 1: 启动服务器测试

```bash
cd server/a2ui-playground-server

# 启动服务器
node start.js
```

**预期输出:**
```
╔════════════════════════════════════════════════════════╗
║           A2UI Playground Server                       ║
╠════════════════════════════════════════════════════════╣
║  URL:    http://localhost:3001                         ║
║  Status: Running                                      ║
║  Debug:  true                                         ║
╚════════════════════════════════════════════════════════╝
```

如果没有警告信息，说明配置成功。

### 方法 2: 健康检查

```bash
curl http://localhost:3001/health
```

**预期响应:**
```json
{
  "status": "ok",
  "timestamp": 1234567890,
  "connections": 0
}
```

### 方法 3: 测试聊天接口

```bash
curl -X POST http://localhost:3001/api/chat \
  -H "Content-Type: application/json" \
  -d '{
    "message": "创建一个简单的按钮",
    "surfaceId": "test"
  }'
```

**预期响应:**
```json
{
  "messages": [...],
  "protocol": "...",
  "warnings": []
}
```

### 方法 4: 运行测试脚本

```bash
cd server/a2ui-playground-server
node test-api.js
```

---

## 故障排除

### 问题 1: API Key 无效

**错误信息:**
```
Error: Invalid API key
```

**解决方案:**
1. 检查 API Key 是否正确复制 (包含 `sk-` 前缀)
2. 确认 API Key 已激活
3. 检查是否有余额或免费额度
4. 重新生成 API Key 并更新配置

### 问题 2: 服务未开通

**错误信息:**
```
Error: Service not activated
```

**解决方案:**
1. 访问 https://dashscope.console.aliyun.com
2. 开通通义千问服务
3. 确认服务状态为"已开通"

### 问题 3: 模型不可用

**错误信息:**
```
Error: Model not found or not available
```

**解决方案:**
1. 检查模型名称是否正确
2. 确认该模型在你的区域可用
3. 尝试使用 `qwen-turbo` (最通用的模型)
4. 检查模型配额

### 问题 4: 网络连接错误

**错误信息:**
```
Error: Network error
```

**解决方案:**
1. 检查网络连接
2. 确认可以访问 dashscope.aliyuncs.com
3. 检查防火墙设置
4. 尝试使用代理 (如果在某些地区)

### 问题 5: 速率限制

**错误信息:**
```
Error: Rate limit exceeded
```

**解决方案:**
1. 降低请求频率
2. 检查 API 配额
3. 升级账户等级
4. 等待几分钟后重试

---

## 性能优化

### 1. 选择合适的模型

- **快速响应**: `qwen-turbo`
- **高质量**: `qwen-plus` 或 `qwen-max`

### 2. 调整参数

```bash
# .env
# 降低 temperature 使输出更稳定
TEMPERATURE=0.5

# 限制最大 token 数
MAX_TOKENS=2048
```

### 3. 使用缓存

在代码中实现响应缓存，减少重复请求。

### 4. 批量处理

合并多个请求为一个，减少 API 调用次数。

---

## 成本估算

### Qwen 模型价格 (参考)

| 模型 | 输入价格 | 输出价格 |
|------|----------|----------|
| qwen-turbo | ¥0.002/1K tokens | ¥0.006/1K tokens |
| qwen-plus | ¥0.004/1K tokens | ¥0.012/1K tokens |
| qwen-max | ¥0.02/1K tokens | ¥0.06/1K tokens |

### 示例计算

生成一个简单 UI (约 500 tokens):
- qwen-turbo: ¥0.004
- qwen-plus: ¥0.008
- qwen-max: ¥0.08

**建议**: 开发阶段使用 `qwen-turbo`，生产环境根据需求选择。

---

## 最佳实践

### 1. 安全存储 API Key

- ✅ 使用环境变量
- ✅ 使用密钥管理服务
- ❌ 不要提交到 Git
- ❌ 不要硬编码在代码中

### 2. 监控使用情况

- 定期检查 API 使用量
- 设置预算警报
- 监控错误率

### 3. 错误处理

```typescript
try {
  const response = await agent.generateUIResponse(request);
} catch (error) {
  if (error.status === 401) {
    console.error('API Key 无效');
  } else if (error.status === 429) {
    console.error('超过速率限制');
  } else {
    console.error('其他错误:', error);
  }
}
```

### 4. 日志记录

```bash
# 启用调试日志
DEBUG=true
```

---

## 参考资源

- [DashScope 官方文档](https://help.aliyun.com/zh/dashscope/)
- [Qwen 模型文档](https://help.aliyun.com/zh/dashscope/developer-reference/qwen)
- [API 参考](https://help.aliyun.com/zh/dashscope/developer-reference/compatibility-of-openai-api-with-dashscope)
- [定价详情](https://help.aliyun.com/zh/dashscope/pricing)

---

## 常见问题 (FAQ)

### Q: Qwen 和 OpenAI 哪个更好？

A: 
- **Qwen**: 中文支持更好，价格更便宜，国内访问快
- **OpenAI**: 生态系统更成熟，某些任务质量更高

### Q: 可以在 Qwen 和 OpenAI 之间切换吗？

A: 可以！只需修改 `.env` 文件:

```bash
# 使用 Qwen
DASHSCOPE_API_KEY=sk-...
LLM_PROVIDER=dashscope
DEFAULT_MODEL=qwen-turbo

# 使用 OpenAI
OPENAI_API_KEY=sk-...
LLM_PROVIDER=openai
DEFAULT_MODEL=gpt-4
```

### Q: 免费额度是多少？

A: 新用户通常有免费额度，具体查看 DashScope 控制台。

### Q: 支持流式输出吗？

A: 支持！Qwen 的 DashScope API 兼容 OpenAI SDK，支持 SSE 流式传输。

---

**最后更新**: 2026-05-08  
**版本**: 1.0.0
