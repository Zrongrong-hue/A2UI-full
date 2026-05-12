/**
 * A2UI React - 列容器组件 (垂直布局)
 */

import React from 'react';

export interface ColumnProps {
  /** 子节点列表 */
  children?: React.ReactNode;
  /** 显式子节点 ID 列表 (来自 A2UI 协议) */
  explicitList?: React.ReactNode[];
  /** 对齐方式 */
  align?: 'start' | 'center' | 'end' | 'stretch';
  /** 主轴对齐方式 */
  justify?: 'start' | 'center' | 'end' | 'between' | 'around';
  /** 间距 */
  gap?: string;
  /** 样式 */
  styles?: React.CSSProperties;
  /** 其他 HTML 属性 */
  [key: string]: any;
}

/**
 * 列容器组件
 * 垂直排列子元素 (flex-direction: column)
 */
export const Column: React.FC<ColumnProps> = ({
  children,
  explicitList,
  align = 'stretch',
  justify = 'start',
  gap = '12px',
  styles,
  ...props
}) => {
  // 合并样式 - 添加更美观的默认样式
  const baseStyles: React.CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    alignItems: align === 'stretch' ? 'stretch' : align,
    justifyContent: justify === 'between' 
      ? 'space-between' 
      : justify === 'around' 
      ? 'space-around' 
      : `flex-${justify}`,
    gap,
    padding: '16px',
    minHeight: '100px',
    ...styles,
  };

  // 使用 explicitList 或 children
  const content = explicitList || children;

  return (
    <div style={baseStyles} {...props}>
      {content}
    </div>
  );
};

Column.displayName = 'A2UI.Column';
