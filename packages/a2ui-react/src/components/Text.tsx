/**
 * A2UI React - 基础文本组件
 */

import React from 'react';

export interface TextProps {
  /** 文本内容 */
  text?: string;
  /** 使用提示 (heading, subtitle, body 等) */
  usageHint?: string;
  /** 样式 */
  styles?: React.CSSProperties;
  /** 子节点 */
  children?: React.ReactNode;
  /** 其他 HTML 属性 */
  [key: string]: any;
}

/**
 * 文本组件
 * 用于显示文本内容，支持不同的使用提示
 */
export const Text: React.FC<TextProps> = ({
  text,
  usageHint,
  styles,
  children,
  ...props
}) => {
  // 根据 usageHint 确定渲染的 HTML 标签
  const getTagName = () => {
    switch (usageHint) {
      case 'heading':
      case 'title':
        return 'h1';
      case 'subtitle':
        return 'h2';
      case 'caption':
        return 'caption';
      case 'button':
        return 'span';
      default:
        return 'span';
    }
  };

  const TagName = getTagName();
  
  // 根据 usageHint 添加默认样式
  const getDefaultStyles = (): React.CSSProperties => {
    const styles: React.CSSProperties = {
      display: 'inline-block',
      margin: 0,
      color: '#333',
      lineHeight: 1.5,
    };

    if (usageHint === 'heading' || usageHint === 'title') {
      styles.fontSize = '28px';
      styles.fontWeight = 'bold';
      styles.marginBottom = '16px';
      styles.color = '#1a1a1a';
    } else if (usageHint === 'subtitle') {
      styles.fontSize = '20px';
      styles.fontWeight = '600';
      styles.marginBottom = '12px';
      styles.color = '#555';
    } else if (usageHint === 'caption') {
      styles.fontSize = '12px';
      styles.color = '#888';
    } else if (usageHint === 'button') {
      styles.fontSize = '14px';
      styles.fontWeight = '500';
    } else {
      // 默认 body 文本
      styles.fontSize = '16px';
    }

    return styles;
  };

  // 合并样式
  const baseStyles: React.CSSProperties = {
    ...getDefaultStyles(),
    ...styles,
  };

  const content = text || children;
  
  // 调试日志
  if (text === undefined && children !== undefined) {
    console.log('[Text Component] Warning: No text prop, using children:', {
      componentName: 'Text',
      hasText: !!text,
      textValue: text,
      hasChildren: !!children,
      childrenType: typeof children
    });
  }

  return React.createElement(
    TagName,
    {
      style: baseStyles,
      ...props,
    },
    content
  );
};

Text.displayName = 'A2UI.Text';
