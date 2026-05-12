/**
 * A2UI Store - 状态管理和数据绑定
 */

/**
 * 数据变更监听器
 */
export type DataChangeListener = (path: string, oldValue: any, newValue: any) => void;

/**
 * Store 配置接口
 */
export interface StoreConfig {
  /** 是否启用调试模式 */
  debug?: boolean;
  /** 初始数据 */
  initialData?: Record<string, any>;
}

/**
 * A2UI Store 类
 * 负责管理全局状态和数据绑定
 */
export class A2UIStore {
  private data: Map<string, any> = new Map();
  private listeners: Map<string, Set<DataChangeListener>> = new Map();
  private debug: boolean;

  constructor(config?: StoreConfig) {
    this.debug = config?.debug ?? false;
    
    if (config?.initialData) {
      Object.entries(config.initialData).forEach(([key, value]) => {
        this.setData(key, value);
      });
    }

    if (this.debug) {
      console.log('[Store] Initialized with config:', config);
    }
  }

  /**
   * 设置数据
   * @param path - 数据路径 (如：'user.name')
   * @param value - 值
   */
  setData(path: string, value: any): void {
    const oldValue = this.getData(path);
    this.data.set(path, value);

    if (this.debug) {
      console.log('[Store] setData:', { path, oldValue, newValue: value });
    }

    // 触发监听器
    this.notifyListeners(path, oldValue, value);
    
    // 触发父路径的监听器 (支持通配符)
    const parentPath = this.getParentPath(path);
    if (parentPath) {
      this.notifyListeners(parentPath, oldValue, value);
    }
  }

  /**
   * 获取数据
   * @param path - 数据路径
   * @returns 数据值
   */
  getData(path: string): any {
    return this.data.get(path);
  }

  /**
   * 删除数据
   * @param path - 数据路径
   */
  deleteData(path: string): boolean {
    const oldValue = this.data.get(path);
    const deleted = this.data.delete(path);
    
    if (deleted) {
      if (this.debug) {
        console.log('[Store] deleteData:', { path, oldValue });
      }
      
      this.notifyListeners(path, oldValue, undefined);
    }
    
    return deleted;
  }

  /**
   * 检查数据是否存在
   * @param path - 数据路径
   */
  hasData(path: string): boolean {
    return this.data.has(path);
  }

  /**
   * 获取所有数据
   * @returns 数据对象
   */
  getAllData(): Record<string, any> {
    const result: Record<string, any> = {};
    this.data.forEach((value, key) => {
      result[key] = value;
    });
    return result;
  }

  /**
   * 清空所有数据
   */
  clear(): void {
    if (this.debug) {
      console.log('[Store] Clearing all data');
    }
    this.data.clear();
  }

  /**
   * 添加数据变更监听器
   * @param path - 数据路径 (支持通配符 '*' 匹配所有)
   * @param listener - 监听器函数
   */
  addChangeListener(path: string, listener: DataChangeListener): void {
    if (!this.listeners.has(path)) {
      this.listeners.set(path, new Set());
    }
    this.listeners.get(path)!.add(listener);

    if (this.debug) {
      console.log('[Store] addChangeListener:', path);
    }
  }

  /**
   * 移除数据变更监听器
   * @param path - 数据路径
   * @param listener - 监听器函数
   */
  removeChangeListener(path: string, listener: DataChangeListener): void {
    const listenerSet = this.listeners.get(path);
    if (listenerSet) {
      listenerSet.delete(listener);
      
      if (listenerSet.size === 0) {
        this.listeners.delete(path);
      }

      if (this.debug) {
        console.log('[Store] removeChangeListener:', path);
      }
    }
  }

  /**
   * 通知监听器
   */
  private notifyListeners(path: string, oldValue: any, newValue: any): void {
    // 通知精确匹配的监听器
    const exactListeners = this.listeners.get(path);
    if (exactListeners) {
      exactListeners.forEach(listener => {
        try {
          listener(path, oldValue, newValue);
        } catch (error) {
          console.error('[Store] Error in listener:', error);
        }
      });
    }

    // 通知通配符监听器
    const wildcardListeners = this.listeners.get('*');
    if (wildcardListeners) {
      wildcardListeners.forEach(listener => {
        try {
          listener(path, oldValue, newValue);
        } catch (error) {
          console.error('[Store] Error in wildcard listener:', error);
        }
      });
    }

    // 通知父路径监听器
    const parentPath = this.getParentPath(path);
    if (parentPath && parentPath !== path) {
      this.notifyListeners(parentPath, oldValue, newValue);
    }
  }

  /**
   * 获取父路径
   */
  private getParentPath(path: string): string | null {
    const lastDotIndex = path.lastIndexOf('.');
    if (lastDotIndex === -1) {
      return null;
    }
    return path.substring(0, lastDotIndex) || null;
  }

  /**
   * 批量设置数据
   * @param dataMap - 数据映射
   */
  batchSetData(dataMap: Record<string, any>): void {
    if (this.debug) {
      console.log('[Store] batchSetData:', dataMap);
    }
    
    Object.entries(dataMap).forEach(([path, value]) => {
      this.setData(path, value);
    });
  }

  /**
   * 获取数据快照
   */
  getSnapshot(): Record<string, any> {
    return this.getAllData();
  }

  /**
   * 从快照恢复数据
   * @param snapshot - 数据快照
   */
  restoreSnapshot(snapshot: Record<string, any>): void {
    if (this.debug) {
      console.log('[Store] Restoring snapshot');
    }
    this.data.clear();
    Object.entries(snapshot).forEach(([key, value]) => {
      this.data.set(key, value);
    });
  }

  /**
   * 获取数据大小
   */
  size(): number {
    return this.data.size;
  }

  /**
   * 导出所有数据为 JSON
   */
  toJSON(): string {
    return JSON.stringify(this.getAllData(), null, 2);
  }

  /**
   * 从 JSON 导入数据
   * @param jsonString - JSON 字符串
   */
  fromJSON(jsonString: string): void {
    try {
      const data = JSON.parse(jsonString);
      this.batchSetData(data);
    } catch (error) {
      console.error('[Store] Failed to parse JSON:', error);
      throw new Error('Invalid JSON format');
    }
  }
}

/**
 * 创建 Store 实例
 */
export function createStore(config?: StoreConfig): A2UIStore {
  return new A2UIStore(config);
}

/**
 * 全局 Store 实例 (单例模式)
 */
let globalStore: A2UIStore | null = null;

/**
 * 获取全局 Store 实例
 */
export function getGlobalStore(): A2UIStore {
  if (!globalStore) {
    globalStore = new A2UIStore({ debug: false });
  }
  return globalStore;
}

/**
 * 重置全局 Store 实例 (主要用于测试)
 */
export function resetGlobalStore(): void {
  globalStore = null;
}
