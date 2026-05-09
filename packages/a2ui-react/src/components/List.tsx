/**
 * A2UI React - 列表组件
 */

import React from 'react';

export interface ListProps {
  /** 列表项数组 (来自 A2UI 协议) */
  children?: React.ReactNode;
  /** 列表项 ID 列表 */
  items?: string[];
  /** 列表类型 */
  type?: 'ordered' | 'unordered' | 'plain';
  /** 是否显示分隔线 */
  divider?: boolean;
  /** 是否紧凑模式 */
  dense?: boolean;
  /** 样式 */
  styles?: React.CSSProperties;
  /** 其他 HTML 属性 */
  [key: string]: any;
}

/**
 * 列表组件
 * 支持有序列表、无序列表和纯列表
 */
export const List: React.FC<ListProps> = ({
  children,
  items = [],
  type = 'plain',
  divider = false,
  dense = false,
  styles,
  ...props
}) => {
  // 合并样式
  const baseStyles: React.CSSProperties = {
    listStyle: type === 'unordered' ? 'disc' : type === 'ordered' ? 'decimal' : 'none',
    margin: 0,
    padding: dense ? '4px 0' : '8px 0',
    ...styles,
  };

  // 渲染列表项
  const renderChildren = () => {
    if (children) {
      return children;
    }

    // 如果没有 children，渲染空列表
    return items.map((itemId, index) => (
      <ListItem
        key={itemId || index}
        id={itemId}
        divider={divider}
        dense={dense}
      />
    ));
  };

  if (type === 'ordered') {
    return (
      <ol style={baseStyles} {...props}>
        {renderChildren()}
      </ol>
    );
  }

  if (type === 'unordered') {
    return (
      <ul style={baseStyles} {...props}>
        {renderChildren()}
      </ul>
    );
  }

  // plain 类型使用 div
  return (
    <div style={baseStyles} {...props}>
      {renderChildren()}
    </div>
  );
};

List.displayName = 'A2UI.List';

// ListItem 组件
export interface ListItemProps {
  /** 列表项 ID */
  id?: string;
  /** 列表项内容 */
  children?: React.ReactNode;
  /** 是否显示分隔线 */
  divider?: boolean;
  /** 是否紧凑模式 */
  dense?: boolean;
  /** 左侧元素 */
  leftIcon?: React.ReactNode;
  /** 右侧元素 */
  rightElement?: React.ReactNode;
  /** 样式 */
  styles?: React.CSSProperties;
  /** 点击事件 */
  onClick?: () => void;
  /** 其他 HTML 属性 */
  [key: string]: any;
}

/**
 * 列表项组件
 */
export const ListItem: React.FC<ListItemProps> = ({
  id,
  children,
  divider = false,
  dense = false,
  leftIcon,
  rightElement,
  styles,
  onClick,
  ...props
}) => {
  // 合并样式
  const baseStyles: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    padding: dense ? '8px 12px' : '12px 16px',
    borderBottom: divider ? '1px solid #e5e5e5' : 'none',
    cursor: onClick ? 'pointer' : 'default',
    transition: 'background-color 0.2s',
    ...styles,
  };

  // 添加 hover 效果
  const [isHovered, setIsHovered] = React.useState(false);
  const hoverStyles: React.CSSProperties = onClick && isHovered
    ? { backgroundColor: '#f5f5f5' }
    : {};

  return (
    <li
      id={id}
      style={{ ...baseStyles, ...hoverStyles }}
      onClick={onClick}
      onMouseEnter={onClick ? () => setIsHovered(true) : undefined}
      onMouseLeave={onClick ? () => setIsHovered(false) : undefined}
      {...props}
    >
      {leftIcon && (
        <div style={{ marginRight: '12px', display: 'flex', alignItems: 'center' }}>
          {leftIcon}
        </div>
      )}
      <div style={{ flex: 1 }}>
        {children}
      </div>
      {rightElement && (
        <div style={{ marginLeft: '12px', display: 'flex', alignItems: 'center' }}>
          {rightElement}
        </div>
      )}
    </li>
  );
};

ListItem.displayName = 'A2UI.ListItem';
