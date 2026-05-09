/**
 * A2UI React - 网格组件
 */

import React from 'react';

export interface GridProps {
  /** 网格子项 */
  children?: React.ReactNode;
  /** 列数 */
  columns?: number | string;
  /** 列间距 */
  gap?: string | number;
  /** 行间距 */
  rowGap?: string | number;
  /** 列间距 */
  columnGap?: string | number;
  /** 对齐方式 */
  align?: 'start' | 'end' | 'center' | 'stretch';
  /** 主轴对齐 */
  justify?: 'start' | 'end' | 'center' | 'between' | 'around' | 'evenly';
  /** 是否响应式 */
  responsive?: boolean;
  /** 响应式断点 */
  breakpoints?: {
    xs?: number;
    sm?: number;
    md?: number;
    lg?: number;
    xl?: number;
  };
  /** 样式 */
  styles?: React.CSSProperties;
  /** 其他 HTML 属性 */
  [key: string]: any;
}

/**
 * 网格组件
 * 支持 CSS Grid 布局
 */
export const Grid: React.FC<GridProps> = ({
  children,
  columns = 1,
  gap = '16px',
  rowGap,
  columnGap,
  align = 'stretch',
  justify = 'start',
  responsive = false,
  breakpoints,
  styles,
  ...props
}) => {
  // 生成 grid-template-columns
  const getGridTemplateColumns = () => {
    if (typeof columns === 'number') {
      return `repeat(${columns}, 1fr)`;
    }
    return columns;
  };

  // 合并样式
  const baseStyles: React.CSSProperties = {
    display: 'grid',
    gridTemplateColumns: getGridTemplateColumns(),
    gap: gap,
    rowGap: rowGap,
    columnGap: columnGap,
    alignItems: align,
    justifyContent: justify,
    ...styles,
  };

  // 响应式样式（简化版本）
  const responsiveStyles: React.CSSProperties = responsive
    ? {
        '@media (max-width: 768px)': {
          gridTemplateColumns: 'repeat(2, 1fr)',
        },
        '@media (max-width: 480px)': {
          gridTemplateColumns: 'repeat(1, 1fr)',
        },
      }
    : {};

  return (
    <div
      style={{ ...baseStyles, ...responsiveStyles }}
      {...props}
    >
      {children}
    </div>
  );
};

Grid.displayName = 'A2UI.Grid';

// GridItem 组件
export interface GridItemProps {
  /** 网格项 ID */
  id?: string;
  /** 网格项内容 */
  children?: React.ReactNode;
  /** 跨越的列数 */
  colspan?: number;
  /** 跨越的行数 */
  rowspan?: number;
  /** 起始列 */
  columnStart?: number;
  /** 结束列 */
  columnEnd?: number;
  /** 起始行 */
  rowStart?: number;
  /** 结束行 */
  rowEnd?: number;
  /** 区域名称 */
  area?: string;
  /** 样式 */
  styles?: React.CSSProperties;
  /** 其他 HTML 属性 */
  [key: string]: any;
}

/**
 * 网格项组件
 */
export const GridItem: React.FC<GridItemProps> = ({
  id,
  children,
  colspan,
  rowspan,
  columnStart,
  columnEnd,
  rowStart,
  rowEnd,
  area,
  styles,
  ...props
}) => {
  // 合并样式
  const baseStyles: React.CSSProperties = {
    gridColumn: colspan
      ? `span ${colspan}`
      : columnStart && columnEnd
      ? `${columnStart} / ${columnEnd}`
      : undefined,
    gridRow: rowspan
      ? `span ${rowspan}`
      : rowStart && rowEnd
      ? `${rowStart} / ${rowEnd}`
      : undefined,
    gridArea: area,
    ...styles,
  };

  return (
    <div
      id={id}
      style={baseStyles}
      {...props}
    >
      {children}
    </div>
  );
};

GridItem.displayName = 'A2UI.GridItem';
