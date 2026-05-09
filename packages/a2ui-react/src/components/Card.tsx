/**
 * A2UI React - 卡片组件
 */

import React, { useState } from 'react';

export interface CardProps {
  /** 卡片 ID */
  id?: string;
  /** 卡片内容 */
  children?: React.ReactNode;
  /** 卡片标题 */
  title?: React.ReactNode;
  /** 卡片副标题 */
  subtitle?: React.ReactNode;
  /** 卡片头部操作区域 */
  extra?: React.ReactNode;
  /** 卡片封面图片 */
  cover?: React.ReactNode;
  /** 卡片操作区域 */
  actions?: React.ReactNode;
  /** 卡片类型 */
  variant?: 'elevated' | 'outlined' | 'filled';
  /** 是否悬停时提升 */
  hoverable?: boolean;
  /** 是否可点击 */
  onClick?: () => void;
  /** 样式 */
  styles?: React.CSSProperties;
  /** 其他 HTML 属性 */
  [key: string]: any;
}

/**
 * 卡片组件
 * 支持多种变体和丰富的内容结构
 */
export const Card: React.FC<CardProps> = ({
  id,
  children,
  title,
  subtitle,
  extra,
  cover,
  actions,
  variant = 'elevated',
  hoverable = false,
  onClick,
  styles,
  ...props
}) => {
  const [isHovered, setIsHovered] = useState(false);

  // 根据 variant 生成基础样式
  const getVariantStyles = () => {
    switch (variant) {
      case 'outlined':
        return {
          border: '1px solid #d9d9d9',
          backgroundColor: '#fff',
        };
      case 'filled':
        return {
          border: 'none',
          backgroundColor: '#f5f5f5',
        };
      case 'elevated':
      default:
        return {
          border: 'none',
          backgroundColor: '#fff',
          boxShadow: '0 2px 8px rgba(0, 0, 0, 0.09)',
        };
    }
  };

  // 合并样式
  const baseStyles: React.CSSProperties = {
    borderRadius: '8px',
    overflow: 'hidden',
    transition: 'all 0.3s',
    cursor: onClick || hoverable ? 'pointer' : 'default',
    ...getVariantStyles(),
    ...styles,
  };

  // 悬停样式
  const hoverStyles: React.CSSProperties = (onClick || hoverable) && isHovered
    ? {
        transform: 'translateY(-4px)',
        boxShadow: '0 8px 16px rgba(0, 0, 0, 0.12)',
      }
    : {};

  return (
    <div
      id={id}
      style={{ ...baseStyles, ...hoverStyles }}
      onClick={onClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      {...props}
    >
      {/* 封面区域 */}
      {cover && <div style={{ marginBottom: '0' }}>{cover}</div>}

      {/* 卡片内容 */}
      <div style={{ padding: '16px' }}>
        {/* 标题区域 */}
        {(title || extra) && (
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              justifyContent: 'space-between',
              marginBottom: subtitle ? '4px' : '12px',
            }}
          >
            <div style={{ flex: 1 }}>
              {title && (
                <div
                  style={{
                    fontSize: '16px',
                    fontWeight: 600,
                    color: '#1f1f1f',
                    marginBottom: '4px',
                  }}
                >
                  {title}
                </div>
              )}
              {subtitle && (
                <div
                  style={{
                    fontSize: '14px',
                    color: '#8c8c8c',
                  }}
                >
                  {subtitle}
                </div>
              )}
            </div>
            {extra && <div>{extra}</div>}
          </div>
        )}

        {/* 主体内容 */}
        <div style={{ margin: title || subtitle ? '12px 0' : '0' }}>
          {children}
        </div>

        {/* 操作区域 */}
        {actions && (
          <div
            style={{
              display: 'flex',
              borderTop: '1px solid #f0f0f0',
              marginTop: '16px',
              paddingTop: '12px',
            }}
          >
            {actions}
          </div>
        )}
      </div>
    </div>
  );
};

Card.displayName = 'A2UI.Card';

// CardHeader 组件
export interface CardHeaderProps {
  /** 标题 */
  title?: React.ReactNode;
  /** 副标题 */
  subtitle?: React.ReactNode;
  /** 额外内容 */
  extra?: React.ReactNode;
  /** 样式 */
  styles?: React.CSSProperties;
}

export const CardHeader: React.FC<CardHeaderProps> = ({
  title,
  subtitle,
  extra,
  styles,
}) => {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'space-between',
        marginBottom: '12px',
        ...styles,
      }}
    >
      <div style={{ flex: 1 }}>
        {title && (
          <div
            style={{
              fontSize: '16px',
              fontWeight: 600,
              marginBottom: '4px',
            }}
          >
            {title}
          </div>
        )}
        {subtitle && (
          <div
            style={{
              fontSize: '14px',
              color: '#8c8c8c',
            }}
          >
            {subtitle}
          </div>
        )}
      </div>
      {extra && <div>{extra}</div>}
    </div>
  );
};

CardHeader.displayName = 'A2UI.CardHeader';

// CardMeta 组件
export interface CardMetaProps {
  /** 头像 */
  avatar?: React.ReactNode;
  /** 标题 */
  title?: React.ReactNode;
  /** 描述 */
  description?: React.ReactNode;
  /** 样式 */
  styles?: React.CSSProperties;
}

export const CardMeta: React.FC<CardMetaProps> = ({
  avatar,
  title,
  description,
  styles,
}) => {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        ...styles,
      }}
    >
      {avatar && <div style={{ marginRight: '12px' }}>{avatar}</div>}
      <div>
        {title && (
          <div
            style={{
              fontSize: '14px',
              fontWeight: 500,
              marginBottom: '4px',
            }}
          >
            {title}
          </div>
        )}
        {description && (
          <div
            style={{
              fontSize: '12px',
              color: '#8c8c8c',
            }}
          >
            {description}
          </div>
        )}
      </div>
    </div>
  );
};

CardMeta.displayName = 'A2UI.CardMeta';
