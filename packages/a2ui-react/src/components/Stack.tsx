/**
 * A2UI React - 堆叠组件
 */

import React from 'react';

export interface StackProps {
  /** 堆叠子项 */
  children?: React.ReactNode;
  /** 堆叠方向 */
  direction?: 'horizontal' | 'vertical';
  /** 间距 */
  gap?: string | number;
  /** 对齐方式 */
  align?: 'start' | 'end' | 'center' | 'stretch';
  /** 分布方式 */
  justify?: 'start' | 'end' | 'center' | 'between' | 'around' | 'evenly';
  /** 是否换行 */
  wrap?: boolean;
  /** 样式 */
  styles?: React.CSSProperties;
  /** 其他 HTML 属性 */
  [key: string]: any;
}

/**
 * 堆叠组件
 * 简化版的 Flexbox 布局组件
 */
export const Stack: React.FC<StackProps> = ({
  children,
  direction = 'vertical',
  gap = '8px',
  align = 'stretch',
  justify = 'start',
  wrap = false,
  styles,
  ...props
}) => {
  // 映射对齐方式
  const alignItemsMap = {
    start: 'flex-start',
    end: 'flex-end',
    center: 'center',
    stretch: 'stretch',
  };

  // 映射分布方式
  const justifyContentMap = {
    start: 'flex-start',
    end: 'flex-end',
    center: 'center',
    between: 'space-between',
    around: 'space-around',
    evenly: 'space-evenly',
  };

  // 合并样式
  const baseStyles: React.CSSProperties = {
    display: 'flex',
    flexDirection: direction === 'horizontal' ? 'row' : 'column',
    gap: typeof gap === 'number' ? `${gap}px` : gap,
    alignItems: alignItemsMap[align] as any,
    justifyContent: justifyContentMap[justify] as any,
    flexWrap: wrap ? 'wrap' : 'nowrap',
    ...styles,
  };

  return (
    <div style={baseStyles} {...props}>
      {children}
    </div>
  );
};

Stack.displayName = 'A2UI.Stack';

// HStack - 水平堆叠
export interface HStackProps extends Omit<StackProps, 'direction'> {}

export const HStack: React.FC<HStackProps> = (props) => {
  return <Stack direction="horizontal" {...props} />;
};

HStack.displayName = 'A2UI.HStack';

// VStack - 垂直堆叠
export interface VStackProps extends Omit<StackProps, 'direction'> {}

export const VStack: React.FC<VStackProps> = (props) => {
  return <Stack direction="vertical" {...props} />;
};

VStack.displayName = 'A2UI.VStack';

// Spacer 组件
export interface SpacerProps {
  /** 间距大小 */
  size?: string | number;
  /** 方向 */
  direction?: 'horizontal' | 'vertical';
  /** 样式 */
  styles?: React.CSSProperties;
}

export const Spacer: React.FC<SpacerProps> = ({
  size = '16px',
  direction = 'horizontal',
  styles,
}) => {
  const baseStyles: React.CSSProperties = {
    flex: 'none',
    width: direction === 'horizontal' ? (typeof size === 'number' ? `${size}px` : size) : undefined,
    height: direction === 'vertical' ? (typeof size === 'number' ? `${size}px` : size) : undefined,
    ...styles,
  };

  return <div style={baseStyles} />;
};

Spacer.displayName = 'A2UI.Spacer';
