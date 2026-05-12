/**
 * A2UI React - 按钮组件
 */

import React from 'react';

export interface ButtonProps {
  /** 按钮子节点 (通常是 Text 组件) */
  child?: React.ReactNode;
  /** 点击事件处理器 */
  onClick?: () => void;
  /** 动作配置 (来自 A2UI 协议) */
  action?: {
    name: string;
    context?: Array<{ key: string; valueString?: string }>;
  };
  /** 样式 */
  styles?: React.CSSProperties;
  /** 是否禁用 */
  disabled?: boolean;
  /** 其他 HTML 属性 */
  [key: string]: any;
}

/**
 * 按钮组件
 * 支持 A2UI 协议的动作配置
 */
export const Button: React.FC<ButtonProps> = ({
  child,
  onClick,
  action,
  styles,
  disabled,
  children,
  ...props
}) => {
  // 处理点击事件
  const handleClick = () => {
    // 如果传入了 onClick，先执行
    if (onClick) {
      onClick();
    }

    // 如果有 action 配置，触发相应事件
    if (action) {
      const event = new CustomEvent('a2ui-action', {
        detail: {
          actionName: action.name,
          context: action.context,
        },
        bubbles: true,
      });
      window.dispatchEvent(event);
    }
  };

  // 合并样式 - 添加更美观的默认样式
  const baseStyles: React.CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '10px 20px',
    fontSize: '14px',
    fontWeight: '500',
    cursor: disabled ? 'not-allowed' : 'pointer',
    opacity: disabled ? 0.6 : 1,
    border: '1px solid #4a90e2',
    borderRadius: '6px',
    backgroundColor: disabled ? '#e0e0e0' : '#4a90e2',
    color: disabled ? '#999' : '#ffffff',
    transition: 'all 0.2s ease',
    boxShadow: disabled ? 'none' : '0 2px 4px rgba(74, 144, 226, 0.3)',
    minWidth: '80px',
    ...styles,
  };
  
  // 调试日志
  console.log('[Button Component] Received props:', {
    id: props.id || props.key,
    hasChild: !!child,
    childType: typeof child,
    childConstructor: child?.constructor?.name,
    hasChildren: !!children,
    childrenType: Array.isArray(children) ? 'array' : typeof children,
    children: children
  });

  return (
    <button
      style={baseStyles}
      onClick={handleClick}
      disabled={disabled}
      {...props}
    >
      {child || children}
    </button>
  );
};

Button.displayName = 'A2UI.Button';
