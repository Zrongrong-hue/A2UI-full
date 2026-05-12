/**
 * Store 模块测试
 */

import { describe, it } from 'mocha';
import { expect } from 'chai';
import { createStore, A2UIStore, getGlobalStore, resetGlobalStore } from '../store';

describe('A2UIStore 模块测试', () => {
  describe('基础数据操作', () => {
    it('应该能够设置和获取数据', () => {
      const store = createStore();
      
      store.setData('user.name', 'John');
      expect(store.getData('user.name')).to.equal('John');
    });

    it('应该能够检查数据是否存在', () => {
      const store = createStore();
      
      store.setData('key', 'value');
      expect(store.hasData('key')).to.be.true;
      expect(store.hasData('nonexistent')).to.be.false;
    });

    it('应该能够删除数据', () => {
      const store = createStore();
      
      store.setData('key', 'value');
      expect(store.hasData('key')).to.be.true;
      
      store.deleteData('key');
      expect(store.hasData('key')).to.be.false;
    });

    it('应该能够获取所有数据', () => {
      const store = createStore();
      
      store.setData('a', 1);
      store.setData('b', 2);
      store.setData('c', 3);
      
      const allData = store.getAllData();
      expect(allData).to.deep.equal({
        a: 1,
        b: 2,
        c: 3,
      });
    });

    it('应该能够清空所有数据', () => {
      const store = createStore();
      
      store.setData('a', 1);
      store.setData('b', 2);
      
      store.clear();
      expect(store.size()).to.equal(0);
    });
  });

  describe('数据变更监听', () => {
    it('应该能够添加和触发监听器', () => {
      const store = createStore();
      const listenerCalled: any[] = [];
      
      store.addChangeListener('key', (path, oldValue, newValue) => {
        listenerCalled.push({ path, oldValue, newValue });
      });
      
      store.setData('key', 'value1');
      store.setData('key', 'value2');
      
      expect(listenerCalled).to.have.lengthOf(2);
      expect(listenerCalled[0]).to.deep.equal({ path: 'key', oldValue: undefined, newValue: 'value1' });
      expect(listenerCalled[1]).to.deep.equal({ path: 'key', oldValue: 'value1', newValue: 'value2' });
    });

    it('应该能够移除监听器', () => {
      const store = createStore();
      let callCount = 0;
      
      const listener = () => {
        callCount++;
      };
      
      store.addChangeListener('key', listener);
      store.setData('key', 'value1');
      
      store.removeChangeListener('key', listener);
      store.setData('key', 'value2');
      
      expect(callCount).to.equal(1);
    });

    it('应该支持通配符监听器', () => {
      const store = createStore();
      const changes: any[] = [];
      
      store.addChangeListener('*', (path, oldValue, newValue) => {
        changes.push({ path, newValue });
      });
      
      store.setData('a', 1);
      store.setData('b', 2);
      store.setData('c', 3);
      
      expect(changes).to.have.lengthOf(3);
      expect(changes.map(c => c.path)).to.include('a');
      expect(changes.map(c => c.path)).to.include('b');
      expect(changes.map(c => c.path)).to.include('c');
    });

    it('应该触发父路径监听器', () => {
      const store = createStore();
      const parentChanges: any[] = [];
      
      store.addChangeListener('user', (path, oldValue, newValue) => {
        parentChanges.push({ path, newValue });
      });
      
      store.setData('user.name', 'John');
      
      expect(parentChanges).to.have.lengthOf(1);
      expect(parentChanges[0].path).to.equal('user');
    });
  });

  describe('批量操作', () => {
    it('应该能够批量设置数据', () => {
      const store = createStore();
      
      store.batchSetData({
        'a': 1,
        'b': 2,
        'c': 3,
      });
      
      expect(store.getData('a')).to.equal(1);
      expect(store.getData('b')).to.equal(2);
      expect(store.getData('c')).to.equal(3);
    });
  });

  describe('快照功能', () => {
    it('应该能够获取和恢复快照', () => {
      const store = createStore();
      
      store.setData('a', 1);
      store.setData('b', 2);
      
      const snapshot = store.getSnapshot();
      
      store.setData('a', 100);
      store.deleteData('b');
      store.setData('c', 3);
      
      store.restoreSnapshot(snapshot);
      
      expect(store.getData('a')).to.equal(1);
      expect(store.getData('b')).to.equal(2);
      expect(store.hasData('c')).to.be.false;
    });
  });

  describe('JSON 导入导出', () => {
    it('应该能够导出为 JSON', () => {
      const store = createStore();
      
      store.setData('a', 1);
      store.setData('b', 2);
      
      const json = store.toJSON();
      const parsed = JSON.parse(json);
      
      expect(parsed).to.deep.equal({
        a: 1,
        b: 2,
      });
    });

    it('应该能够从 JSON 导入', () => {
      const store = createStore();
      const json = JSON.stringify({
        a: 1,
        b: 2,
        c: 3,
      });
      
      store.fromJSON(json);
      
      expect(store.getData('a')).to.equal(1);
      expect(store.getData('b')).to.equal(2);
      expect(store.getData('c')).to.equal(3);
    });

    it('应该在 JSON 格式错误时抛出异常', () => {
      const store = createStore();
      
      expect(() => store.fromJSON('invalid json')).to.throw('Invalid JSON format');
    });
  });

  describe('全局 Store', () => {
    it('应该返回单例实例', () => {
      resetGlobalStore();
      
      const store1 = getGlobalStore();
      const store2 = getGlobalStore();
      
      expect(store1).to.equal(store2);
    });

    it('应该能够重置全局实例', () => {
      resetGlobalStore();
      
      const store1 = getGlobalStore();
      store1.setData('key', 'value');
      
      resetGlobalStore();
      
      const store2 = getGlobalStore();
      expect(store2.hasData('key')).to.be.false;
    });
  });

  describe('调试模式', () => {
    it('应该支持调试模式配置', () => {
      const store = createStore({ debug: true });
      expect(store).to.be.instanceOf(A2UIStore);
    });

    it('应该支持初始数据配置', () => {
      const store = createStore({
        initialData: {
          'user.name': 'John',
          'user.age': 30,
        },
      });
      
      expect(store.getData('user.name')).to.equal('John');
      expect(store.getData('user.age')).to.equal(30);
    });
  });
});
