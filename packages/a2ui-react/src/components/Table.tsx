/**
 * A2UI React - Table 组件
 * 表格组件，用于展示数据列表
 */

import React from 'react';

/**
 * Table 组件属性接口
 */
export interface TableProps {
  /** 表格数据 */
  data?: any[];
  /** 列配置 */
  columns?: Array<{
    key: string;
    title: string;
    width?: string | number;
    align?: 'left' | 'center' | 'right';
  }>;
  /** 子节点（TableRow） */
  children?: React.ReactNode;
  /** 是否显示边框 */
  bordered?: boolean;
  /** 是否显示条纹 */
  striped?: boolean;
  /** 是否紧凑模式 */
  compact?: boolean;
  /** 自定义样式 */
  style?: React.CSSProperties;
  /** 自定义类名 */
  className?: string;
}

/**
 * Table 组件
 */
export const Table: React.FC<TableProps> = ({
  data,
  columns,
  children,
  bordered = true,
  striped = false,
  compact = false,
  style,
  className = '',
}) => {
  const baseStyle: React.CSSProperties = {
    width: '100%',
    borderCollapse: 'collapse',
    ...(bordered && {
      border: '1px solid #e0e0e0',
    }),
    ...style,
  };

  const tableClass = `a2ui-table ${className}`.trim();

  return (
    <table className={tableClass} style={baseStyle}>
      {columns && (
        <thead>
          <tr style={{ backgroundColor: '#f5f5f5', fontWeight: 'bold' }}>
            {columns.map((column) => (
              <th
                key={column.key}
                style={{
                  padding: compact ? '8px' : '12px',
                  textAlign: column.align || 'left',
                  border: bordered ? '1px solid #e0e0e0' : 'none',
                  width: column.width,
                }}
              >
                {column.title}
              </th>
            ))}
          </tr>
        </thead>
      )}
      <tbody>
        {children ||
          (data &&
            data.map((row, rowIndex) => (
              <TableRow
                key={rowIndex}
                striped={striped && rowIndex % 2 === 1}
                compact={compact}
                bordered={bordered}
              >
                {columns?.map((column) => (
                  <TableCell
                    key={column.key}
                    align={column.align}
                    bordered={bordered}
                    compact={compact}
                  >
                    {row[column.key]}
                  </TableCell>
                ))}
              </TableRow>
            )))}
      </tbody>
    </table>
  );
};

/**
 * TableRow 组件属性接口
 */
export interface TableRowProps {
  /** 子节点（TableCell） */
  children?: React.ReactNode;
  /** 是否条纹背景 */
  striped?: boolean;
  /** 是否紧凑模式 */
  compact?: boolean;
  /** 是否显示边框 */
  bordered?: boolean;
  /** 点击事件 */
  onClick?: () => void;
  /** 自定义样式 */
  style?: React.CSSProperties;
}

/**
 * TableRow 组件
 */
export const TableRow: React.FC<TableRowProps> = ({
  children,
  striped = false,
  compact = false,
  bordered = true,
  onClick,
  style,
}) => {
  const baseStyle: React.CSSProperties = {
    backgroundColor: striped ? '#fafafa' : 'white',
    transition: 'background-color 0.2s',
    cursor: onClick ? 'pointer' : 'default',
    ...style,
  };

  return (
    <tr
      style={baseStyle}
      onClick={onClick}
      onMouseEnter={(e) => {
        if (onClick) {
          e.currentTarget.style.backgroundColor = '#f0f0f0';
        }
      }}
      onMouseLeave={(e) => {
        if (onClick) {
          e.currentTarget.style.backgroundColor = striped ? '#fafafa' : 'white';
        }
      }}
    >
      {React.Children.map(children, (child) => {
        if (React.isValidElement(child)) {
          return React.cloneElement(child as React.ReactElement<any>, {
            compact,
            bordered,
          });
        }
        return child;
      })}
    </tr>
  );
};

/**
 * TableCell 组件属性接口
 */
export interface TableCellProps {
  /** 单元格内容 */
  children?: React.ReactNode;
  /** 对齐方式 */
  align?: 'left' | 'center' | 'right';
  /** 是否显示边框 */
  bordered?: boolean;
  /** 是否紧凑模式 */
  compact?: boolean;
  /** 自定义样式 */
  style?: React.CSSProperties;
  /** 跨列数 */
  colSpan?: number;
  /** 跨行数 */
  rowSpan?: number;
}

/**
 * TableCell 组件
 */
export const TableCell: React.FC<TableCellProps> = ({
  children,
  align = 'left',
  bordered = true,
  compact = false,
  style,
  colSpan,
  rowSpan,
}) => {
  const baseStyle: React.CSSProperties = {
    padding: compact ? '8px' : '12px',
    textAlign: align,
    ...(bordered && {
      border: '1px solid #e0e0e0',
    }),
    ...style,
  };

  return (
    <td style={baseStyle} colSpan={colSpan} rowSpan={rowSpan}>
      {children}
    </td>
  );
};

/**
 * TableHeader 组件属性接口
 */
export interface TableHeaderProps {
  /** 表头内容 */
  children?: React.ReactNode;
  /** 对齐方式 */
  align?: 'left' | 'center' | 'right';
  /** 是否显示边框 */
  bordered?: boolean;
  /** 自定义样式 */
  style?: React.CSSProperties;
  /** 跨列数 */
  colSpan?: number;
}

/**
 * TableHeader 组件
 */
export const TableHeader: React.FC<TableHeaderProps> = ({
  children,
  align = 'left',
  bordered = true,
  style,
  colSpan,
}) => {
  const baseStyle: React.CSSProperties = {
    padding: '12px',
    textAlign: align,
    fontWeight: 'bold',
    backgroundColor: '#f5f5f5',
    ...(bordered && {
      border: '1px solid #e0e0e0',
    }),
    ...style,
  };

  return (
    <th style={baseStyle} colSpan={colSpan}>
      {children}
    </th>
  );
};
