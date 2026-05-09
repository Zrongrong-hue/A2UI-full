/**
 * 速率限制中间件
 * 限制每个 IP 的请求频率
 */

import { Context, Next } from 'koa';

export interface RateLimitConfig {
  /** 时间窗口 (毫秒) */
  windowMs: number;
  /** 时间窗口内最大请求数 */
  maxRequests: number;
  /** 是否启用 */
  enabled: boolean;
  /** 排除的路径 */
  excludePaths?: string[];
}

interface RateLimitInfo {
  count: number;
  resetTime: number;
}

/**
 * 创建速率限制中间件
 */
export function createRateLimitMiddleware(config: RateLimitConfig) {
  const { windowMs, maxRequests, enabled, excludePaths = [] } = config;
  
  // 存储每个 IP 的请求信息
  const ipMap = new Map<string, RateLimitInfo>();

  // 定期清理过期的 IP 记录
  setInterval(() => {
    const now = Date.now();
    for (const [ip, info] of ipMap.entries()) {
      if (info.resetTime < now) {
        ipMap.delete(ip);
      }
    }
  }, Math.min(windowMs, 60000)); // 每分钟清理一次

  return async (ctx: Context, next: Next) => {
    // 如果未启用，直接跳过
    if (!enabled) {
      return next();
    }

    // 检查是否在排除路径中
    if (excludePaths.includes(ctx.path)) {
      return next();
    }

    // 获取客户端 IP
    let ip: string;
    if (Array.isArray(ctx.ip)) {
      ip = ctx.ip[0] || 'unknown';
    } else {
      ip = ctx.ip || (ctx.headers['x-forwarded-for'] as string) || 'unknown';
    }

    const now = Date.now();
    let info = ipMap.get(ip);

    // 如果是新 IP 或已过期，创建新记录
    if (!info || info.resetTime < now) {
      info = {
        count: 1,
        resetTime: now + windowMs,
      };
      ipMap.set(ip, info);
    } else {
      // 增加计数
      info.count++;
    }

    // 设置响应头
    ctx.set('X-RateLimit-Limit', maxRequests.toString());
    ctx.set('X-RateLimit-Remaining', Math.max(0, maxRequests - info.count).toString());
    ctx.set('X-RateLimit-Reset', info.resetTime.toString());

    // 检查是否超过限制
    if (info.count > maxRequests) {
      ctx.status = 429;
      ctx.body = {
        error: 'Too Many Requests',
        message: `Rate limit exceeded. Maximum ${maxRequests} requests per ${windowMs / 1000} seconds.`,
        retryAfter: Math.ceil((info.resetTime - now) / 1000),
      };
      ctx.set('Retry-After', ctx.get('X-RateLimit-Reset'));
      return;
    }

    await next();
  };
}
