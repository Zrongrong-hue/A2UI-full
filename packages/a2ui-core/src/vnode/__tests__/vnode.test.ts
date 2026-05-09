import { describe, it } from 'mocha';
import { expect } from 'chai';
import {
  componentToVNode,
  createVNodeMap,
  createVNodeManager,
  vnodeToComponent,
  VNodeType,
  type VNode,
} from '../index';
import type { Component } from '../../parser';

describe('VNode 模块测试', () => {
  // 测试数据
  const mockComponents: Component[] = [
    {
      id: 'root-node',
      component: {
        Column: {
          children: {
            explicitList: ['text-node', 'button-node'],
          },
          styles: { padding: '20px' },
        },
      },
      weight: 1,
    },
    {
      id: 'text-node',
      component: {
        Text: {
          text: { literalString: 'Hello, A2UI!' },
          usageHint: 'heading',
        },
      },
    },
    {
      id: 'button-node',
      component: {
        Button: {
          child: 'button-text',
          action: {
            name: 'click_button',
            context: [{ key: 'action', valueString: 'submit' }],
          },
        },
      },
    },
    {
      id: 'button-text',
      component: {
        Text: {
          text: { literalString: 'Click Me' },
        },
      },
    },
  ];

  describe('componentToVNode', () => {
    it('应该正确转换 Column 容器组件', () => {
      const component = mockComponents[0];
      const vnode = componentToVNode(component, 'test-surface');

      expect(vnode.id).to.equal('root-node');
      expect(vnode.nodeType).to.equal(VNodeType.CONTAINER);
      expect(vnode.componentName).to.equal('Column');
      expect(vnode.children).to.deep.equal(['text-node', 'button-node']);
      expect(vnode.parentId).to.be.null;
      expect(vnode.surfaceId).to.equal('test-surface');
      expect(vnode.weight).to.equal(1);
    });

    it('应该正确转换 Text 文本组件', () => {
      const component = mockComponents[1];
      const vnode = componentToVNode(component, 'test-surface');

      expect(vnode.id).to.equal('text-node');
      expect(vnode.nodeType).to.equal(VNodeType.TEXT);
      expect(vnode.componentName).to.equal('Text');
      expect(vnode.props.text.literalString).to.equal('Hello, A2UI!');
      expect(vnode.children).to.be.empty;
    });

    it('应该正确转换 Button 组件并提取事件处理器', () => {
      const component = mockComponents[2];
      const vnode = componentToVNode(component, 'test-surface');

      expect(vnode.id).to.equal('button-node');
      expect(vnode.componentName).to.equal('Button');
      expect(vnode.children).to.deep.equal(['button-text']);
      expect(vnode.eventHandlers).to.have.property('click_button');
    });

    it('应该包含协议数据', () => {
      const component = mockComponents[1];
      const vnode = componentToVNode(component, 'test-surface');

      expect(vnode.protocol).to.include('text-node');
      expect(vnode.protocol).to.include('Text');
    });
  });

  describe('createVNodeMap', () => {
    it('应该从组件数组创建 VNode 映射', () => {
      const vnodeMap = createVNodeMap(mockComponents, 'test-surface');

      expect(vnodeMap.size).to.equal(4);
      expect(vnodeMap.has('root-node')).to.be.true;
      expect(vnodeMap.has('text-node')).to.be.true;
      expect(vnodeMap.has('button-node')).to.be.true;
      expect(vnodeMap.has('button-text')).to.be.true;
    });

    it('应该正确设置所有 VNode 的 surfaceId', () => {
      const vnodeMap = createVNodeMap(mockComponents, 'my-surface');

      for (const vnode of vnodeMap.values()) {
        expect(vnode.surfaceId).to.equal('my-surface');
      }
    });
  });

  describe('createVNodeManager', () => {
    let manager: ReturnType<typeof createVNodeManager>;

    beforeEach(() => {
      manager = createVNodeManager();
    });

    it('应该创建空的 VNodeManager', () => {
      expect(manager.getAllNodes().size).to.equal(0);
    });

    it('应该能够添加和获取节点', () => {
      const testNode: VNode = {
        id: 'test-1',
        nodeType: VNodeType.TEXT,
        componentName: 'Text',
        props: { text: { literalString: 'Test' } },
        children: [],
        parentId: null,
        surfaceId: 'surface-1',
        protocol: '{}',
        eventHandlers: {},
      };

      manager.addNode(testNode);
      const retrieved = manager.getNode('test-1');

      expect(retrieved).to.exist;
      expect(retrieved?.id).to.equal('test-1');
      expect(retrieved?.componentName).to.equal('Text');
    });

    it('应该能够更新节点', () => {
      const testNode: VNode = {
        id: 'test-2',
        nodeType: VNodeType.TEXT,
        componentName: 'Text',
        props: {},
        children: [],
        parentId: null,
        surfaceId: 'surface-1',
        protocol: '{}',
        eventHandlers: {},
      };

      manager.addNode(testNode);
      manager.updateNode('test-2', { parentId: 'parent-1' });

      const updated = manager.getNode('test-2');
      expect(updated?.parentId).to.equal('parent-1');
    });

    it('应该能够移除节点', () => {
      const testNode: VNode = {
        id: 'test-3',
        nodeType: VNodeType.TEXT,
        componentName: 'Text',
        props: {},
        children: [],
        parentId: null,
        surfaceId: 'surface-1',
        protocol: '{}',
        eventHandlers: {},
      };

      manager.addNode(testNode);
      expect(manager.getNode('test-3')).to.exist;

      manager.removeNode('test-3');
      expect(manager.getNode('test-3')).to.be.undefined;
    });

    it('应该能够获取子节点', () => {
      const parentNode: VNode = {
        id: 'parent',
        nodeType: VNodeType.CONTAINER,
        componentName: 'Column',
        props: {},
        children: ['child1', 'child2'],
        parentId: null,
        surfaceId: 'surface-1',
        protocol: '{}',
        eventHandlers: {},
      };

      const child1Node: VNode = {
        id: 'child1',
        nodeType: VNodeType.TEXT,
        componentName: 'Text',
        props: {},
        children: [],
        parentId: 'parent',
        surfaceId: 'surface-1',
        protocol: '{}',
        eventHandlers: {},
      };

      const child2Node: VNode = {
        id: 'child2',
        nodeType: VNodeType.TEXT,
        componentName: 'Text',
        props: {},
        children: [],
        parentId: 'parent',
        surfaceId: 'surface-1',
        protocol: '{}',
        eventHandlers: {},
      };

      manager.addNode(parentNode);
      manager.addNode(child1Node);
      manager.addNode(child2Node);

      const children = manager.getChildren('parent');
      expect(children.length).to.equal(2);
      expect(children.map((c) => c.id)).to.include('child1');
      expect(children.map((c) => c.id)).to.include('child2');
    });

    it('应该能够获取父节点', () => {
      const parentNode: VNode = {
        id: 'parent',
        nodeType: VNodeType.CONTAINER,
        componentName: 'Column',
        props: {},
        children: ['child'],
        parentId: null,
        surfaceId: 'surface-1',
        protocol: '{}',
        eventHandlers: {},
      };

      const childNode: VNode = {
        id: 'child',
        nodeType: VNodeType.TEXT,
        componentName: 'Text',
        props: {},
        children: [],
        parentId: 'parent',
        surfaceId: 'surface-1',
        protocol: '{}',
        eventHandlers: {},
      };

      manager.addNode(parentNode);
      manager.addNode(childNode);

      const parent = manager.getParent('child');
      expect(parent).to.exist;
      expect(parent?.id).to.equal('parent');
    });

    it('应该能够按 Surface 获取节点', () => {
      const node1: VNode = {
        id: 'node1',
        nodeType: VNodeType.TEXT,
        componentName: 'Text',
        props: {},
        children: [],
        parentId: null,
        surfaceId: 'surface-1',
        protocol: '{}',
        eventHandlers: {},
      };

      const node2: VNode = {
        id: 'node2',
        nodeType: VNodeType.TEXT,
        componentName: 'Text',
        props: {},
        children: [],
        parentId: null,
        surfaceId: 'surface-2',
        protocol: '{}',
        eventHandlers: {},
      };

      manager.addNode(node1);
      manager.addNode(node2);

      const surface1Nodes = manager.getNodesBySurface('surface-1');
      expect(surface1Nodes.length).to.equal(1);
      expect(surface1Nodes[0].id).to.equal('node1');
    });

    it('应该能够清空所有节点', () => {
      manager.addNode({
        id: 'test',
        nodeType: VNodeType.TEXT,
        componentName: 'Text',
        props: {},
        children: [],
        parentId: null,
        surfaceId: 'surface-1',
        protocol: '{}',
        eventHandlers: {},
      });

      expect(manager.getAllNodes().size).to.equal(1);
      manager.clear();
      expect(manager.getAllNodes().size).to.equal(0);
    });
  });

  describe('vnodeToComponent', () => {
    it('应该将 VNode 转换回 Component 格式', () => {
      const vnode: VNode = {
        id: 'test-component',
        nodeType: VNodeType.TEXT,
        componentName: 'Text',
        props: { text: { literalString: 'Test' } },
        children: [],
        parentId: null,
        surfaceId: 'surface-1',
        protocol: '{}',
        weight: 2,
        eventHandlers: {},
      };

      const component = vnodeToComponent(vnode);

      expect(component.id).to.equal('test-component');
      expect(component.component).to.have.property('Text');
      expect(component.component.Text.text.literalString).to.equal('Test');
      expect(component.weight).to.equal(2);
    });
  });

  describe('节点类型判断', () => {
    it('应该正确识别容器组件类型', () => {
      const containerComponent: Component = {
        id: 'container',
        component: {
          Row: {
            children: { explicitList: [] },
          },
        },
      };

      const vnode = componentToVNode(containerComponent, 'test');
      expect(vnode.nodeType).to.equal(VNodeType.CONTAINER);
    });

    it('应该正确识别文本组件类型', () => {
      const textComponent: Component = {
        id: 'text',
        component: {
          Label: {
            text: { literalString: 'Label' },
          },
        },
      };

      const vnode = componentToVNode(textComponent, 'test');
      expect(vnode.nodeType).to.equal(VNodeType.TEXT);
    });

    it('应该将未知类型识别为 native', () => {
      const customComponent: Component = {
        id: 'custom',
        component: {
          CustomComponent: {
            value: 'test',
          },
        },
      };

      const vnode = componentToVNode(customComponent, 'test');
      expect(vnode.nodeType).to.equal(VNodeType.NATIVE);
    });
  });
});
