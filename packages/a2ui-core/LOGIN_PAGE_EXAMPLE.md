# A2UI 登录页面示例

本文档提供了一个完整的登录页面示例，展示如何正确生成 A2UI 协议。

## 问题诊断

从控制台的错误信息可以看到：
```
Build tree failed: {
  errors: [{
    message: "Root node with id loginColumn not found",
    type: "INVALID_ROOT"
  }]
}
```

这说明 `beginRendering` 消息中指定的根节点 ID (`loginColumn`) 在组件定义中不存在。

## 正确的登录页面协议格式

以下是一个完整的、正确的登录页面 A2UI 协议示例：

```json
{
  "surfaceUpdate": {
    "surfaceId": "main",
    "components": [
      {
        "id": "root",
        "component": {
          "Column": {
            "children": {
              "explicitList": ["login-card"]
            },
            "distribution": "center",
            "alignment": "center"
          }
        }
      },
      {
        "id": "login-card",
        "component": {
          "Card": {
            "child": "login-column"
          }
        }
      },
      {
        "id": "login-column",
        "component": {
          "Column": {
            "children": {
              "explicitList": [
                "title",
                "subtitle",
                "username-field",
                "password-field",
                "login-button",
                "signup-row"
              ]
            }
          }
        }
      },
      {
        "id": "title",
        "component": {
          "Text": {
            "text": {
              "literalString": "欢迎登录"
            },
            "usageHint": "h2"
          }
        }
      },
      {
        "id": "subtitle",
        "component": {
          "Text": {
            "text": {
              "literalString": "请输入您的账号信息"
            },
            "usageHint": "caption"
          }
        }
      },
      {
        "id": "username-field",
        "component": {
          "TextField": {
            "label": {
              "literalString": "用户名"
            },
            "text": {
              "path": "/username"
            },
            "textFieldType": "shortText"
          }
        }
      },
      {
        "id": "password-field",
        "component": {
          "TextField": {
            "label": {
              "literalString": "密码"
            },
            "text": {
              "path": "/password"
            },
            "textFieldType": "obscured"
          }
        }
      },
      {
        "id": "login-button",
        "component": {
          "Button": {
            "child": "login-button-text",
            "primary": true,
            "action": {
              "name": "login",
              "context": [
                {
                  "key": "username",
                  "value": {
                    "path": "/username"
                  }
                },
                {
                  "key": "password",
                  "value": {
                    "path": "/password"
                  }
                }
              ]
            }
          }
        }
      },
      {
        "id": "login-button-text",
        "component": {
          "Text": {
            "text": {
              "literalString": "登录"
            }
          }
        }
      },
      {
        "id": "signup-row",
        "component": {
          "Row": {
            "children": {
              "explicitList": [
                "no-account-text",
                "signup-button"
              ]
            },
            "distribution": "center"
          }
        }
      },
      {
        "id": "no-account-text",
        "component": {
          "Text": {
            "text": {
              "literalString": "还没有账号？"
            },
            "usageHint": "caption"
          }
        }
      },
      {
        "id": "signup-button",
        "component": {
          "Button": {
            "child": "signup-button-text",
            "action": {
              "name": "signup"
            }
          }
        }
      },
      {
        "id": "signup-button-text",
        "component": {
          "Text": {
            "text": {
              "literalString": "立即注册"
            }
          }
        }
      }
    ]
  }
}
```

```json
{
  "dataModelUpdate": {
    "surfaceId": "main",
    "contents": [
      {
        "key": "username",
        "valueString": ""
      },
      {
        "key": "password",
        "valueString": ""
      }
    ]
  }
}
```

```json
{
  "beginRendering": {
    "surfaceId": "main",
    "root": "root"
  }
}
```

## 关键要点

### 1. 根节点必须存在
`beginRendering` 中的 `root` 字段必须指向一个在 `surfaceUpdate` 中定义的组件 ID。

**错误示例：**
```json
{
  "beginRendering": {
    "surfaceId": "main",
    "root": "loginColumn"  // ❌ 这个 ID 在组件列表中不存在
  }
}
```

**正确示例：**
```json
{
  "beginRendering": {
    "surfaceId": "main",
    "root": "root"  // ✅ 这个 ID 在组件列表中已定义
  }
}
```

### 2. 组件 ID 必须唯一且一致
- 每个组件必须有唯一的 `id`
- 父组件引用子组件的 ID 必须与子组件的 `id` 完全匹配
- 使用一致的命名规范（如 kebab-case: `login-button-text`）

### 3. 组件层次结构清晰
```
root (Column)
  └── login-card (Card)
       └── login-column (Column)
            ├── title (Text)
            ├── subtitle (Text)
            ├── username-field (TextField)
            ├── password-field (TextField)
            ├── login-button (Button)
            │    └── login-button-text (Text)
            └── signup-row (Row)
                 ├── no-account-text (Text)
                 └── signup-button (Button)
                      └── signup-button-text (Text)
```

### 4. 数据绑定
- 输入框使用 `path` 绑定到数据模型
- 数据模型通过 `dataModelUpdate` 初始化
- 按钮动作可以通过 `context` 传递绑定的数据

## 常见的错误及解决方案

### 错误 1：根节点不存在
**错误信息：** `Root node with id xxx not found`

**解决方案：**
- 检查 `beginRendering` 中的 `root` 字段
- 确保该 ID 在 `surfaceUpdate.components` 数组中存在
- 检查 ID 拼写是否完全一致

### 错误 2：子组件引用不存在
**错误信息：** `The following child nodes are referenced but not defined: xxx`

**解决方案：**
- 检查所有容器的 `children.explicitList` 或 `child` 字段
- 确保引用的每个子组件 ID 都已定义
- 检查是否有拼写错误

### 错误 3：循环引用
**错误信息：** `Circular reference detected involving node xxx`

**解决方案：**
- 检查组件层次结构
- 确保没有组件间接引用自己作为子节点

## 使用提示

当向 AI 请求生成登录页面时，可以使用以下提示词：

```
创建一个登录页面，包含用户名和密码的输入框。

要求：
1. 使用 Column 作为根组件（id: "root"）
2. 包含一个 Card 组件包裹登录表单
3. 包含标题 "欢迎登录"
4. 包含两个 TextField：用户名和密码
5. 包含一个登录按钮
6. 包含 "还没有账号？立即注册" 的提示
7. 确保所有组件的 ID 都是唯一的
8. beginRendering 的 root 字段必须指向 "root" 组件
```

这样可以确保 AI 生成正确的协议格式。

## 调试技巧

1. **检查协议内容**：在浏览器控制台查看完整的协议内容
2. **验证节点映射**：查看 `vnodeManager.getAllNodes()` 的输出
3. **使用错误信息**：改进后的错误信息会列出所有可用的节点 ID
4. **逐步构建**：先构建简单的页面，再逐步增加复杂度

## 参考资源

- [A2UI 协议规范](../../specification/v0_8/docs/a2ui_protocol.md)
- [登录页面示例 JSON](../../specification/v0_8/json/catalogs/basic/examples/09_login-form.json)
- [最小化登录页面示例](../../specification/v0_8/json/catalogs/minimal/examples/4_login_form.json)
