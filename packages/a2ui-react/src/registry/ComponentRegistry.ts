/**
 * A2UI React - 组件注册表
 * 管理和映射 A2UI 组件名称到 React 组件
 */

import React from 'react';
import { Text, Button, Row, Column, Card, List, Grid, Image, Table, TableRow, TableCell, TableHeader, Input } from '../components';

/**
 * 组件类型映射
 */
export type ComponentMap = Record<string, React.ComponentType<any>>;

/**
 * 默认组件注册表
 */
const DEFAULT_COMPONENTS: ComponentMap = {
  // 文本组件
  Text,
  Label: Text,
  Heading: Text,
  Title: Text,
  
  // 按钮组件
  Button,
  
  // 容器组件
  Row,
  Column,
  List,
  Card,
  Grid,
  Stack: Column,
  
  // 媒体组件
  Image,
  
  // 表格组件
  Table,
  TableRow,
  TableCell,
  TableHeader,
  
  // 表单组件
  Input,
  TextField: Input,  // TextField 映射到 Input
};

/**
 * 组件注册表类
 */
export class ComponentRegistry {
  private registry: ComponentMap = { ...DEFAULT_COMPONENTS };

  /**
   * 获取组件
   * @param componentName - 组件名称
   * @returns React 组件或 undefined
   */
  getComponent(componentName: string): React.ComponentType<any> | undefined {
    return this.registry[componentName];
  }

  /**
   * 注册组件
   * @param name - 组件名称
   * @param component - React 组件
   */
  register(name: string, component: React.ComponentType<any>): void {
    this.registry[name] = component;
  }

  /**
   * 批量注册组件
   * @param components - 组件映射表
   */
  registerAll(components: ComponentMap): void {
    this.registry = {
      ...this.registry,
      ...components,
    };
  }

  /**
   * 取消注册组件
   * @param name - 组件名称
   */
  unregister(name: string): void {
    delete this.registry[name];
  }

  /**
   * 检查组件是否已注册
   * @param name - 组件名称
   * @returns 是否已注册
   */
  isRegistered(name: string): boolean {
    return name in this.registry;
  }

  /**
   * 获取所有已注册的组件名称
   * @returns 组件名称列表
   */
  getRegisteredComponents(): string[] {
    return Object.keys(this.registry);
  }

  /**
   * 清空注册表 (只保留默认组件)
   */
  clear(): void {
    this.registry = { ...DEFAULT_COMPONENTS };
  }

  /**
   * 获取默认注册表
   * @returns 默认组件映射
   */
  static getDefaultComponents(): ComponentMap {
    return { ...DEFAULT_COMPONENTS };
  }
}

/**
 * 创建组件注册表实例
 * @returns ComponentRegistry 实例
 */
export function createComponentRegistry(): ComponentRegistry {
  return new ComponentRegistry();
}
