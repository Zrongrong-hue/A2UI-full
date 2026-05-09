/**
 * API Key 认证中间件
 */

import { Context, Next } from 'koa';

export interface AuthConfig {
  /** API Keys 列表 */
  apiKeys: string[];
  /** 是否启用认证 */
  enabled: boolean;
  /** 排除的路径 */
  excludePaths?: string[];
}

/**
 * 创建 API Key 认证中间件
 */
export function createAuthMiddleware(config: AuthConfig) {
  const { apiKeys, enabled, excludePaths = [] } = config;

  return async (ctx: Context, next: Next) => {
    // 如果未启用认证，直接跳过
    if (!enabled) {
      return next();
    }

    // 检查是否在排除路径中
    if (excludePaths.includes(ctx.path)) {
      return next();
    }

    // 获取 Authorization header
    const authHeader = ctx.headers.authorization;
    
    if (!authHeader) {
      ctx.status = 401;
      ctx.body = {
        error: 'Unauthorized',
        message: 'Authorization header is required',
      };
      return;
    }

    // 解析 API Key
    const parts = authHeader.split(' ');
    if (parts.length !== 2 || parts[0] !== 'Bearer') {
      ctx.status = 401;
      ctx.body = {
        error: 'Unauthorized',
        message: 'Authorization header format must be "Bearer {token}"',
      };
      return;
    }

    const apiKey = parts[1];

    // 验证 API Key
    if (!apiKeys.includes(apiKey)) {
      ctx.status = 403;
      ctx.body = {
        error: 'Forbidden',
        message: 'Invalid API key',
      };
      return;
    }

    // 认证通过，继续
    await next();
  };
}
