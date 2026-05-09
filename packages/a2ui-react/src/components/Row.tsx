/**
 * A2UI React - 行容器组件 (水平布局)
 */

import React from 'react';

export interface RowProps {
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
 * 行容器组件
 * 水平排列子元素 (flex-direction: row)
 */
export const Row: React.FC<RowProps> = ({
  children,
  explicitList,
  align = 'center',
  justify = 'start',
  gap = '8px',
  styles,
  ...props
}) => {
  // 合并样式
  const baseStyles: React.CSSProperties = {
    display: 'flex',
    flexDirection: 'row',
    alignItems: align === 'stretch' ? 'stretch' : align,
    justifyContent: justify === 'between' 
      ? 'space-between' 
      : justify === 'around' 
      ? 'space-around' 
      : `flex-${justify}`,
    gap,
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

Row.displayName = 'A2UI.Row';
