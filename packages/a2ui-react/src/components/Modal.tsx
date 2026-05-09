/**
 * A2UI React - 模态框组件
 */

import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';

export interface ModalProps {
  /** 模态框 ID */
  id?: string;
  /** 是否可见 */
  visible: boolean;
  /** 模态框标题 */
  title?: React.ReactNode;
  /** 模态框内容 */
  children?: React.ReactNode;
  /** 模态框底部内容 */
  footer?: React.ReactNode;
  /** 是否显示取消按钮 */
  cancelText?: string;
  /** 取消按钮文字 */
  okText?: string;
  /** 确认按钮文字 */
  okType?: 'primary' | 'default' | 'danger';
  /** 确认按钮类型 */
  okButtonProps?: any;
  /** 取消按钮属性 */
  cancelButtonProps?: any;
  /** 是否显示遮罩 */
  mask?: boolean;
  /** 点击遮罩是否关闭 */
  maskClosable?: boolean;
  /** 按 ESC 是否关闭 */
  keyboard?: boolean;
  /** 是否显示关闭按钮 */
  closable?: boolean;
  /** 宽度 */
  width?: string | number;
  /** 垂直居中 */
  centered?: boolean;
  /** 自定义类名 */
  className?: string;
  /** 自定义样式 */
  styles?: React.CSSProperties;
  /** 遮罩样式 */
  maskStyle?: React.CSSProperties;
  /** 打开动画 */
  animation?: boolean;
  /** 打开回调 */
  onOpen?: () => void;
  /** 关闭回调 */
  onClose?: () => void;
  /** 确认回调 */
  onOk?: () => void | Promise<void>;
  /** 取消回调 */
  onCancel?: () => void;
  /** 确认按钮加载中 */
  confirmLoading?: boolean;
}

/**
 * 模态框组件
 * 支持 Portal 渲染和多种配置
 */
export const Modal: React.FC<ModalProps> = ({
  id,
  visible = false,
  title,
  children,
  footer,
  cancelText = '取消',
  okText = '确定',
  okType = 'primary',
  okButtonProps,
  cancelButtonProps,
  mask = true,
  maskClosable = true,
  keyboard = true,
  closable = true,
  width = 520,
  centered = false,
  className,
  styles,
  maskStyle,
  animation = true,
  onOpen,
  onClose,
  onOk,
  onCancel,
  confirmLoading = false,
}) => {
  // 处理 ESC 键
  useEffect(() => {
    if (!visible || !keyboard) return;

    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        handleClose();
      }
    };

    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [visible, keyboard]);

  // 阻止背景滚动
  useEffect(() => {
    if (visible) {
      document.body.style.overflow = 'hidden';
      onOpen?.();
    } else {
      document.body.style.overflow = '';
    }

    return () => {
      document.body.style.overflow = '';
    };
  }, [visible, onOpen]);

  // 处理关闭
  const handleClose = () => {
    onClose?.();
    onCancel?.();
  };

  // 处理确认
  const handleOk = async () => {
    if (onOk) {
      try {
        await onOk();
      } catch (error) {
        console.error('Modal onOk error:', error);
        return;
      }
    }
    handleClose();
  };

  // 处理遮罩点击
  const handleMaskClick = () => {
    if (maskClosable) {
      handleClose();
    }
  };

  // 阻止内容区域点击冒泡
  const handleContentClick = (event: React.MouseEvent) => {
    event.stopPropagation();
  };

  // 获取按钮样式
  const getButtonStyles = (type: string): React.CSSProperties => {
    const baseStyles: React.CSSProperties = {
      padding: '6px 16px',
      borderRadius: '6px',
      border: '1px solid #d9d9d9',
      cursor: 'pointer',
      transition: 'all 0.3s',
      fontSize: '14px',
      backgroundColor: '#fff',
    };

    if (type === 'primary') {
      return {
        ...baseStyles,
        backgroundColor: '#1677ff',
        borderColor: '#1677ff',
        color: '#fff',
      };
    }

    if (type === 'danger') {
      return {
        ...baseStyles,
        backgroundColor: '#ff4d4f',
        borderColor: '#ff4d4f',
        color: '#fff',
      };
    }

    return baseStyles;
  };

  // 模态框内容
  const modalContent = (
    <>
      {/* 遮罩层 */}
      {mask && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.45)',
            zIndex: 1000,
            ...(animation ? { transition: 'opacity 0.3s' } : {}),
            opacity: visible ? 1 : 0,
            ...maskStyle,
          }}
          onClick={handleMaskClick}
        />
      )}

      {/* 模态框主体 */}
      <div
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          display: 'flex',
          alignItems: centered ? 'center' : 'flex-start',
          justifyContent: 'center',
          pointerEvents: 'none',
          zIndex: 1001,
        }}
      >
        <div
          id={id}
          className={className}
          onClick={handleContentClick}
          style={{
            position: 'relative',
            width: typeof width === 'number' ? `${width}px` : width,
            maxWidth: 'calc(100vw - 32px)',
            backgroundColor: '#fff',
            borderRadius: '8px',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
            pointerEvents: 'auto',
            display: visible ? 'flex' : 'none',
            flexDirection: 'column',
            ...(animation
              ? {
                  transform: visible ? 'translateY(0)' : 'translateY(-20px)',
                  opacity: visible ? 1 : 0,
                  transition: 'all 0.3s',
                }
              : {}),
            ...styles,
          }}
        >
          {/* 标题栏 */}
          {(title || closable) && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '16px 24px',
                borderBottom: '1px solid #f0f0f0',
              }}
            >
              {title && (
                <div
                  style={{
                    fontSize: '16px',
                    fontWeight: 600,
                    color: '#1f1f1f',
                    margin: 0,
                  }}
                >
                  {title}
                </div>
              )}
              {closable && (
                <button
                  onClick={handleClose}
                  style={{
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    padding: '4px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#8c8c8c',
                    transition: 'color 0.3s',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = '#1f1f1f')}
                  onMouseLeave={(e) => (e.currentTarget.style.color = '#8c8c8c')}
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 16 16"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M4 4L12 12M12 4L4 12"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                  </svg>
                </button>
              )}
            </div>
          )}

          {/* 内容区域 */}
          <div
            style={{
              padding: '24px',
              flex: 1,
              overflow: 'auto',
            }}
          >
            {children}
          </div>

          {/* 底部按钮 */}
          {footer !== null && (
            <div
              style={{
                display: 'flex',
                justifyContent: 'flex-end',
                gap: '8px',
                padding: '16px 24px',
                borderTop: '1px solid #f0f0f0',
              }}
            >
              {footer || (
                <>
                  <button
                    onClick={handleClose}
                    {...cancelButtonProps}
                    style={{
                      ...getButtonStyles('default'),
                      ...cancelButtonProps?.style,
                    }}
                  >
                    {cancelText}
                  </button>
                  <button
                    onClick={handleOk}
                    disabled={confirmLoading}
                    {...okButtonProps}
                    style={{
                      ...getButtonStyles(okType),
                      opacity: confirmLoading ? 0.7 : 1,
                      ...okButtonProps?.style,
                    }}
                  >
                    {confirmLoading ? '加载中...' : okText}
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );

  // 使用 Portal 渲染到 body
  if (typeof document === 'undefined') {
    return null;
  }

  return createPortal(modalContent, document.body);
};

Modal.displayName = 'A2UI.Modal';
