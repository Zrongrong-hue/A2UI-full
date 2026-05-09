/**
 * A2UI React - 图片和头像组件
 */

import React, { useState } from 'react';

export interface ImageProps {
  /** 图片 ID */
  id?: string;
  /** 图片源 */
  src: string;
  /** 替代文本 */
  alt?: string;
  /** 图片宽度 */
  width?: string | number;
  /** 图片高度 */
  height?: string | number;
  /** 适配方式 */
  objectFit?: 'cover' | 'contain' | 'fill' | 'none' | 'scale-down';
  /** 是否圆形 */
  circular?: boolean;
  /** 圆角 */
  rounded?: boolean;
  /** 是否懒加载 */
  lazy?: boolean;
  /** 占位图 */
  placeholder?: React.ReactNode;
  /** 加载失败时的替代图 */
  fallback?: string;
  /** 是否显示预览 */
  preview?: boolean;
  /** 样式 */
  styles?: React.CSSProperties;
  /** 其他 HTML 属性 */
  [key: string]: any;
}

/**
 * 图片组件
 * 支持懒加载、占位图和错误处理
 */
export const Image: React.FC<ImageProps> = ({
  id,
  src,
  alt = '',
  width,
  height,
  objectFit = 'cover',
  circular = false,
  rounded = false,
  lazy = false,
  placeholder,
  fallback,
  preview = false,
  styles,
  onLoad,
  onError,
  ...props
}) => {
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  // 处理加载完成
  const handleLoad = (event: React.SyntheticEvent<HTMLImageElement>) => {
    setIsLoading(false);
    onLoad?.(event);
  };

  // 处理加载失败
  const handleError = (event: React.SyntheticEvent<HTMLImageElement>) => {
    setIsLoading(false);
    setHasError(true);
    onError?.(event);
  };

  // 合并样式
  const baseStyles: React.CSSProperties = {
    display: 'block',
    width: typeof width === 'number' ? `${width}px` : width || '100%',
    height: typeof height === 'number' ? `${height}px` : height || 'auto',
    objectFit: objectFit,
    borderRadius: circular ? '50%' : rounded ? '8px' : '0',
    transition: 'opacity 0.3s',
    opacity: isLoading ? 0 : 1,
    cursor: preview ? 'zoom-in' : 'default',
    ...styles,
  };

  // 渲染占位图
  if (isLoading && placeholder) {
    return (
      <div
        id={id}
        style={{
          ...baseStyles,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#f5f5f5',
        }}
      >
        {placeholder}
      </div>
    );
  }

  // 渲染错误图
  if (hasError && fallback) {
    return (
      <img
        id={id}
        src={fallback}
        alt={alt}
        style={baseStyles}
        {...props}
      />
    );
  }

  // 渲染图片
  return (
    <>
      <img
        id={id}
        src={src}
        alt={alt}
        style={baseStyles}
        loading={lazy ? 'lazy' : 'eager'}
        onLoad={handleLoad}
        onError={handleError}
        onClick={preview ? () => setShowPreview(true) : undefined}
        {...props}
      />

      {/* 预览模态图 */}
      {preview && showPreview && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.8)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
            cursor: 'zoom-out',
          }}
          onClick={() => setShowPreview(false)}
        >
          <img
            src={src}
            alt={alt}
            style={{
              maxWidth: '90vw',
              maxHeight: '90vh',
              objectFit: 'contain',
            }}
          />
        </div>
      )}
    </>
  );
};

Image.displayName = 'A2UI.Image';

// Avatar 组件
export interface AvatarProps {
  /** 头像 ID */
  id?: string;
  /** 头像源 */
  src?: string;
  /** 替代文本 */
  alt?: string;
  /** 头像尺寸 */
  size?: 'small' | 'middle' | 'large' | number;
  /** 形状 */
  shape?: 'circle' | 'square';
  /** 图标 */
  icon?: React.ReactNode;
  /** 背景色 */
  backgroundColor?: string;
  /** 文字颜色 */
  textColor?: string;
  /** 样式 */
  styles?: React.CSSProperties;
  /** 其他 HTML 属性 */
  [key: string]: any;
}

/**
 * 头像组件
 * 支持图片、图标和文字
 */
export const Avatar: React.FC<AvatarProps> = ({
  id,
  src,
  alt = '',
  size = 'middle',
  shape = 'circle',
  icon,
  backgroundColor = '#1677ff',
  textColor = '#fff',
  styles,
  ...props
}) => {
  // 获取尺寸
  const getSize = () => {
    if (typeof size === 'number') return size;
    switch (size) {
      case 'small': return 24;
      case 'large': return 64;
      case 'middle':
      default: return 40;
    }
  };

  const avatarSize = getSize();

  // 合并样式
  const baseStyles: React.CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: avatarSize,
    height: avatarSize,
    borderRadius: shape === 'circle' ? '50%' : '8px',
    backgroundColor: src ? 'transparent' : backgroundColor,
    color: src ? undefined : textColor,
    fontSize: avatarSize * 0.5,
    fontWeight: 500,
    overflow: 'hidden',
    ...styles,
  };

  // 渲染内容
  const renderContent = () => {
    if (src) {
      return (
        <img
          src={src}
          alt={alt}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
          }}
        />
      );
    }

    if (icon) {
      return icon;
    }

    // 显示文字（取 alt 的第一个字符）
    if (alt) {
      return alt.charAt(0).toUpperCase();
    }

    return null;
  };

  return (
    <div
      id={id}
      style={baseStyles}
      {...props}
    >
      {renderContent()}
    </div>
  );
};

Avatar.displayName = 'A2UI.Avatar';

// Avatar.Group 组件
export interface AvatarGroupProps {
  /** 头像列表 */
  children?: React.ReactNode;
  /** 最大显示数量 */
  max?: number;
  /** 超出显示方式 */
  maxStyle?: React.CSSProperties;
  /** 间距 */
  gap?: number;
  /** 样式 */
  styles?: React.CSSProperties;
}

export const AvatarGroup: React.FC<AvatarGroupProps> = ({
  children,
  max = 4,
  maxStyle,
  gap = 8,
  styles,
}) => {
  const avatarList = React.Children.toArray(children);
  const displayAvatars = avatarList.slice(0, max);
  const remaining = avatarList.length - max;

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        ...styles,
      }}
    >
      {displayAvatars.map((avatar, index) => (
        <div
          key={index}
          style={{
            marginLeft: index > 0 ? gap : 0,
            ...maxStyle,
          }}
        >
          {avatar}
        </div>
      ))}
      {remaining > 0 && (
        <div
          style={{
            marginLeft: gap,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 40,
            height: 40,
            borderRadius: '50%',
            backgroundColor: '#f5f5f5',
            color: '#8c8c8c',
            fontSize: '14px',
          }}
        >
          +{remaining}
        </div>
      )}
    </div>
  );
};

AvatarGroup.displayName = 'A2UI.AvatarGroup';
