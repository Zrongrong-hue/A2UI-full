/**
 * A2UI React 使用示例
 * 
 * 这个文件展示了如何使用 a2ui-react 渲染引擎
 */

import React from 'react';
import { A2UIRenderer, createComponentRegistry } from './index';
import type { RenderTreeNode } from 'a2ui-core';

/**
 * 示例 1: 基础使用
 */
export function BasicExample() {
  // 模拟渲染树数据
  const rootNode: RenderTreeNode = {
    id: 'root',
    componentName: 'Column',
    props: {},
    children: [
      {
        id: 'title',
        componentName: 'Text',
        props: {
          text: { literalString: '欢迎使用 A2UI!' },
          usageHint: 'heading',
        },
        children: [],
        parentId: 'root',
        nodeType: 'text',
        surfaceId: 'example',
        protocol: '{}',
        eventHandlers: {},
      },
      {
        id: 'button',
        componentName: 'Button',
        props: {
          action: {
            name: 'click',
            context: [{ key: 'action', valueString: 'greet' }],
          },
        },
        children: [
          {
            id: 'button-text',
            componentName: 'Text',
            props: { text: { literalString: '点击我' } },
            children: [],
            parentId: 'button',
            nodeType: 'text',
            surfaceId: 'example',
            protocol: '{}',
            eventHandlers: {},
          },
        ],
        parentId: 'root',
        nodeType: 'native',
        surfaceId: 'example',
        protocol: '{}',
        eventHandlers: {},
      },
    ],
    parentId: null,
    nodeType: 'container',
    surfaceId: 'example',
    protocol: '{}',
    eventHandlers: {},
  };

  const nodeMap = new Map([
    ['root', rootNode],
    ['title', rootNode.children[0]],
    ['button', rootNode.children[1]],
  ]);

  const handleAction = (actionName: string, context?: any[]) => {
    console.log('Action triggered:', actionName, context);
    alert(`动作：${actionName}`);
  };

  return (
    <div style={{ padding: '20px' }}>
      <h2>示例 1: 基础使用</h2>
      <A2UIRenderer
        root={rootNode}
        nodeMap={nodeMap}
        onAction={handleAction}
        debug={true}
      />
    </div>
  );
}

/**
 * 示例 2: 自定义组件
 */
export function CustomComponentExample() {
  // 创建自定义组件
  const CustomCard = ({ children, title }: { children: React.ReactNode; title: string }) => (
    <div
      style={{
        border: '2px solid #007bff',
        borderRadius: '8px',
        padding: '16px',
        margin: '8px',
        backgroundColor: '#f8f9fa',
      }}
    >
      <h3 style={{ margin: '0 0 12px 0', color: '#007bff' }}>{title}</h3>
      {children}
    </div>
  );

  // 注册自定义组件
  const registry = createComponentRegistry();
  registry.register('Card', CustomCard);

  const rootNode: RenderTreeNode = {
    id: 'root',
    componentName: 'Card',
    props: { title: '自定义卡片' },
    children: [
      {
        id: 'content',
        componentName: 'Text',
        props: { text: { literalString: '这是自定义组件的内容' } },
        children: [],
        parentId: 'root',
        nodeType: 'text',
        surfaceId: 'custom',
        protocol: '{}',
        eventHandlers: {},
      },
    ],
    parentId: null,
    nodeType: 'container',
    surfaceId: 'custom',
    protocol: '{}',
    eventHandlers: {},
  };

  const nodeMap = new Map([
    ['root', rootNode],
    ['content', rootNode.children[0]],
  ]);

  return (
    <div style={{ padding: '20px' }}>
      <h2>示例 2: 自定义组件</h2>
      <A2UIRenderer root={rootNode} nodeMap={nodeMap} registry={registry} />
    </div>
  );
}

/**
 * 示例 3: 复杂布局
 */
export function ComplexLayoutExample() {
  const rootNode: RenderTreeNode = {
    id: 'root',
    componentName: 'Column',
    props: {
      styles: { padding: '16px', gap: '16px' },
    },
    children: [
      {
        id: 'header',
        componentName: 'Text',
        props: {
          text: { literalString: '复杂布局示例' },
          usageHint: 'heading',
          styles: { color: '#333' },
        },
        children: [],
        parentId: 'root',
        nodeType: 'text',
        surfaceId: 'layout',
        protocol: '{}',
        eventHandlers: {},
      },
      {
        id: 'row1',
        componentName: 'Row',
        props: {
          align: 'center',
          justify: 'between',
          styles: { backgroundColor: '#e9ecef', padding: '12px', borderRadius: '4px' },
        },
        children: [
          {
            id: 'text1',
            componentName: 'Text',
            props: { text: { literalString: '左侧内容' } },
            children: [],
            parentId: 'row1',
            nodeType: 'text',
            surfaceId: 'layout',
            protocol: '{}',
            eventHandlers: {},
          },
          {
            id: 'text2',
            componentName: 'Text',
            props: { text: { literalString: '右侧内容' } },
            children: [],
            parentId: 'row1',
            nodeType: 'text',
            surfaceId: 'layout',
            protocol: '{}',
            eventHandlers: {},
          },
        ],
        parentId: 'root',
        nodeType: 'container',
        surfaceId: 'layout',
        protocol: '{}',
        eventHandlers: {},
      },
    ],
    parentId: null,
    nodeType: 'container',
    surfaceId: 'layout',
    protocol: '{}',
    eventHandlers: {},
  };

  const nodeMap = new Map([
    ['root', rootNode],
    ['header', rootNode.children[0]],
    ['row1', rootNode.children[1]],
    ['text1', rootNode.children[1].children[0]],
    ['text2', rootNode.children[1].children[1]],
  ]);

  return (
    <div style={{ padding: '20px' }}>
      <h2>示例 3: 复杂布局</h2>
      <A2UIRenderer root={rootNode} nodeMap={nodeMap} />
    </div>
  );
}

/**
 * 示例集合组件
 */
export const A2UIExamples: React.FC = () => {
  return (
    <div>
      <BasicExample />
      <CustomComponentExample />
      <ComplexLayoutExample />
    </div>
  );
};

export default A2UIExamples;
