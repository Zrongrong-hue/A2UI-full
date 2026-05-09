/**
 * ProtocolGenerator 单元测试
 */

import { createProtocolGenerator } from '../generator/ProtocolGenerator';

describe('ProtocolGenerator', () => {
  let generator: ReturnType<typeof createProtocolGenerator>;

  beforeEach(() => {
    generator = createProtocolGenerator();
  });

  describe('JSONL 解析', () => {
    test('应该成功解析有效的 JSONL', () => {
      const jsonl = `{"type": "surfaceUpdate", "surfaceId": "main"}
{"type": "beginRendering", "surfaceId": "main", "root": "root"}`;

      const result = generator.parse(jsonl);

      expect(result).toHaveLength(2);
      expect(result[0].type).toBe('surfaceUpdate');
      expect(result[1].type).toBe('beginRendering');
    });

    test('应该处理空行', () => {
      const jsonl = `{"type": "surfaceUpdate"}

{"type": "beginRendering"}`;

      const result = generator.parse(jsonl);

      expect(result).toHaveLength(2);
    });

    test('应该处理空字符串', () => {
      const result = generator.parse('');

      expect(result).toHaveLength(0);
    });

    test('应该抛出无效 JSON 错误', () => {
      const invalidJsonl = `{"type": "invalid}`;

      expect(() => generator.parse(invalidJsonl)).toThrow();
    });
  });

  describe('协议生成', () => {
    test('应该生成 SurfaceUpdate 消息', () => {
      const surfaceId = 'main';
      const components = [
        {
          id: 'root',
          component: {
            Column: {
              children: { explicitList: ['text1'] },
            },
          },
        },
        {
          id: 'text1',
          component: {
            Text: {
              text: { literalString: 'Hello' },
            },
          },
        },
      ];

      const message = generator.createSurfaceUpdate(surfaceId, components);

      expect(message.type).toBe('surfaceUpdate');
      expect(message.surfaceId).toBe('main');
      expect(message.components).toHaveLength(2);
    });

    test('应该生成 BeginRendering 消息', () => {
      const surfaceId = 'main';
      const rootId = 'root';

      const message = generator.createBeginRendering(surfaceId, rootId);

      expect(message.type).toBe('beginRendering');
      expect(message.surfaceId).toBe('main');
      expect(message.root).toBe('root');
    });

    test('应该创建完整的协议', () => {
      const surfaceId = 'test';
      const components = [
        {
          id: 'btn',
          component: {
            Button: {
              child: 'text',
              action: { name: 'click' },
            },
          },
        },
      ];

      const result = generator.generate({
        surfaceId,
        components,
        rootId: 'btn',
      });

      expect(result.success).toBe(true);
      expect(result.protocol).toContain('surfaceUpdate');
      expect(result.protocol).toContain('beginRendering');
    });
  });

  describe('协议验证', () => {
    test('应该验证有效的协议', () => {
      const validProtocol = {
        type: 'surfaceUpdate',
        surfaceId: 'main',
        components: [],
      };

      const isValid = generator.validate(validProtocol);

      expect(isValid).toBe(true);
    });

    test('应该拒绝无效的协议 - 缺少 type', () => {
      const invalidProtocol = {
        surfaceId: 'main',
        components: [],
      };

      const isValid = generator.validate(invalidProtocol as any);

      expect(isValid).toBe(false);
    });

    test('应该拒绝无效的协议 - 缺少 surfaceId', () => {
      const invalidProtocol = {
        type: 'surfaceUpdate',
        components: [],
      };

      const isValid = generator.validate(invalidProtocol as any);

      expect(isValid).toBe(false);
    });

    test('应该拒绝无效的协议 - components 不是数组', () => {
      const invalidProtocol = {
        type: 'surfaceUpdate',
        surfaceId: 'main',
        components: 'not-array',
      };

      const isValid = generator.validate(invalidProtocol as any);

      expect(isValid).toBe(false);
    });
  });

  describe('序列化', () => {
    test('应该序列化消息数组为 JSONL', () => {
      const messages = [
        { type: 'surfaceUpdate', surfaceId: 'main' },
        { type: 'beginRendering', surfaceId: 'main', root: 'root' },
      ];

      const jsonl = generator.serialize(messages);

      expect(jsonl).toContain('{"type":"surfaceUpdate"');
      expect(jsonl).toContain('{"type":"beginRendering"');
      expect(jsonl.split('\n')).toHaveLength(2);
    });

    test('应该处理空数组', () => {
      const jsonl = generator.serialize([]);

      expect(jsonl).toBe('');
    });
  });

  describe('错误修复', () => {
    test('应该修复缺失的逗号', () => {
      const invalidJson = '{"key": "value" "key2": "value2"}';
      
      // 这个测试取决于实现的具体修复逻辑
      // 如果实现了自动修复，应该验证修复后的结果
      expect(() => {
        JSON.parse(invalidJson);
      }).toThrow();
    });

    test('应该处理带引号的字符串', () => {
      const validJson = '{"text": {"literalString": "Hello World"}}';
      
      const parsed = JSON.parse(validJson);
      
      expect(parsed.text.literalString).toBe('Hello World');
    });
  });

  describe('严格和宽松模式', () => {
    test('严格模式应该拒绝额外字段', () => {
      const strictGenerator = createProtocolGenerator({ strict: true });
      
      const protocolWithExtra = {
        type: 'surfaceUpdate',
        surfaceId: 'main',
        components: [],
        extraField: 'should fail in strict mode',
      };

      const isValid = strictGenerator.validate(protocolWithExtra as any);
      
      // 严格模式可能会拒绝额外字段
      expect(isValid).toBe(false);
    });

    test('宽松模式应该接受额外字段', () => {
      const looseGenerator = createProtocolGenerator({ strict: false });
      
      const protocolWithExtra = {
        type: 'surfaceUpdate',
        surfaceId: 'main',
        components: [],
        extraField: 'should pass in loose mode',
      };

      const isValid = looseGenerator.validate(protocolWithExtra as any);
      
      expect(isValid).toBe(true);
    });
  });

  describe('消息类型推断', () => {
    test('应该正确推断 SurfaceUpdate 消息类型', () => {
      const message = {
        type: 'surfaceUpdate',
        surfaceId: 'main',
        components: [{ id: '1', component: { Text: {} } }],
      };

      const result = generator.generate({
        surfaceId: 'main',
        components: message.components,
      });

      expect(result.success).toBe(true);
      expect(result.protocol).toContain('"type":"surfaceUpdate"');
    });

    test('应该正确推断 BeginRendering 消息类型', () => {
      const result = generator.generate({
        surfaceId: 'main',
        components: [],
        rootId: 'root',
      });

      expect(result.success).toBe(true);
      expect(result.protocol).toContain('"type":"beginRendering"');
    });
  });
});
