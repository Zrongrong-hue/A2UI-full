import { describe, it } from 'mocha';
import { expect } from 'chai';
import {
  createTreeBuilder,
  traverseTree,
  findNodeInTree,
  getTreeDepth,
  getNodeCount,
  type RenderTreeNode,
} from '../index';
import { createVNodeManager, VNodeType } from '../../vnode';
import type { BeginRenderingMessage, SurfaceUpdateMessage } from '../../parser';

describe('TreeBuilder 模块测试', () => {
  describe('buildFromSurfaceUpdate', () => {
    it('应该从 surfaceUpdate 消息构建 VNodes', () => {
      const surfaceUpdateMessage: SurfaceUpdateMessage = {
        type: 'surfaceUpdate',
        surfaceId: 'test-surface',
        components: [
          {
            id: 'root',
            component: {
              Column: {
                children: { explicitList: ['child1', 'child2'] },
              },
            },
          },
          {
            id: 'child1',
            component: {
              Text: {
                text: { literalString: 'Child 1' },
              },
            },
          },
          {
            id: 'child2',
            component: {
              Text: {
                text: { literalString: 'Child 2' },
              },
            },
          },
        ],
      };

      const vnodeManager = createVNodeManager();
      const treeBuilder = createTreeBuilder();

      const vnodeMap = treeBuilder.buildFromSurfaceUpdate(
        surfaceUpdateMessage,
        vnodeManager
      );

      expect(vnodeMap.size).to.equal(3);
      expect(vnodeManager.getNode('root')).to.exist;
      expect(vnodeManager.getNode('child1')).to.exist;
      expect(vnodeManager.getNode('child2')).to.exist;
    });

    it('应该正确设置节点类型', () => {
      const surfaceUpdateMessage: SurfaceUpdateMessage = {
        type: 'surfaceUpdate',
        surfaceId: 'test-surface',
        components: [
          {
            id: 'container',
            component: {
              Row: { children: { explicitList: [] } },
            },
          },
          {
            id: 'text',
            component: {
              Text: { text: { literalString: 'Text' } },
            },
          },
        ],
      };

      const vnodeManager = createVNodeManager();
      const treeBuilder = createTreeBuilder();

      treeBuilder.buildFromSurfaceUpdate(surfaceUpdateMessage, vnodeManager);

      const containerNode = vnodeManager.getNode('container');
      const textNode = vnodeManager.getNode('text');

      expect(containerNode?.nodeType).to.equal(VNodeType.CONTAINER);
      expect(textNode?.nodeType).to.equal(VNodeType.TEXT);
    });
  });

  describe('buildTree', () => {
    it('应该成功构建渲染树', () => {
      const vnodeManager = createVNodeManager();
      const treeBuilder = createTreeBuilder();

      // 先构建 VNodes
      const surfaceUpdateMessage: SurfaceUpdateMessage = {
        type: 'surfaceUpdate',
        surfaceId: 'test-surface',
        components: [
          {
            id: 'root',
            component: {
              Column: {
                children: { explicitList: ['child1', 'child2'] },
              },
            },
          },
          {
            id: 'child1',
            component: {
              Text: { text: { literalString: 'First' } },
            },
          },
          {
            id: 'child2',
            component: {
              Text: { text: { literalString: 'Second' } },
            },
          },
        ],
      };

      treeBuilder.buildFromSurfaceUpdate(surfaceUpdateMessage, vnodeManager);

      // 构建树
      const beginRenderingMessage: BeginRenderingMessage = {
        type: 'beginRendering',
        surfaceId: 'test-surface',
        root: 'root',
      };

      const result = treeBuilder.buildTree(vnodeManager, beginRenderingMessage);

      expect(result.success).to.be.true;
      expect(result.errors).to.be.empty;
      expect(result.root).to.exist;
      expect(result.root?.id).to.equal('root');
      expect(result.root?.children.length).to.equal(2);
    });

    it('应该在根节点不存在时返回错误', () => {
      const vnodeManager = createVNodeManager();
      const treeBuilder = createTreeBuilder();

      const beginRenderingMessage: BeginRenderingMessage = {
        type: 'beginRendering',
        surfaceId: 'test-surface',
        root: 'non-existent-root',
      };

      const result = treeBuilder.buildTree(vnodeManager, beginRenderingMessage);

      expect(result.success).to.be.false;
      expect(result.errors).to.have.lengthOf(1);
      expect(result.errors[0].type).to.equal('INVALID_ROOT');
    });

    it('应该正确设置父子关系', () => {
      const vnodeManager = createVNodeManager();
      const treeBuilder = createTreeBuilder();

      const surfaceUpdateMessage: SurfaceUpdateMessage = {
        type: 'surfaceUpdate',
        surfaceId: 'test-surface',
        components: [
          {
            id: 'grandparent',
            component: {
              Column: { children: { explicitList: ['parent'] } },
            },
          },
          {
            id: 'parent',
            component: {
              Row: { children: { explicitList: ['child'] } },
            },
          },
          {
            id: 'child',
            component: {
              Text: { text: { literalString: 'Child' } },
            },
          },
        ],
      };

      treeBuilder.buildFromSurfaceUpdate(surfaceUpdateMessage, vnodeManager);

      const beginRenderingMessage: BeginRenderingMessage = {
        type: 'beginRendering',
        surfaceId: 'test-surface',
        root: 'grandparent',
      };

      const result = treeBuilder.buildTree(vnodeManager, beginRenderingMessage);

      expect(result.success).to.be.true;
      expect(result.root?.componentName).to.equal('Column');
      expect(result.root?.children[0].componentName).to.equal('Row');
      expect(result.root?.children[0].children[0].componentName).to.equal('Text');
    });
  });

  describe('树遍历工具函数', () => {
    function createMockTree(): RenderTreeNode {
      return {
        id: 'root',
        componentName: 'Column',
        props: {},
        children: [
          {
            id: 'child1',
            componentName: 'Text',
            props: { text: 'First' },
            children: [],
            parentId: 'root',
            nodeType: 'text',
            surfaceId: 'test',
            protocol: '{}',
            eventHandlers: {},
          },
          {
            id: 'child2',
            componentName: 'Row',
            props: {},
            children: [
              {
                id: 'grandchild',
                componentName: 'Text',
                props: { text: 'Grandchild' },
                children: [],
                parentId: 'child2',
                nodeType: 'text',
                surfaceId: 'test',
                protocol: '{}',
                eventHandlers: {},
              },
            ],
            parentId: 'root',
            nodeType: 'container',
            surfaceId: 'test',
            protocol: '{}',
            eventHandlers: {},
          },
        ],
        parentId: null,
        nodeType: 'container',
        surfaceId: 'test',
        protocol: '{}',
        eventHandlers: {},
      };
    }

    describe('traverseTree', () => {
      it('应该遍历树中所有节点', () => {
        const root = createMockTree();
        const visitedNodes: string[] = [];

        traverseTree(root, (node) => {
          visitedNodes.push(node.id);
        });

        expect(visitedNodes).to.include('root');
        expect(visitedNodes).to.include('child1');
        expect(visitedNodes).to.include('child2');
        expect(visitedNodes).to.include('grandchild');
      });

      it('应该正确计算节点深度', () => {
        const root = createMockTree();
        const depths: Record<string, number> = {};

        traverseTree(root, (node, depth) => {
          depths[node.id] = depth;
        });

        expect(depths['root']).to.equal(0);
        expect(depths['child1']).to.equal(1);
        expect(depths['child2']).to.equal(1);
        expect(depths['grandchild']).to.equal(2);
      });
    });

    describe('findNodeInTree', () => {
      it('应该找到存在的节点', () => {
        const root = createMockTree();

        const found = findNodeInTree(root, 'grandchild');
        expect(found).to.exist;
        expect(found?.componentName).to.equal('Text');
      });

      it('应该返回 null 对于不存在的节点', () => {
        const root = createMockTree();

        const found = findNodeInTree(root, 'non-existent');
        expect(found).to.be.null;
      });

      it('应该找到根节点', () => {
        const root = createMockTree();

        const found = findNodeInTree(root, 'root');
        expect(found).to.equal(root);
      });
    });

    describe('getTreeDepth', () => {
      it('应该正确计算树的深度', () => {
        const root = createMockTree();
        const depth = getTreeDepth(root);
        expect(depth).to.equal(3); // root -> child2 -> grandchild
      });

      it('应该返回 1 对于只有根节点的树', () => {
        const singleNode: RenderTreeNode = {
          id: 'single',
          componentName: 'Text',
          props: {},
          children: [],
          parentId: null,
          nodeType: 'text',
          surfaceId: 'test',
          protocol: '{}',
          eventHandlers: {},
        };

        expect(getTreeDepth(singleNode)).to.equal(1);
      });
    });

    describe('getNodeCount', () => {
      it('应该正确计算节点总数', () => {
        const root = createMockTree();
        const count = getNodeCount(root);
        expect(count).to.equal(4); // root, child1, child2, grandchild
      });

      it('应该返回 1 对于只有根节点的树', () => {
        const singleNode: RenderTreeNode = {
          id: 'single',
          componentName: 'Text',
          props: {},
          children: [],
          parentId: null,
          nodeType: 'text',
          surfaceId: 'test',
          protocol: '{}',
          eventHandlers: {},
        };

        expect(getNodeCount(singleNode)).to.equal(1);
      });
    });
  });

  describe('treeNodeToVNode 和 vnodeToTreeNode', () => {
    it('应该能够在 RenderTreeNode 和 VNode 之间转换', () => {
      const treeBuilder = createTreeBuilder();

      const testNode: RenderTreeNode = {
        id: 'test',
        componentName: 'Text',
        props: { text: 'Test' },
        children: [],
        parentId: null,
        nodeType: 'text',
        surfaceId: 'test-surface',
        protocol: '{}',
        eventHandlers: {},
      };

      // TreeNode -> VNode -> TreeNode
      const vnode = treeBuilder.treeNodeToVNode(testNode);
      const backToTreeNode = treeBuilder.vnodeToTreeNode(vnode);

      expect(backToTreeNode.id).to.equal(testNode.id);
      expect(backToTreeNode.componentName).to.equal(testNode.componentName);
      expect(backToTreeNode.props).to.deep.equal(testNode.props);
    });
  });
});
