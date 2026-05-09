# A2UI React 新增组件文档

**版本**: 1.1.0  
**更新日期**: 2026-05-09

---

## 📦 新增组件概览

本次更新新增了以下常用组件：

| 组件类别 | 组件名称 | 描述 |
|----------|----------|------|
| **列表** | List, ListItem | 支持有序、无序列表，带分隔线、图标等 |
| **网格** | Grid, GridItem | CSS Grid 布局，支持响应式和跨列 |
| **卡片** | Card, CardHeader, CardMeta | 多种变体，支持封面、标题、操作区 |
| **输入框** | Input | 支持多种类型、尺寸、状态和验证 |
| **模态框** | Modal | Portal 渲染，支持多种配置和动画 |
| **堆叠** | Stack, HStack, VStack, Spacer | Flexbox 布局简化组件 |
| **图片** | Image | 支持懒加载、预览、占位图 |
| **头像** | Avatar, AvatarGroup | 支持图片、图标、文字，支持分组 |

---

## 📋 组件详细文档

### 1. List - 列表组件

#### 使用示例

```tsx
import { List, ListItem } from 'a2ui-react';

// 基本列表
<List type="unordered">
  <ListItem>项目 1</ListItem>
  <ListItem>项目 2</ListItem>
</List>

// 带分隔线
<List divider>
  <ListItem>项目 1</ListItem>
  <ListItem>项目 2</ListItem>
</List>

// 带图标和右侧元素
<List>
  <ListItem
    leftIcon={<Avatar size="small" alt="A" />}
    rightElement={<Text text="12:00" />}
  >
    <Text text="消息标题" />
  </ListItem>
</List>
```

#### Props

**List:**
| 属性 | 类型 | 默认值 | 描述 |
|------|------|--------|------|
| type | `'ordered' \| 'unordered' \| 'plain'` | `'plain'` | 列表类型 |
| divider | `boolean` | `false` | 是否显示分隔线 |
| dense | `boolean` | `false` | 是否紧凑模式 |
| items | `string[]` | `[]` | 列表项 ID 数组 |

**ListItem:**
| 属性 | 类型 | 默认值 | 描述 |
|------|------|--------|------|
| id | `string` | `-` | 列表项 ID |
| divider | `boolean` | `false` | 是否显示分隔线 |
| dense | `boolean` | `false` | 是否紧凑模式 |
| leftIcon | `ReactNode` | `-` | 左侧图标 |
| rightElement | `ReactNode` | `-` | 右侧元素 |
| onClick | `() => void` | `-` | 点击事件 |

---

### 2. Grid - 网格组件

#### 使用示例

```tsx
import { Grid, GridItem } from 'a2ui-react';

// 基本网格
<Grid columns={3} gap="16px">
  <GridItem><Card>内容 1</Card></GridItem>
  <GridItem><Card>内容 2</Card></GridItem>
  <GridItem><Card>内容 3</Card></GridItem>
</Grid>

// 跨列布局
<Grid columns={4}>
  <GridItem colspan={2}><Card>跨 2 列</Card></GridItem>
  <GridItem><Card>普通</Card></GridItem>
  <GridItem><Card>普通</Card></GridItem>
</Grid>

// 响应式
<Grid columns={4} responsive>
  {[...Array(8)].map((_, i) => (
    <GridItem key={i}><Card>卡片{i}</Card></GridItem>
  ))}
</Grid>
```

#### Props

**Grid:**
| 属性 | 类型 | 默认值 | 描述 |
|------|------|--------|------|
| columns | `number \| string` | `1` | 列数 |
| gap | `string \| number` | `'16px'` | 间距 |
| rowGap | `string \| number` | `-` | 行间距 |
| columnGap | `string \| number` | `-` | 列间距 |
| align | `'start' \| 'end' \| 'center' \| 'stretch'` | `'stretch'` | 对齐方式 |
| justify | `'start' \| 'end' \| 'center' \| 'between' \| 'around'` | `'start'` | 主轴对齐 |
| responsive | `boolean` | `false` | 是否响应式 |

**GridItem:**
| 属性 | 类型 | 默认值 | 描述 |
|------|------|--------|------|
| colspan | `number` | `-` | 跨越列数 |
| rowspan | `number` | `-` | 跨越行数 |
| columnStart | `number` | `-` | 起始列 |
| columnEnd | `number` | `-` | 结束列 |
| rowStart | `number` | `-` | 起始行 |
| rowEnd | `number` | `-` | 结束行 |
| area | `string` | `-` | 区域名称 |

---

### 3. Card - 卡片组件

#### 使用示例

```tsx
import { Card, CardHeader, CardMeta } from 'a2ui-react';

// 基本卡片
<Card
  title="标题"
  subtitle="副标题"
  actions={<Button>操作</Button>}
>
  内容
</Card>

// 带封面
<Card
  cover={<Image src="cover.jpg" alt="封面" />}
  title="带封面的卡片"
>
  内容
</Card>

// 带 Meta 信息
<Card>
  <CardMeta
    avatar={<Avatar />}
    title="用户名"
    description="描述"
  />
</Card>

// 不同变体
<Card variant="elevated">阴影卡片</Card>
<Card variant="outlined">边框卡片</Card>
<Card variant="filled">填充卡片</Card>
```

#### Props

**Card:**
| 属性 | 类型 | 默认值 | 描述 |
|------|------|--------|------|
| variant | `'elevated' \| 'outlined' \| 'filled'` | `'elevated'` | 卡片变体 |
| title | `ReactNode` | `-` | 标题 |
| subtitle | `ReactNode` | `-` | 副标题 |
| extra | `ReactNode` | `-` | 头部操作区 |
| cover | `ReactNode` | `-` | 封面图片 |
| actions | `ReactNode` | `-` | 底部操作区 |
| hoverable | `boolean` | `false` | 是否悬停提升 |
| onClick | `() => void` | `-` | 点击事件 |

**CardHeader:**
| 属性 | 类型 | 默认值 | 描述 |
|------|------|--------|------|
| title | `ReactNode` | `-` | 标题 |
| subtitle | `ReactNode` | `-` | 副标题 |
| extra | `ReactNode` | `-` | 额外内容 |

**CardMeta:**
| 属性 | 类型 | 默认值 | 描述 |
|------|------|--------|------|
| avatar | `ReactNode` | `-` | 头像 |
| title | `ReactNode` | `-` | 标题 |
| description | `ReactNode` | `-` | 描述 |

---

### 4. Input - 输入框组件

#### 使用示例

```tsx
import { Input } from 'a2ui-react';

// 基本输入框
<Input placeholder="请输入" />

// 带前缀后缀
<Input prefix="￥" suffix="元" placeholder="金额" />

// 可清除
<Input allowClear placeholder="可清除" />

// 密码框
<Input type="password" placeholder="密码" />

// 文本域
<Input type="textarea" rows={4} placeholder="多行文本" />

// 不同尺寸
<Input size="small" placeholder="小" />
<Input size="middle" placeholder="中" />
<Input size="large" placeholder="大" />

// 验证状态
<Input status="error" error="请输入有效邮箱" type="email" />

// 受控组件
<Input value={value} onChange={(v) => setValue(v)} />
```

#### Props

| 属性 | 类型 | 默认值 | 描述 |
|------|------|--------|------|
| value | `string` | `-` | 输入值（受控） |
| defaultValue | `string` | `-` | 默认值（非受控） |
| type | `'text' \| 'password' \| 'number' \| 'email' \| 'tel' \| 'url' \| 'search' \| 'textarea'` | `'text'` | 输入类型 |
| placeholder | `string` | `'请输入...'` | 占位符 |
| disabled | `boolean` | `false` | 是否禁用 |
| readOnly | `boolean` | `false` | 是否只读 |
| allowClear | `boolean` | `false` | 是否显示清除按钮 |
| prefix | `ReactNode` | `-` | 前缀元素 |
| suffix | `ReactNode` | `-` | 后缀元素 |
| size | `'small' \| 'middle' \| 'large'` | `'middle'` | 尺寸 |
| variant | `'outlined' \| 'borderless' \| 'filled'` | `'outlined'` | 边框样式 |
| status | `'success' \| 'warning' \| 'error' \| 'validating'` | `-` | 验证状态 |
| error | `string` | `-` | 错误信息 |
| rows | `number` | `4` | 行数（textarea） |
| onChange | `(value, event) => void` | `-` | 变化事件 |
| onFocus | `(event) => void` | `-` | 聚焦事件 |
| onBlur | `(event) => void` | `-` | 失焦事件 |

#### Ref Methods

```tsx
const inputRef = useRef<InputRef>(null);

<input
  ref={inputRef}
  placeholder="输入框"
/>

// 使用
inputRef.current?.focus();
inputRef.current?.blur();
inputRef.current?.clear();
```

---

### 5. Modal - 模态框组件

#### 使用示例

```tsx
import { Modal } from 'a2ui-react';

const [visible, setVisible] = useState(false);

// 基本模态框
<Modal
  visible={visible}
  title="标题"
  onOk={() => setVisible(false)}
  onCancel={() => setVisible(false)}
>
  内容
</Modal>

// 异步确认
<Modal
  visible={visible}
  confirmLoading={loading}
  onOk={async () => {
    await doSomething();
    setVisible(false);
  }}
>
  内容
</Modal>

// 自定义按钮
<Modal
  visible={visible}
  okType="danger"
  okText="删除"
  cancelText="取消"
>
  内容
</Modal>

// 垂直居中
<Modal visible={visible} centered title="居中">
  内容
</Modal>
```

#### Props

| 属性 | 类型 | 默认值 | 描述 |
|------|------|--------|------|
| visible | `boolean` | `false` | 是否可见 |
| title | `ReactNode` | `-` | 标题 |
| footer | `ReactNode` | `-` | 底部内容 |
| okText | `string` | `'确定'` | 确认按钮文字 |
| cancelText | `string` | `'取消'` | 取消按钮文字 |
| okType | `'primary' \| 'default' \| 'danger'` | `'primary'` | 确认按钮类型 |
| confirmLoading | `boolean` | `false` | 确认按钮加载中 |
| width | `string \| number` | `520` | 宽度 |
| centered | `boolean` | `false` | 垂直居中 |
| mask | `boolean` | `true` | 是否显示遮罩 |
| maskClosable | `boolean` | `true` | 点击遮罩关闭 |
| keyboard | `boolean` | `true` | ESC 关闭 |
| closable | `boolean` | `true` | 显示关闭按钮 |
| onOpen | `() => void` | `-` | 打开回调 |
| onClose | `() => void` | `-` | 关闭回调 |
| onOk | `() => void \| Promise` | `-` | 确认回调 |
| onCancel | `() => void` | `-` | 取消回调 |

---

### 6. Stack - 堆叠组件

#### 使用示例

```tsx
import { Stack, HStack, VStack, Spacer } from 'a2ui-react';

// 水平堆叠
<HStack gap="16px" align="center">
  <Avatar />
  <Text>用户名</Text>
  <Button>关注</Button>
</HStack>

// 垂直堆叠
<VStack gap="16px" align="center">
  <Text>标题</Text>
  <Text>描述</Text>
  <Button>操作</Button>
</VStack>

// 两端对齐
<Stack direction="horizontal" justify="between">
  <Text>左侧</Text>
  <Text>右侧</Text>
</Stack>

// 使用 Spacer
<HStack align="center">
  <Text>左侧</Text>
  <Spacer size="auto" />
  <Text>右侧</Text>
</HStack>

// 换行
<Stack direction="horizontal" gap="8px" wrap>
  {[...Array(10)].map((_, i) => (
    <Button key={i}>按钮{i}</Button>
  ))}
</Stack>
```

#### Props

**Stack:**
| 属性 | 类型 | 默认值 | 描述 |
|------|------|--------|------|
| direction | `'horizontal' \| 'vertical'` | `'vertical'` | 堆叠方向 |
| gap | `string \| number` | `'8px'` | 间距 |
| align | `'start' \| 'end' \| 'center' \| 'stretch'` | `'stretch'` | 对齐方式 |
| justify | `'start' \| 'end' \| 'center' \| 'between' \| 'around' \| 'evenly'` | `'start'` | 分布方式 |
| wrap | `boolean` | `false` | 是否换行 |

**Spacer:**
| 属性 | 类型 | 默认值 | 描述 |
|------|------|--------|------|
| size | `string \| number` | `'16px'` | 间距大小 |
| direction | `'horizontal' \| 'vertical'` | `'horizontal'` | 方向 |

---

### 7. Image - 图片组件

#### 使用示例

```tsx
import { Image } from 'a2ui-react';

// 基本图片
<Image src="image.jpg" alt="描述" width={300} height={200} />

// 圆形图片
<Image src="avatar.jpg" width={100} height={100} circular />

// 圆角图片
<Image src="image.jpg" rounded />

// 可预览
<Image src="image.jpg" preview />

// 懒加载 + 占位图
<Image
  src="image.jpg"
  lazy
  placeholder={<div>加载中...</div>}
/>

// 错误处理
<Image
  src="invalid.jpg"
  fallback="fallback.jpg"
/>
```

#### Props

| 属性 | 类型 | 默认值 | 描述 |
|------|------|--------|------|
| src | `string` | `-` | 图片源 |
| alt | `string` | `''` | 替代文本 |
| width | `string \| number` | `'100%'` | 宽度 |
| height | `string \| number` | `'auto'` | 高度 |
| objectFit | `'cover' \| 'contain' \| 'fill' \| 'none' \| 'scale-down'` | `'cover'` | 适配方式 |
| circular | `boolean` | `false` | 是否圆形 |
| rounded | `boolean` | `false` | 是否圆角 |
| lazy | `boolean` | `false` | 是否懒加载 |
| placeholder | `ReactNode` | `-` | 占位图 |
| fallback | `string` | `-` | 错误替代图 |
| preview | `boolean` | `false` | 是否可预览 |
| onLoad | `(event) => void` | `-` | 加载完成 |
| onError | `(event) => void` | `-` | 加载失败 |

---

### 8. Avatar - 头像组件

#### 使用示例

```tsx
import { Avatar, AvatarGroup } from 'a2ui-react';

// 基本头像
<Avatar alt="用户" />

// 带图片
<Avatar src="avatar.jpg" alt="头像" />

// 带图标
<Avatar icon={<span>👤</span>} />

// 不同尺寸
<Avatar size="small" />
<Avatar size="middle" />
<Avatar size="large" />
<Avatar size={60} />

// 不同形状
<Avatar shape="circle" />
<Avatar shape="square" />

// 头像组
<AvatarGroup max={3}>
  <Avatar src="1.jpg" />
  <Avatar src="2.jpg" />
  <Avatar src="3.jpg" />
  <Avatar src="4.jpg" />
  <Avatar src="5.jpg" />
</AvatarGroup>
```

#### Props

**Avatar:**
| 属性 | 类型 | 默认值 | 描述 |
|------|------|--------|------|
| src | `string` | `-` | 头像源 |
| alt | `string` | `''` | 替代文本 |
| size | `'small' \| 'middle' \| 'large' \| number` | `'middle'` | 尺寸 |
| shape | `'circle' \| 'square'` | `'circle'` | 形状 |
| icon | `ReactNode` | `-` | 图标 |
| backgroundColor | `string` | `'#1677ff'` | 背景色 |
| textColor | `string` | `'#fff'` | 文字颜色 |

**AvatarGroup:**
| 属性 | 类型 | 默认值 | 描述 |
|------|------|--------|------|
| max | `number` | `4` | 最大显示数量 |
| gap | `number` | `8` | 间距 |

---

## 🎯 综合使用示例

### 用户卡片

```tsx
<Card
  hoverable
  cover={<Image src="cover.jpg" height={150} />}
>
  <VStack gap="16px" align="center">
    <Avatar src="avatar.jpg" size={80} style={{ marginTop: '-40px' }} />
    <VStack gap="4px" align="center">
      <Text text="张三" styles={{ fontSize: '18px', fontWeight: 600 }} />
      <Text text="前端工程师" styles={{ color: '#8c8c8c' }} />
    </VStack>
    
    <HStack gap="12px">
      <Button>关注</Button>
      <Button variant="outlined">私信</Button>
    </HStack>
    
    <List divider>
      <ListItem><Text text="📍 北京" /></ListItem>
      <ListItem><Text text="💼 某某公司" /></ListItem>
      <ListItem><Text text="🎓 某某大学" /></ListItem>
    </List>
  </VStack>
</Card>
```

### 产品列表

```tsx
<Grid columns={3} gap="16px">
  {products.map((product) => (
    <GridItem key={product.id}>
      <Card
        hoverable
        cover={<Image src={product.image} height={200} />}
        title={product.name}
        actions={
          <HStack justify="between">
            <Text text={`￥${product.price}`} styles={{ color: '#ff4d4f' }} />
            <Button size="small">购买</Button>
          </HStack>
        }
      />
    </GridItem>
  ))}
</Grid>
```

### 表单模态框

```tsx
const [visible, setVisible] = useState(false);

<Modal
  visible={visible}
  title="用户信息"
  onOk={() => {
    console.log(formData);
    setVisible(false);
  }}
>
  <VStack gap="24px">
    <VStack gap="8px">
      <Text text="姓名" styles={{ fontWeight: 500 }} />
      <Input
        value={formData.name}
        onChange={(v) => setFormData({ ...formData, name: v })}
        placeholder="请输入姓名"
      />
    </VStack>
    
    <VStack gap="8px">
      <Text text="邮箱" styles={{ fontWeight: 500 }} />
      <Input
        type="email"
        value={formData.email}
        onChange={(v) => setFormData({ ...formData, email: v })}
        placeholder="请输入邮箱"
      />
    </VStack>
  </VStack>
</Modal>
```

---

## 📝 注意事项

1. **所有组件都支持 A2UI 协议**
   - 支持 `id` 属性用于节点识别
   - 支持 `styles` 属性用于自定义样式
   - 支持 `action` 配置用于事件处理

2. **样式覆盖**
   - 所有组件都接受 `styles` 属性用于自定义样式
   - 样式会合并到组件的基础样式上

3. **事件处理**
   - 按钮和列表项支持 `onClick` 事件
   - 所有事件都可以通过 A2UI 的事件系统触发

4. **响应式支持**
   - Grid 组件支持响应式布局
   - 在移动端会自动调整列数

---

## 🔗 相关资源

- [A2UI React 基础组件文档](./README.md)
- [A2UI 协议规范](../../specification/v0_8/docs/a2ui_protocol.md)
- [使用示例代码](./src/examples/NewComponentsExample.tsx)

---

**最后更新**: 2026-05-09  
**版本**: 1.1.0
