/**
 * A2UI React - 新增组件使用示例
 */

import React from 'react';
import {
  List,
  ListItem,
  Grid,
  GridItem,
  Card,
  CardHeader,
  CardMeta,
  Input,
  Modal,
  Stack,
  HStack,
  VStack,
  Spacer,
  Image,
  Avatar,
  AvatarGroup,
  Text,
  Button,
  Row,
  Column,
} from 'a2ui-react';

/**
 * 1. List 和 ListItem 使用示例
 */
export const ListExample = () => {
  return (
    <div>
      {/* 基本列表 */}
      <List type="unordered">
        <ListItem>列表项 1</ListItem>
        <ListItem>列表项 2</ListItem>
        <ListItem>列表项 3</ListItem>
      </List>

      {/* 带分隔线的列表 */}
      <List divider>
        <ListItem>
          <Text text="项目 1" />
        </ListItem>
        <ListItem>
          <Text text="项目 2" />
        </ListItem>
        <ListItem>
          <Text text="项目 3" />
        </ListItem>
      </List>

      {/* 带图标和右侧元素的列表 */}
      <List divider>
        <ListItem
          leftIcon={<Avatar size="small" alt="A" />}
          rightElement={<Text text="12:00" />}
        >
          <Text text="消息标题 1" />
        </ListItem>
        <ListItem
          leftIcon={<Avatar size="small" alt="B" />}
          rightElement={<Text text="昨天" />}
        >
          <Text text="消息标题 2" />
        </ListItem>
      </List>
    </div>
  );
};

/**
 * 2. Grid 和 GridItem 使用示例
 */
export const GridExample = () => {
  return (
    <div>
      {/* 基本网格 */}
      <Grid columns={3} gap="16px">
        <GridItem>
          <Card title="卡片 1">内容 1</Card>
        </GridItem>
        <GridItem>
          <Card title="卡片 2">内容 2</Card>
        </GridItem>
        <GridItem>
          <Card title="卡片 3">内容 3</Card>
        </GridItem>
        <GridItem>
          <Card title="卡片 4">内容 4</Card>
        </GridItem>
        <GridItem>
          <Card title="卡片 5">内容 5</Card>
        </GridItem>
        <GridItem>
          <Card title="卡片 6">内容 6</Card>
        </GridItem>
      </Grid>

      {/* 跨列布局 */}
      <Grid columns={4} gap="16px">
        <GridItem colspan={2}>
          <Card title="跨 2 列">这个卡片跨越 2 列</Card>
        </GridItem>
        <GridItem>
          <Card title="卡片 1">普通卡片</Card>
        </GridItem>
        <GridItem>
          <Card title="卡片 2">普通卡片</Card>
        </GridItem>
      </Grid>

      {/* 响应式网格 */}
      <Grid columns={4} responsive gap="16px">
        {[...Array(8)].map((_, i) => (
          <GridItem key={i}>
            <Card title={`响应式卡片 ${i + 1}`}>内容</Card>
          </GridItem>
        ))}
      </Grid>
    </div>
  );
};

/**
 * 3. Card 使用示例
 */
export const CardExample = () => {
  return (
    <div>
      {/* 基本卡片 */}
      <Card
        title="卡片标题"
        subtitle="卡片副标题"
        actions={
          <>
            <Button>操作 1</Button>
            <Button>操作 2</Button>
          </>
        }
      >
        <Text text="这是卡片内容" />
      </Card>

      {/* 带封面的卡片 */}
      <Card
        cover={
          <Image
            src="https://via.placeholder.com/400x200"
            alt="封面"
            height={200}
          />
        }
        title="带封面的卡片"
      >
        <Text text="卡片内容描述..." />
      </Card>

      {/* 带 CardMeta 的卡片 */}
      <Card>
        <CardMeta
          avatar={<Avatar size="large" alt="用户" />}
          title="用户名"
          description="用户描述信息"
        />
        <div style={{ marginTop: '16px' }}>
          <Text text="卡片正文内容..." />
        </div>
      </Card>

      {/* 不同变体的卡片 */}
      <Stack direction="horizontal" gap="16px">
        <Card variant="elevated" title="阴影卡片">
          <Text text="elevated 变体" />
        </Card>
        <Card variant="outlined" title="边框卡片">
          <Text text="outlined 变体" />
        </Card>
        <Card variant="filled" title="填充卡片">
          <Text text="filled 变体" />
        </Card>
      </Stack>

      {/* 可点击的卡片 */}
      <Card
        hoverable
        onClick={() => console.log('卡片被点击')}
        title="可点击卡片"
      >
        <Text text="鼠标悬停时有提升效果" />
      </Card>
    </div>
  );
};

/**
 * 4. Input 使用示例
 */
export const InputExample = () => {
  return (
    <VStack gap="16px">
      {/* 基本输入框 */}
      <Input placeholder="请输入内容" />

      {/* 带前缀后缀 */}
      <Input
        prefix={<span>￥</span>}
        suffix={<span>元</span>}
        placeholder="输入金额"
      />

      {/* 可清除 */}
      <Input allowClear placeholder="可清除的输入框" />

      {/* 密码输入框 */}
      <Input type="password" placeholder="请输入密码" />

      {/* 文本域 */}
      <Input type="textarea" rows={4} placeholder="多行文本" />

      {/* 不同尺寸 */}
      <Stack direction="horizontal" gap="16px">
        <Input size="small" placeholder="小尺寸" />
        <Input size="middle" placeholder="中尺寸" />
        <Input size="large" placeholder="大尺寸" />
      </Stack>

      {/* 不同状态 */}
      <Stack direction="horizontal" gap="16px">
        <Input status="success" placeholder="成功状态" />
        <Input status="warning" placeholder="警告状态" />
        <Input status="error" placeholder="错误状态" />
      </Stack>

      {/* 禁用状态 */}
      <Input disabled placeholder="禁用状态" />

      {/* 带错误信息 */}
      <Input
        status="error"
        error="请输入有效的邮箱地址"
        placeholder="邮箱"
        type="email"
      />
    </VStack>
  );
};

/**
 * 5. Modal 使用示例
 */
export const ModalExample = () => {
  const [visible1, setVisible1] = React.useState(false);
  const [visible2, setVisible2] = React.useState(false);
  const [loading, setLoading] = React.useState(false);

  return (
    <div>
      {/* 基本模态框 */}
      <Button onClick={() => setVisible1(true)}>打开模态框</Button>
      <Modal
        visible={visible1}
        title="基本模态框"
        onOk={() => setVisible1(false)}
        onCancel={() => setVisible1(false)}
      >
        <Text text="这是模态框内容" />
      </Modal>

      {/* 带加载状态的模态框 */}
      <Button onClick={() => setVisible2(true)}>带加载的模态框</Button>
      <Modal
        visible={visible2}
        title="异步确认"
        confirmLoading={loading}
        onOk={async () => {
          setLoading(true);
          await new Promise((resolve) => setTimeout(resolve, 2000));
          setLoading(false);
          setVisible2(false);
        }}
        onCancel={() => setVisible2(false)}
      >
        <Text text="点击确定后会 loading 2 秒" />
      </Modal>

      {/* 不同变体的按钮 */}
      <Modal
        visible={false}
        title="危险操作"
        okType="danger"
        okText="删除"
        cancelText="取消"
      >
        <Text text="确认要删除吗？" />
      </Modal>
    </div>
  );
};

/**
 * 6. Stack 使用示例
 */
export const StackExample = () => {
  return (
    <div>
      {/* 水平堆叠 */}
      <HStack gap="16px" align="center">
        <Avatar alt="A" />
        <Text text="用户名" />
        <Button>关注</Button>
      </HStack>

      {/* 垂直堆叠 */}
      <VStack gap="16px" align="center">
        <Text text="标题" />
        <Text text="描述内容" />
        <Button>操作</Button>
      </VStack>

      {/* 带间距的堆叠 */}
      <Stack direction="horizontal" gap="24px" justify="between">
        <Text text="左侧内容" />
        <Text text="中间内容" />
        <Text text="右侧内容" />
      </Stack>

      {/* 使用 Spacer */}
      <HStack align="center">
        <Text text="左侧" />
        <Spacer size="auto" />
        <Text text="右侧" />
      </HStack>

      {/* 换行堆叠 */}
      <Stack direction="horizontal" gap="8px" wrap>
        {[...Array(10)].map((_, i) => (
          <Button key={i}>按钮{i + 1}</Button>
        ))}
      </Stack>
    </div>
  );
};

/**
 * 7. Image 使用示例
 */
export const ImageExample = () => {
  return (
    <div>
      {/* 基本图片 */}
      <Image
        src="https://via.placeholder.com/300x200"
        alt="示例图片"
        width={300}
        height={200}
      />

      {/* 圆形图片 */}
      <Image
        src="https://via.placeholder.com/100"
        alt="圆形"
        width={100}
        height={100}
        circular
      />

      {/* 圆角图片 */}
      <Image
        src="https://via.placeholder.com/200"
        alt="圆角"
        width={200}
        height={200}
        rounded
      />

      {/* 可预览 */}
      <Image
        src="https://via.placeholder.com/400x300"
        alt="可预览"
        width={400}
        height={300}
        preview
      />

      {/* 带占位图 */}
      <Image
        src="https://via.placeholder.com/300"
        alt="加载中"
        width={300}
        height={200}
        placeholder={<div>加载中...</div>}
        lazy
      />
    </div>
  );
};

/**
 * 8. Avatar 使用示例
 */
export const AvatarExample = () => {
  return (
    <div>
      {/* 基本头像 */}
      <Avatar alt="用户" />

      {/* 带头像图片 */}
      <Avatar
        src="https://via.placeholder.com/100"
        alt="头像"
      />

      {/* 带图标 */}
      <Avatar
        icon={<span>👤</span>}
        alt="图标头像"
      />

      {/* 不同尺寸 */}
      <HStack gap="16px" align="center">
        <Avatar size="small" alt="小" />
        <Avatar size="middle" alt="中" />
        <Avatar size="large" alt="大" />
      </HStack>

      {/* 不同形状 */}
      <HStack gap="16px" align="center">
        <Avatar shape="circle" alt="圆形" />
        <Avatar shape="square" alt="方形" />
      </HStack>

      {/* 头像组 */}
      <AvatarGroup max={3}>
        <Avatar src="https://via.placeholder.com/40" alt="用户 1" />
        <Avatar src="https://via.placeholder.com/40" alt="用户 2" />
        <Avatar src="https://via.placeholder.com/40" alt="用户 3" />
        <Avatar src="https://via.placeholder.com/40" alt="用户 4" />
        <Avatar src="https://via.placeholder.com/40" alt="用户 5" />
      </AvatarGroup>
    </div>
  );
};

/**
 * 9. 综合使用示例 - 用户卡片
 */
export const UserCardExample = () => {
  return (
    <Card
      hoverable
      cover={
        <Image
          src="https://via.placeholder.com/400x150"
          alt="封面"
          height={150}
        />
      }
    >
      <VStack gap="16px" align="center">
        <Avatar
          src="https://via.placeholder.com/80"
          alt="用户头像"
          size={80}
          style={{ marginTop: '-40px' }}
        />
        <VStack gap="4px" align="center">
          <Text text="张三" styles={{ fontSize: '18px', fontWeight: 600 }} />
          <Text text="前端工程师" styles={{ color: '#8c8c8c' }} />
        </VStack>

        <HStack gap="12px">
          <Button>关注</Button>
          <Button variant="outlined">私信</Button>
        </HStack>

        <List divider>
          <ListItem>
            <Text text="📍 北京" />
          </ListItem>
          <ListItem>
            <Text text="💼 某某科技公司" />
          </ListItem>
          <ListItem>
            <Text text="🎓 某某大学" />
          </ListItem>
        </List>
      </VStack>
    </Card>
  );
};

/**
 * 10. 综合使用示例 - 产品列表
 */
export const ProductListExample = () => {
  const products = [
    { id: 1, name: '产品 1', price: 99, image: 'https://via.placeholder.com/200' },
    { id: 2, name: '产品 2', price: 199, image: 'https://via.placeholder.com/200' },
    { id: 3, name: '产品 3', price: 299, image: 'https://via.placeholder.com/200' },
    { id: 4, name: '产品 4', price: 399, image: 'https://via.placeholder.com/200' },
  ];

  return (
    <Grid columns={2} gap="16px">
      {products.map((product) => (
        <GridItem key={product.id}>
          <Card
            hoverable
            cover={
              <Image
                src={product.image}
                alt={product.name}
                height={200}
              />
            }
            title={product.name}
            actions={
              <HStack justify="between" align="center">
                <Text text={`￥${product.price}`} styles={{ color: '#ff4d4f', fontWeight: 600 }} />
                <Button size="small">购买</Button>
              </HStack>
            }
          />
        </GridItem>
      ))}
    </Grid>
  );
};

/**
 * 11. 综合使用示例 - 表单模态框
 */
export const FormModalExample = () => {
  const [visible, setVisible] = React.useState(false);
  const [formData, setFormData] = React.useState({ name: '', email: '' });

  return (
    <div>
      <Button onClick={() => setVisible(true)}>打开表单</Button>

      <Modal
        visible={visible}
        title="用户信息"
        width={600}
        onOk={() => {
          console.log('表单数据:', formData);
          setVisible(false);
        }}
        onCancel={() => setVisible(false)}
      >
        <VStack gap="24px">
          <VStack gap="8px">
            <Text text="姓名" styles={{ fontWeight: 500 }} />
            <Input
              value={formData.name}
              onChange={(value) => setFormData({ ...formData, name: value })}
              placeholder="请输入姓名"
            />
          </VStack>

          <VStack gap="8px">
            <Text text="邮箱" styles={{ fontWeight: 500 }} />
            <Input
              type="email"
              value={formData.email}
              onChange={(value) => setFormData({ ...formData, email: value })}
              placeholder="请输入邮箱"
            />
          </VStack>
        </VStack>
      </Modal>
    </div>
  );
};
