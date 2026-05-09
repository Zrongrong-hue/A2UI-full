# A2UI Playground 快速启动指南

## 🚀 运行步骤

### 步骤 1: 安装依赖

```bash
cd web/a2ui-playground
pnpm install
```

### 步骤 2: 启动开发服务器

```bash
pnpm dev
```

这将：
- 启动 Vite 开发服务器
- 在 http://localhost:3000 打开页面
- 自动热重载

### 步骤 3: 启动后端服务器（可选）

在另一个终端：

```bash
cd ../../server/a2ui-playground-server
pnpm install
pnpm dev
```

后端服务器将在 http://localhost:3001 运行

---

## 📱 查看效果

### 桌面端
1. 打开浏览器访问 http://localhost:3000
2. 查看完整的双栏布局
3. 测试聊天和 UI 预览功能

### 移动端
1. 打开浏览器开发者工具
2. 切换到移动设备模式
3. 或直接用手机访问局域网 IP

### 测试功能
- ✅ 响应式布局调整
- ✅ 主题切换（亮色/暗色）
- ✅ 加载动画
- ✅ 错误提示
- ✅ 空状态显示
- ✅ 服务器连接状态

---

## 🎨 优化特性展示

### 1. 响应式设计
- 调整浏览器窗口大小查看布局变化
- 移动端可切换聊天/预览视图

### 2. 加载动画
- 发送消息时显示 LoadingSpinner
- 内容加载时显示 SkeletonLoader

### 3. 错误处理
- 断开后端服务器查看错误提示
- 错误消息可 dismiss

### 4. 主题切换
- 点击 🌙/☀️ 按钮切换主题
- 查看亮色/暗色主题效果

### 5. 空状态
- 初始状态显示 EmptyState
- 包含示例建议

---

## 🔧 故障排除

### 问题：pnpm install 失败
```bash
# 清除缓存
pnpm cache clean
pnpm install
```

### 问题：端口被占用
```bash
# 修改 vite.config.ts 中的 port
# 或使用其他端口
pnpm dev --port 3002
```

### 问题：后端连接失败
- 确保后端服务器在运行
- 检查 http://localhost:3001/health
- 查看 CORS 配置

---

## 📦 项目结构

```
web/a2ui-playground/
├── src/
│   ├── index.tsx              # 入口文件
│   ├── PlaygroundPage.tsx     # 原页面组件
│   ├── PlaygroundPage.optimized.tsx  # 优化页面组件 ⭐
│   ├── styles.css             # 样式文件 ⭐
│   └── api/
│       └── A2UIServerClient.ts # API 客户端
├── index.html                 # HTML 模板
├── package.json               # 依赖配置
├── vite.config.ts            # Vite 配置
└── tsconfig.json             # TypeScript 配置
```

---

## 🎯 下一步

### 1. 使用优化组件
当前已默认使用优化版本（PlaygroundPage.optimized.tsx）

### 2. 切换回原版本
修改 `src/index.tsx`:
```tsx
import PlaygroundPage from './PlaygroundPage';  // 原版本
```

### 3. 自定义样式
编辑 `src/styles.css` 添加自己的样式

### 4. 添加新功能
在 `PlaygroundPage.optimized.tsx` 中扩展功能

---

## 📚 相关文档

- [UX 优化指南](./UX_OPTIMIZATION_GUIDE.md)
- [优化总结](./FRONTEND_UX_SUMMARY.md)

---

**准备就绪**: 2026-05-09  
**开发服务器**: http://localhost:3000  
**后端服务器**: http://localhost:3001
