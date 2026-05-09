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
  
  // 合并样式
  const baseStyles: React.CSSProperties = {
    display: 'inline-block',
    ...styles,
  };

  // 根据 usageHint 添加默认样式
  if (usageHint === 'heading') {
    baseStyles.fontSize = '24px';
    baseStyles.fontWeight = 'bold';
  } else if (usageHint === 'subtitle') {
    baseStyles.fontSize = '18px';
    baseStyles.fontWeight = '600';
  }

  const content = text || children;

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
