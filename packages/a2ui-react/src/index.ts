/**
 * A2UI React - 主导出文件
 */

// 核心组件
export { A2UIRenderer, type A2UIRendererProps } from './A2UIRenderer';

// 上下文
export {
  A2UIProvider,
  useA2UI,
  useRegistry,
  useAction,
  useSurfaceId,
  type A2UIProviderProps,
} from './context';

// 基础组件
export {
  Text,
  Button,
  Row,
  Column,
  type TextProps,
  type ButtonProps,
  type RowProps,
  type ColumnProps,
} from './components';

// 注册表
export {
  ComponentRegistry,
  createComponentRegistry,
  type ComponentMap,
} from './registry';

// 渲染器
export {
  renderTree,
  renderTreeNode,
  renderFromRootId,
  type RendererConfig,
} from './renderer';

// 工具函数
export {
  extractExplicitList,
  extractEventHandlers,
  mergeStyles,
  resolveNodeReference,
} from './renderer/utils';
