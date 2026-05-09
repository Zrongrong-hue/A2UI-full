/**
 * A2UI React - 输入框组件
 */

import React, { useState, forwardRef, useImperativeHandle, Ref } from 'react';

export interface InputProps {
  /** 输入框 ID */
  id?: string;
  /** 输入框值 */
  value?: string;
  /** 默认值 */
  defaultValue?: string;
  /** 占位符 */
  placeholder?: string;
  /** 输入框类型 */
  type?: 'text' | 'password' | 'number' | 'email' | 'tel' | 'url' | 'search' | 'textarea';
  /** 是否禁用 */
  disabled?: boolean;
  /** 是否只读 */
  readOnly?: boolean;
  /** 是否必填 */
  required?: boolean;
  /** 最大长度 */
  maxLength?: number;
  /** 最小长度 */
  minLength?: number;
  /** 前缀元素 */
  prefix?: React.ReactNode;
  /** 后缀元素 */
  suffix?: React.ReactNode;
  /** 是否显示清除按钮 */
  allowClear?: boolean;
  /** 是否自动聚焦 */
  autoFocus?: boolean;
  /** 行数 (仅 textarea 类型) */
  rows?: number;
  /** 错误信息 */
  error?: string;
  /** 验证状态 */
  status?: 'success' | 'warning' | 'error' | 'validating';
  /** 尺寸 */
  size?: 'small' | 'middle' | 'large';
  /** 边框样式 */
  variant?: 'outlined' | 'borderless' | 'filled';
  /** 变化事件 */
  onChange?: (value: string, event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  /** 聚焦事件 */
  onFocus?: (event: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  /** 失焦事件 */
  onBlur?: (event: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  /** 键盘按下事件 */
  onKeyDown?: (event: React.KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  /** 样式 */
  styles?: React.CSSProperties;
  /** 其他 HTML 属性 */
  [key: string]: any;
}

export interface InputRef {
  /** 原生 input 元素 */
  nativeElement: HTMLInputElement | HTMLTextAreaElement | null;
  /** 聚焦 */
  focus: () => void;
  /** 失焦 */
  blur: () => void;
  /** 清空值 */
  clear: () => void;
}

/**
 * 输入框组件
 * 支持多种类型和状态
 */
export const Input = forwardRef<InputRef, InputProps>(({
  id,
  value: controlledValue,
  defaultValue,
  placeholder = '请输入...',
  type = 'text',
  disabled = false,
  readOnly = false,
  required = false,
  maxLength,
  minLength,
  prefix,
  suffix,
  allowClear = false,
  autoFocus = false,
  rows,
  error,
  status,
  size = 'middle',
  variant = 'outlined',
  onChange,
  onFocus,
  onBlur,
  onKeyDown,
  styles,
  className,
  ...props
}, ref) => {
  // 内部状态
  const [internalValue, setInternalValue] = useState(defaultValue || '');
  const [isFocused, setIsFocused] = useState(false);

  // 确定是受控还是非受控
  const isControlled = controlledValue !== undefined;
  const value = isControlled ? controlledValue : internalValue;

  // 暴露方法给父组件
  useImperativeHandle(ref, () => ({
    get nativeElement() {
      return inputRef.current;
    },
    focus: () => {
      inputRef.current?.focus();
    },
    blur: () => {
      inputRef.current?.blur();
    },
    clear: () => {
      if (!isControlled) {
        setInternalValue('');
      }
      onChange?.('', { target: { value: '' } } as any);
    },
  }));

  const inputRef = React.useRef<HTMLInputElement | HTMLTextAreaElement>(null);

  // 获取尺寸样式
  const getSizeStyles = () => {
    switch (size) {
      case 'small':
        return {
          padding: '4px 11px',
          fontSize: '14px',
        };
      case 'large':
        return {
          padding: '8px 15px',
          fontSize: '16px',
        };
      case 'middle':
      default:
        return {
          padding: '6px 11px',
          fontSize: '14px',
        };
    }
  };

  // 获取边框样式
  const getVariantStyles = () => {
    switch (variant) {
      case 'borderless':
        return {
          border: 'none',
          backgroundColor: 'transparent',
        };
      case 'filled':
        return {
          border: '1px solid transparent',
          backgroundColor: '#f5f5f5',
        };
      case 'outlined':
      default:
        return {
          border: '1px solid #d9d9d9',
          backgroundColor: '#fff',
        };
    }
  };

  // 获取状态样式
  const getStatusStyles = () => {
    switch (status) {
      case 'success':
        return { borderColor: '#52c41a' };
      case 'warning':
        return { borderColor: '#faad14' };
      case 'error':
        return { borderColor: '#ff4d4f' };
      default:
        return {};
    }
  };

  // 合并样式
  const baseStyles: React.CSSProperties = {
    display: 'block',
    width: '100%',
    boxSizing: 'border-box',
    borderRadius: '6px',
    transition: 'all 0.3s',
    outline: 'none',
    ...getSizeStyles(),
    ...getVariantStyles(),
    ...(isFocused ? { borderColor: '#40a9ff', boxShadow: '0 0 0 2px rgba(24, 144, 255, 0.2)' } : {}),
    ...(disabled ? { backgroundColor: '#f5f5f5', cursor: 'not-allowed', opacity: 0.7 } : {}),
    ...getStatusStyles(),
    ...styles,
  };

  // 处理变化事件
  const handleChange = (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const newValue = event.target.value;
    
    if (!isControlled) {
      setInternalValue(newValue);
    }
    
    onChange?.(newValue, event);
  };

  // 处理聚焦事件
  const handleFocus = (event: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setIsFocused(true);
    onFocus?.(event);
  };

  // 处理失焦事件
  const handleBlur = (event: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setIsFocused(false);
    onBlur?.(event);
  };

  // 处理清除
  const handleClear = () => {
    if (!isControlled) {
      setInternalValue('');
    }
    onChange?.('', { target: { value: '' } } as any);
    inputRef.current?.focus();
  };

  // 渲染输入框
  const renderInput = () => {
    const commonProps = {
      id,
      value,
      placeholder,
      disabled,
      readOnly,
      required,
      maxLength,
      minLength,
      autoFocus,
      style: {
        border: 'none',
        outline: 'none',
        background: 'transparent',
        flex: 1,
        width: '100%',
      },
      onChange: handleChange,
      onFocus: handleFocus,
      onBlur: handleBlur,
      onKeyDown,
      ...props,
    };

    if (type === 'textarea') {
      return (
        <textarea
          ref={inputRef as React.Ref<HTMLTextAreaElement>}
          rows={rows || 4}
          {...commonProps}
        />
      );
    }

    return <input ref={inputRef as React.Ref<HTMLInputElement>} type={type} {...commonProps} />;
  };

  // 显示清除按钮的条件
  const showClear = allowClear && value && !disabled && value.length > 0;

  return (
    <div style={{ position: 'relative', width: '100%' }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          ...baseStyles,
        }}
      >
        {/* 前缀 */}
        {prefix && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              marginRight: '8px',
              color: '#8c8c8c',
            }}
          >
            {prefix}
          </div>
        )}

        {/* 输入框 */}
        <div style={{ flex: 1, display: 'flex', alignItems: 'center' }}>
          {renderInput()}
        </div>

        {/* 清除按钮 */}
        {showClear && (
          <div
            onClick={handleClear}
            style={{
              display: 'flex',
              alignItems: 'center',
              cursor: 'pointer',
              color: '#8c8c8c',
              marginLeft: '8px',
              padding: '4px',
            }}
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 14 14"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M3.5 3.5L10.5 10.5M10.5 3.5L3.5 10.5"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          </div>
        )}

        {/* 后缀 */}
        {suffix && !showClear && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              marginLeft: '8px',
              color: '#8c8c8c',
            }}
          >
            {suffix}
          </div>
        )}
      </div>

      {/* 错误信息 */}
      {error && (
        <div
          style={{
            color: '#ff4d4f',
            fontSize: '12px',
            marginTop: '4px',
          }}
        >
          {error}
        </div>
      )}
    </div>
  );
});

Input.displayName = 'A2UI.Input';
