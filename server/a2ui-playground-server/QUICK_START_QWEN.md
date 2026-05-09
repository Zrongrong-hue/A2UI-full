# 快速配置 Qwen API Key

## 🚀 3 步完成配置

### 步骤 1: 获取 API Key

1. 访问：https://dashscope.console.aliyun.com/apiKey
2. 登录阿里云账号
3. 创建新的 API-KEY
4. 复制 API Key (格式：`sk-xxxxxxxx`)

### 步骤 2: 编辑配置文件

打开文件：`server/a2ui-playground-server/.env`

找到并修改以下内容:

```bash
# 将这行:
DASHSCOPE_API_KEY=your_qwen_api_key_here

# 改为 (使用你的真实 API Key):
DASHSCOPE_API_KEY=sk-your-actual-api-key-here
```

### 步骤 3: 启动服务器

```bash
cd server/a2ui-playground-server
node start.js
```

看到以下输出表示成功:

```
╔════════════════════════════════════════════════════════╗
║           A2UI Playground Server                       ║
╠════════════════════════════════════════════════════════╣
║  URL:    http://localhost:3001                         ║
║  Status: Running                                      ║
╚════════════════════════════════════════════════════════╝
```

---

## ✅ 验证配置

### 测试 1: 健康检查

```bash
curl http://localhost:3001/health
```

### 测试 2: 生成 UI

```bash
curl -X POST http://localhost:3001/api/chat \
  -H "Content-Type: application/json" \
  -d '{"message": "创建一个按钮"}'
```

---

## 📝 配置说明

### 默认配置 (已设置好)

```bash
LLM_PROVIDER=dashscope
DEFAULT_MODEL=qwen-turbo
DASHSCOPE_BASE_URL=https://dashscope.aliyuncs.com/compatible-mode/v1
```

### 可选配置

如果想使用其他 Qwen 模型:

```bash
# 更快的响应
DEFAULT_MODEL=qwen-turbo

# 更好的质量
DEFAULT_MODEL=qwen-plus

# 最强性能
DEFAULT_MODEL=qwen-max
```

---

## ❓ 常见问题

### Q: 没有 API Key 怎么办？

A: 访问 https://dashscope.console.aliyun.com/apiKey 注册并创建

### Q: 配置后还是报错？

A: 
1. 检查 `.env` 文件是否保存
2. 重启服务器
3. 查看控制台错误信息

### Q: 可以切换回 OpenAI 吗？

A: 可以！注释掉 Qwen 配置，取消注释 OpenAI 配置即可

---

## 📚 详细文档

查看 [QWEN_SETUP.md](QWEN_SETUP.md) 获取完整配置指南。

---

**提示**: 配置完成后，建议运行 `node test-api.js` 测试所有 API 端点。
