/**
 * A2UI 集成测试
 * 测试 vnode 和 treebuilder 模块的完整工作流程
 */

import { describe, it } from 'mocha';
import { expect } from 'chai';
import {
  parseA2UIJSONL,
  type SurfaceUpdateMessage,
  type BeginRenderingMessage,
} from '../parser';
import { createVNodeManager, VNodeType } from '../vnode';
import { createTreeBuilder, traverseTree } from '../treebuilder';

describe('VNode 和 TreeBuilder 集成测试', () => {
  it('应该完成从 JSONL 到渲染树的完整流程', () => {
    // 模拟 A2UI JSONL 消息流
    const jsonlString = `{"surfaceUpdate": {"surfaceId": "main-surface", "components": [{"id": "root-col", "component": {"Column": {"children": {"explicitList": ["title-text", "content-row"]}}}}, {"id": "title-text", "component": {"Text": {"text": {"literalString": "Welcome to A2UI!"}, "usageHint": "heading"}}}, {"id": "content-row", "component": {"Row": {"children": {"explicitList": ["btn1", "btn2"]}}}}, {"id": "btn1", "component": {"Button": {"child": "btn1-text", "action": {"name": "click", "context": [{"key": "action", "valueString": "submit"}]}}}}, {"id": "btn1-text", "component": {"Text": {"text": {"literalString": "Submit"}}}}, {"id": "btn2", "component": {"Button": {"child": "btn2-text", "action": {"name": "click", "context": [{"key": "action", "valueString": "cancel"}]}}}}, {"id": "btn2-text", "component": {"Text": {"text": {"literalString": "Cancel"}}}}]}}
{"beginRendering": {"surfaceId": "main-surface", "root": "root-col"}}`;

    // 1. 解析 JSONL 消息
    const messages = parseA2UIJSONL(jsonlString);
    expect(messages).to.have.lengthOf(2);

    const surfaceUpdateMessage = messages[0] as SurfaceUpdateMessage;
    const beginRenderingMessage = messages[1] as BeginRenderingMessage;

    expect(surfaceUpdateMessage.type).to.equal('surfaceUpdate');
    expect(beginRenderingMessage.type).to.equal('beginRendering');
    expect(surfaceUpdateMessage.components).to.have.lengthOf(7);

    // 2. 创建 VNode 管理器并构建 VNodes
    const vnodeManager = createVNodeManager();
    const treeBuilder = createTreeBuilder();

    treeBuilder.buildFromSurfaceUpdate(surfaceUpdateMessage, vnodeManager);

    // 验证 VNodes 已创建
    expect(vnodeManager.getAllNodes().size).to.equal(7);
    expect(vnodeManager.getNode('root-col')).to.exist;
    expect(vnodeManager.getNode('title-text')).to.exist;

    // 3. 构建渲染树
    const treeResult = treeBuilder.buildTree(vnodeManager, beginRenderingMessage);

    expect(treeResult.success).to.be.true;
    expect(treeResult.errors).to.be.empty;
    expect(treeResult.root).to.exist;

    // 4. 验证树结构
    const root = treeResult.root!;
    expect(root.id).to.equal('root-col');
    expect(root.componentName).to.equal('Column');
    expect(root.children).to.have.lengthOf(2); // title-text 和 content-row

    // 5. 验证子节点
    const titleNode = root.children.find((c) => c.id === 'title-text');
    expect(titleNode).to.exist;
    expect(titleNode?.componentName).to.equal('Text');
    expect(titleNode?.props.text.literalString).to.equal('Welcome to A2UI!');

    const contentRow = root.children.find((c) => c.id === 'content-row');
    expect(contentRow).to.exist;
    expect(contentRow?.componentName).to.equal('Row');
    expect(contentRow?.children).to.have.lengthOf(2); // btn1 和 btn2

    // 6. 验证按钮节点
    const btn1 = contentRow?.children.find((c) => c.id === 'btn1');
    expect(btn1).to.exist;
    expect(btn1?.componentName).to.equal('Button');
    expect(btn1?.eventHandlers).to.have.property('click');

    // 7. 验证事件处理器
    const clickContext = JSON.parse(btn1!.eventHandlers.click);
    expect(clickContext).to.deep.equal([{ key: 'action', valueString: 'submit' }]);
  });

  it('应该正确处理多层嵌套结构', () => {
    const jsonlString = `{"surfaceUpdate": {"surfaceId": "nested-surface", "components": [{"id": "level0", "component": {"Column": {"children": {"explicitList": ["level1-a", "level1-b"]}}}}, {"id": "level1-a", "component": {"Row": {"children": {"explicitList": ["level2-a1", "level2-a2"]}}}}, {"id": "level1-b", "component": {"Row": {"children": {"explicitList": ["level2-b1"]}}}}, {"id": "level2-a1", "component": {"Text": {"text": {"literalString": "A1"}}}}, {"id": "level2-a2", "component": {"Text": {"text": {"literalString": "A2"}}}}, {"id": "level2-b1", "component": {"Text": {"text": {"literalString": "B1"}}}}]}}
{"beginRendering": {"surfaceId": "nested-surface", "root": "level0"}}`;

    const messages = parseA2UIJSONL(jsonlString);
    const surfaceUpdateMessage = messages[0] as SurfaceUpdateMessage;
    const beginRenderingMessage = messages[1] as BeginRenderingMessage;

    const vnodeManager = createVNodeManager();
    const treeBuilder = createTreeBuilder();

    treeBuilder.buildFromSurfaceUpdate(surfaceUpdateMessage, vnodeManager);
    const treeResult = treeBuilder.buildTree(vnodeManager, beginRenderingMessage);

    expect(treeResult.success).to.be.true;

    // 验证树的深度
    let maxDepth = 0;
    traverseTree(treeResult.root!, (node, depth) => {
      if (depth > maxDepth) {
        maxDepth = depth;
      }
    });

    expect(maxDepth).to.equal(2); // level0 -> level1 -> level2
  });

  it('应该处理多个 Surface', () => {
    const surface1Jsonl = `{"surfaceUpdate": {"surfaceId": "surface-1", "components": [{"id": "s1-root", "component": {"Text": {"text": {"literalString": "Surface 1"}}}}]}}
{"beginRendering": {"surfaceId": "surface-1", "root": "s1-root"}}`;

    const surface2Jsonl = `{"surfaceUpdate": {"surfaceId": "surface-2", "components": [{"id": "s2-root", "component": {"Text": {"text": {"literalString": "Surface 2"}}}}]}}
{"beginRendering": {"surfaceId": "surface-2", "root": "s2-root"}}`;

    const vnodeManager = createVNodeManager();
    const treeBuilder = createTreeBuilder();

    // 处理 Surface 1
    const messages1 = parseA2UIJSONL(surface1Jsonl);
    treeBuilder.buildFromSurfaceUpdate(messages1[0] as SurfaceUpdateMessage, vnodeManager);
    const tree1 = treeBuilder.buildTree(vnodeManager, messages1[1] as BeginRenderingMessage);

    // 处理 Surface 2
    const messages2 = parseA2UIJSONL(surface2Jsonl);
    treeBuilder.buildFromSurfaceUpdate(messages2[0] as SurfaceUpdateMessage, vnodeManager);
    const tree2 = treeBuilder.buildTree(vnodeManager, messages2[1] as BeginRenderingMessage);

    // 验证两个树都成功构建
    expect(tree1.success).to.be.true;
    expect(tree2.success).to.be.true;

    // 验证节点总数
    expect(vnodeManager.getAllNodes().size).to.equal(2);

    // 验证每个 Surface 的节点
    const surface1Nodes = vnodeManager.getNodesBySurface('surface-1');
    const surface2Nodes = vnodeManager.getNodesBySurface('surface-2');

    expect(surface1Nodes).to.have.lengthOf(1);
    expect(surface2Nodes).to.have.lengthOf(1);
  });

  it('应该检测并报告错误 - 缺失根节点', () => {
    const jsonlString = `{"surfaceUpdate": {"surfaceId": "error-surface", "components": [{"id": "child-node", "component": {"Text": {"text": {"literalString": "Child"}}}}]}}
{"beginRendering": {"surfaceId": "error-surface", "root": "non-existent-root"}}`;

    const messages = parseA2UIJSONL(jsonlString);
    const surfaceUpdateMessage = messages[0] as SurfaceUpdateMessage;
    const beginRenderingMessage = messages[1] as BeginRenderingMessage;

    const vnodeManager = createVNodeManager();
    const treeBuilder = createTreeBuilder();

    treeBuilder.buildFromSurfaceUpdate(surfaceUpdateMessage, vnodeManager);
    const treeResult = treeBuilder.buildTree(vnodeManager, beginRenderingMessage);

    expect(treeResult.success).to.be.false;
    expect(treeResult.errors).to.have.lengthOf(1);
    expect(treeResult.errors[0].type).to.equal('INVALID_ROOT');
  });

  it('应该正确识别所有节点类型', () => {
    const jsonlString = `{"surfaceUpdate": {"surfaceId": "type-test", "components": [{"id": "container", "component": {"Column": {"children": {"explicitList": ["text", "button", "list"]}}}}, {"id": "text", "component": {"Text": {"text": {"literalString": "Text"}}}}, {"id": "button", "component": {"Button": {"child": "button-label"}}}, {"id": "button-label", "component": {"Text": {"text": {"literalString": "Button"}}}}, {"id": "list", "component": {"List": {"children": {"explicitList": []}}}}]}}
{"beginRendering": {"surfaceId": "type-test", "root": "container"}}`;

    const messages = parseA2UIJSONL(jsonlString);
    const surfaceUpdateMessage = messages[0] as SurfaceUpdateMessage;

    const vnodeManager = createVNodeManager();
    const treeBuilder = createTreeBuilder();

    treeBuilder.buildFromSurfaceUpdate(surfaceUpdateMessage, vnodeManager);

    // 验证节点类型
    expect(vnodeManager.getNode('container')?.nodeType).to.equal(VNodeType.CONTAINER);
    expect(vnodeManager.getNode('text')?.nodeType).to.equal(VNodeType.TEXT);
    expect(vnodeManager.getNode('button')?.nodeType).to.equal(VNodeType.NATIVE);
    expect(vnodeManager.getNode('list')?.nodeType).to.equal(VNodeType.CONTAINER);
  });

  it('应该支持树遍历和查找操作', () => {
    const jsonlString = `{"surfaceUpdate": {"surfaceId": "traverse-test", "components": [{"id": "root", "component": {"Column": {"children": {"explicitList": ["child1", "child2"]}}}}, {"id": "child1", "component": {"Text": {"text": {"literalString": "First"}}}}, {"id": "child2", "component": {"Row": {"children": {"explicitList": ["grandchild"]}}}}, {"id": "grandchild", "component": {"Text": {"text": {"literalString": "Grandchild"}}}}]}}
{"beginRendering": {"surfaceId": "traverse-test", "root": "root"}}`;

    const messages = parseA2UIJSONL(jsonlString);
    const surfaceUpdateMessage = messages[0] as SurfaceUpdateMessage;
    const beginRenderingMessage = messages[1] as BeginRenderingMessage;

    const vnodeManager = createVNodeManager();
    const treeBuilder = createTreeBuilder();

    treeBuilder.buildFromSurfaceUpdate(surfaceUpdateMessage, vnodeManager);
    const treeResult = treeBuilder.buildTree(vnodeManager, beginRenderingMessage);

    expect(treeResult.success).to.be.true;

    // 测试遍历
    const visitedIds: string[] = [];
    traverseTree(treeResult.root!, (node) => {
      visitedIds.push(node.id);
    });

    expect(visitedIds).to.include('root');
    expect(visitedIds).to.include('child1');
    expect(visitedIds).to.include('child2');
    expect(visitedIds).to.include('grandchild');
  });
});
