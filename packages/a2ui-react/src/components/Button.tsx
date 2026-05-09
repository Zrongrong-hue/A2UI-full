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

  // 合并样式
  const baseStyles: React.CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '8px 16px',
    cursor: disabled ? 'not-allowed' : 'pointer',
    opacity: disabled ? 0.6 : 1,
    border: '1px solid #ccc',
    borderRadius: '4px',
    backgroundColor: '#fff',
    ...styles,
  };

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
