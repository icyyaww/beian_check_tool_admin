// @ts-ignore
/* eslint-disable */
import { request } from '@umijs/max';

/** 获取存活规则列表 GET /api/alive-rules */
export async function getAliveRuleList(
  params: {
    current?: number;
    pageSize?: number;
    statusCode?: string;
    field?: string;
    status?: number;
  },
  options?: { [key: string]: any },
) {
  return request<{
    success: boolean;
    data: API.AliveRuleItem[];
    total: number;
  }>('/api/alive-rules', {
    method: 'GET',
    params: {
      ...params,
    },
    ...(options || {}),
  });
}

/** 获取单个存活规则 GET /api/alive-rules/:id */
export async function getAliveRule(id: number, options?: { [key: string]: any }) {
  return request<{
    success: boolean;
    data: API.AliveRuleItem;
  }>(`/api/alive-rules/${id}`, {
    method: 'GET',
    ...(options || {}),
  });
}

/** 创建存活规则 POST /api/alive-rules */
export async function createAliveRule(
  data: {
    statusCode?: string;
    field?: string;
    regex?: string;
    aliveResult: number;
    description?: string;
    status?: number;
    priority?: number;
  },
  options?: { [key: string]: any },
) {
  return request<{
    success: boolean;
    data: API.AliveRuleItem;
  }>('/api/alive-rules', {
    method: 'POST',
    data,
    ...(options || {}),
  });
}

/** 更新存活规则 PUT /api/alive-rules/:id */
export async function updateAliveRule(
  id: number,
  data: {
    statusCode?: string;
    field?: string;
    regex?: string;
    aliveResult?: number;
    description?: string;
    status?: number;
    priority?: number;
  },
  options?: { [key: string]: any },
) {
  return request<{
    success: boolean;
    data: API.AliveRuleItem;
  }>(`/api/alive-rules/${id}`, {
    method: 'PUT',
    data,
    ...(options || {}),
  });
}

/** 删除存活规则 DELETE /api/alive-rules/:id */
export async function deleteAliveRule(id: number, options?: { [key: string]: any }) {
  return request<{
    success: boolean;
  }>(`/api/alive-rules/${id}`, {
    method: 'DELETE',
    ...(options || {}),
  });
}

/** 获取所有启用的规则 GET /api/alive-rules/enabled */
export async function getEnabledAliveRules(options?: { [key: string]: any }) {
  return request<{
    success: boolean;
    data: API.AliveRuleItem[];
  }>('/api/alive-rules/enabled', {
    method: 'GET',
    ...(options || {}),
  });
}
