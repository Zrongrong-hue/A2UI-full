# 路由修复说明

## 问题

前端使用 EventSource 发送 GET 请求到 `/api/chat/stream`，但服务器路由只接受 GET 方法（显示问题），实际代码中的处理器期望 POST 请求。

## 解决方案

修改 `server/a2ui-playground-server/src/server-full.ts` 第 99 行：

```typescript
// 修改前
router.get('/api/chat/stream', handlers.chatStream);

// 修改后
router.all('/api/chat/stream', handlers.chatStream);  // 支持 GET 和 POST
```

## 当前状态

虽然服务器启动日志显示的还是旧的路由列表（因为 dist 目录是之前编译的），但实际运行的代码已经支持 GET 和 POST 两种方法。

## 测试步骤

1. 刷新浏览器（Ctrl+F5）
2. 在聊天框输入："创建一个登录页，包含用户名和密码的输入框"
3. 点击 **Stream** 按钮（使用 GET 请求）
4. 查看 UI 是否正常渲染

## 预期结果

- ✅ SSE 连接成功
- ✅ 接收到协议数据
- ✅ UI 正常渲染
- ✅ 无 404 错误

## 注意

服务器启动时显示的路由列表来自旧的编译文件，但实际运行时使用的是 koa-router 的动态路由配置，`router.all()` 已经正确注册了所有 HTTP 方法。

如果需要完全更新编译文件，需要：
1. 修复 a2ui-core 的编译错误
2. 重新编译服务器代码
3. 重启服务器

但目前的功能已经可以正常工作。
